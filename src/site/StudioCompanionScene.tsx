import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

import artwork from '../images/optimized/studio-companion-display.webp';

const vertexSource = `
  attribute vec2 position;
  varying vec2 uv;
  void main() {
    uv = vec2((position.x + 1.0) * 0.5, (1.0 - position.y) * 0.5);
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

// Coordinates belong to the original 1312 × 1199 artwork. Only the eye and
// finger regions are warped; the chair, laptop, plant and silhouette stay still.
const fragmentSource = `
  precision highp float;
  varying vec2 uv;
  uniform sampler2D artwork;
  uniform float blink;
  uniform float time;

  float region(vec2 p, vec2 center, vec2 radius) {
    return 1.0 - smoothstep(0.15, 1.0, length((p - center) / radius));
  }

  vec2 closeEye(vec2 p, vec2 center) {
    float weight = 1.0 - smoothstep(33.0, 55.0, abs(p.x - center.x));
    float compression = mix(1.0, 0.075, blink * weight);
    float y = p.y - center.y;
    float inner = 23.0 * compression;
    float distance = abs(y);
    // A continuous inverse warp compresses the luminous eye into a thin line,
    // filling the space above/below with the robot's own face texture.
    float warped = distance < inner
      ? distance / compression
      : 23.0 + (distance - inner) * (54.0 - 23.0) / (54.0 - inner);
    p.y = center.y + sign(y) * mix(warped, distance, step(54.0, distance));
    return p;
  }

  void main() {
    vec2 p = uv * vec2(1312.0, 1199.0);
    p = closeEye(p, vec2(667.0, 366.0));
    p = closeEye(p, vec2(790.0, 352.0));

    // Short typing phrases, with a natural rest between them. The two visible
    // fingers tap out of phase; their displacement fades before the keyboard.
    float phrase = mod(time, 6.8);
    float typing = smoothstep(0.3, 0.8, phrase) * (1.0 - smoothstep(4.4, 5.1, phrase));
    float keyEdge = 1.0 - smoothstep(608.0, 626.0, p.y);
    float first = pow(0.5 + 0.5 * sin(time * 14.0), 2.0);
    float second = pow(0.5 + 0.5 * sin(time * 16.5 + 2.1), 2.0);
    float fingerOne = region(p, vec2(735.0, 586.0), vec2(42.0, 49.0));
    float fingerTwo = region(p, vec2(783.0, 580.0), vec2(43.0, 48.0));
    float wrist = region(p, vec2(822.0, 557.0), vec2(65.0, 54.0));
    p.y += typing * keyEdge * (8.0 * first * fingerOne + 7.0 * second * fingerTwo + 1.8 * sin(time * 7.0) * wrist);
    p.x += typing * keyEdge * 1.6 * sin(time * 7.0) * wrist;
    gl_FragColor = texture2D(artwork, p / vec2(1312.0, 1199.0));
  }
`;

export function StudioCompanion() {
  const scene = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const [available, setAvailable] = useState(false);
  const [nearby, setNearby] = useState(false);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) { setNearby(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setNearby(true); observer.disconnect(); }
    }, { rootMargin: '300px' });
    if (scene.current) observer.observe(scene.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = canvas.current;
    const source = image.current;
    const root = scene.current;
    if (!element || !source || !root || paused) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let disposed = false;
    let ready = false;
    let inView = false;
    let frame = 0;
    let lastTime = 0;
    let elapsed = 0;
    let previousDraw = 0;
    let gl: WebGLRenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let texture: WebGLTexture | null = null;
    let timeUniform: WebGLUniformLocation | null = null;
    let blinkUniform: WebGLUniformLocation | null = null;
    const shaders: WebGLShader[] = [];

    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      element.style.opacity = '0';
    };

    const compile = (type: number, code: string) => {
      const shader = gl!.createShader(type);
      if (!shader) throw new Error('Shader unavailable');
      shaders.push(shader);
      gl!.shaderSource(shader, code);
      gl!.compileShader(shader);
      if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) throw new Error('Shader unsupported');
      return shader;
    };

    const resize = () => {
      const width = Math.max(1, Math.round(root.clientWidth * Math.min(window.devicePixelRatio || 1, 2)));
      if (element.width !== width) {
        element.width = width;
        element.height = Math.round(width * 1199 / 1312);
      }
      gl?.viewport(0, 0, element.width, element.height);
    };

    const draw = (now: number) => {
      frame = 0;
      if (disposed || !ready || !gl || !program || preference.matches || !inView || document.hidden) return;
      if (lastTime) elapsed += Math.min(now - lastTime, 100) / 1000;
      lastTime = now;
      // Cap rendering at 30 fps; don't redraw continuously in background tabs.
      if (now - previousDraw >= 1000 / 30) {
        previousDraw = now;
        const cycle = elapsed % 7.6;
        const pulse = (center: number, halfWidth: number) => {
          const progress = Math.max(0, 1 - Math.abs(cycle - center) / halfWidth);
          return progress * progress * (3 - 2 * progress);
        };
        gl.uniform1f(timeUniform, elapsed);
        gl.uniform1f(blinkUniform, Math.max(pulse(1.9, .16), pulse(5.4, .15), pulse(5.76, .13)));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        element.style.opacity = '1';
      }
      frame = requestAnimationFrame(draw);
    };

    const sync = () => {
      reset();
      if (!disposed && ready && !preference.matches && inView && !document.hidden) {
        frame = requestAnimationFrame(draw);
      }
    };

    const initialize = () => {
      if (disposed || program || !source.naturalWidth || preference.matches || !inView) return;
      try {
        gl = element.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
        if (!gl) return;
        program = gl.createProgram();
        if (!program) throw new Error('WebGL unavailable');
        gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
        gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Animation unsupported');
        gl.useProgram(program);
        buffer = gl.createBuffer();
        texture = gl.createTexture();
        if (!buffer || !texture) throw new Error('Animation resources unavailable');
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const position = gl.getAttribLocation(program, 'position');
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        gl.uniform1i(gl.getUniformLocation(program, 'artwork'), 0);
        timeUniform = gl.getUniformLocation(program, 'time');
        blinkUniform = gl.getUniformLocation(program, 'blink');
        resize();
        ready = true;
        setAvailable(true);
        sync();
      } catch {
        ready = false;
        reset();
        setAvailable(false);
      }
    };

    const onPreference = () => { initialize(); sync(); };
    const onContextLost = () => { ready = false; reset(); setAvailable(false); };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      initialize();
      sync();
    });
    const sizeObserver = new ResizeObserver(resize);
    observer.observe(root);
    sizeObserver.observe(root);
    source.addEventListener('load', initialize);
    document.addEventListener('visibilitychange', sync);
    preference.addEventListener('change', onPreference);
    element.addEventListener('webglcontextlost', onContextLost);

    return () => {
      disposed = true;
      reset();
      observer.disconnect();
      sizeObserver.disconnect();
      source.removeEventListener('load', initialize);
      document.removeEventListener('visibilitychange', sync);
      preference.removeEventListener('change', onPreference);
      element.removeEventListener('webglcontextlost', onContextLost);
      if (gl) {
        gl.deleteTexture(texture);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        shaders.forEach(shader => gl!.deleteShader(shader));
      }
    };
  }, [paused]);

  return <div className="studio-footer-scene" ref={scene}>
    <span className="studio-scene-light" aria-hidden="true" />
    <img ref={image} src={nearby ? artwork : undefined} alt="" width="1312" height="1199" loading="lazy" decoding="async" />
    <canvas ref={canvas} className="studio-companion-motion" aria-hidden="true" />
    {available && <button type="button" className="studio-companion-toggle" onClick={() => setPaused(value => !value)} aria-label={`${paused ? 'Play' : 'Pause'} robot animation`}>
      {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
    </button>}
  </div>;
}
