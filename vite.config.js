import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
export default defineConfig({
    plugins: [react(), {
            name: 'preview-static-pages',
            configurePreviewServer(server) {
                const output = resolve(server.config.root, server.config.build.outDir);
                const redirects = JSON.parse(readFileSync(resolve(server.config.root, 'vercel.json'), 'utf8')).redirects;
                server.middlewares.use((req, res, next) => {
                    const url = new URL(req.url || '/', 'http://localhost');
                    const pathname = url.pathname.replace(/\/+$/, '') || '/';
                    const redirect = redirects.find((item) => item.source === pathname);
                    const destination = redirect?.destination || (pathname === '/en' ? '/' : pathname.startsWith('/en/') ? pathname.slice(3) : null);
                    if (destination) {
                        res.writeHead(308, { Location: destination + url.search });
                        res.end();
                        return;
                    }
                    // Preview the same clean URLs and real 404 responses as the static host.
                    if (pathname !== '/' && !pathname.includes('.') && !pathname.startsWith('/api/')) {
                        const filename = pathname + '.html';
                        if (existsSync(resolve(output, '.' + filename)))
                            req.url = filename + url.search;
                        else {
                            res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
                            res.end(readFileSync(resolve(output, '404.html')));
                            return;
                        }
                    }
                    next();
                });
            },
        }],
    build: { manifest: true },
    // Generated reports contain HTML/JS but are not application entry points.
    optimizeDeps: { entries: ['index.html'] },
    server: {
        proxy: { '/api': 'http://localhost:3001' },
        watch: { ignored: ['**/.qa/**', '**/docs/**'] },
    },
});
