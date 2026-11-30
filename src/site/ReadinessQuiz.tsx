import { useEffect, useRef, useState, type FormEvent } from 'react';
import { assessReadiness, readinessAreas, readinessQuestions, readinessReport } from './readiness';
import './resources.css';
import './readiness.css';

export function ReadinessQuiz() {
  const [answers, setAnswers] = useState<(number | null)[]>(Array(10).fill(null));
  const [step, setStep] = useState(0);
  const [complete, setComplete] = useState(false);
  const [delivery, setDelivery] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const downloadPending = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const interacted = useRef(false);
  useEffect(() => { if (interacted.current) heading.current?.focus(); }, [step, complete]);
  const question = readinessQuestions[step];
  const result = complete ? assessReadiness(answers) : null;
  const answered = answers.filter(value => value !== null).length;

  function move(next: number) { interacted.current = true; setStep(next); }
  async function download() {
    if (downloadPending.current || !result) return;
    downloadPending.current = true; setDownloading(true); setDownloadError('');
    const snapshot = [...answers];
    try {
      const { createReadinessPdf } = await import('./readinessPdf');
      const bytes = await createReadinessPdf(snapshot);
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }));
      const link = document.createElement('a'); link.href = url; link.download = 'aivico-ai-readiness-report.pdf';
      document.body.appendChild(link);
      try { link.click(); } finally { link.remove(); setTimeout(() => URL.revokeObjectURL(url), 60_000); }
    } catch {
      setDownloadError('Your PDF could not be created. Please try downloading it again.');
    } finally { downloadPending.current = false; setDownloading(false); }
  }
  async function share(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (delivery === 'sending' || !result) return;
    const data = new FormData(event.currentTarget);
    setDelivery('sending'); setError('');
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        name: data.get('name'), email: data.get('email'), service: 'AI readiness assessment',
        message: readinessReport(answers), website: data.get('fax'),
      }) });
      const body = await response.json().catch(() => null);
      if (!response.ok || body?.received !== true) throw new Error(body?.error || 'Your results could not be sent. Try again or email info@aivicotech.com.');
      setDelivery('sent');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Your results could not be sent.'); setDelivery('error'); }
  }

  return <div className="container readiness-page">
    <header className="resource-intro"><span className="eyebrow">Free AI readiness check</span><h1>Find your starting point.</h1><p>Ten questions about one workflow in your business. Get a readiness score, a short report and practical next steps.</p><span className="small muted">See your results without an email. Share them with our team only if you choose.</span></header>
    {!result ? <section className="readiness-layout" aria-label="AI readiness questions">
      <aside className="readiness-context"><h2>Think of one task.</h2><p>For example, handling incoming enquiries or processing documents. Answer for that task rather than your whole company.</p><ol>{readinessAreas.map((area, index) => <li key={area.name} aria-current={question.area === index ? 'step' : undefined}><span>{area.name}</span><span>{answers.slice(index * 2, index * 2 + 2).filter(value => value !== null).length}/2</span></li>)}</ol><p className="small">Choose the closest answer. If you are unsure, choose the option that reflects what you can confirm today.</p></aside>
      <div className="readiness-card">
        <div className="readiness-progress-label"><span>Question {step + 1} of 10</span><span>{answered} answered</span></div><progress value={answered} max={10} aria-label="Questions answered" />
        <span className="eyebrow">{readinessAreas[question.area].name}</span>
        <h2 ref={heading} tabIndex={-1} id="readiness-question">{question.title}</h2>
        <fieldset className="readiness-options" aria-labelledby="readiness-question">{question.options.map((option, value) => <label key={`${step}-${value}`} className={answers[step] === value ? 'is-selected' : ''}><input type="radio" name={`question-${step}`} value={value} checked={answers[step] === value} onChange={() => setAnswers(previous => previous.map((answer, index) => index === step ? value : answer))} /><span>{option}</span></label>)}</fieldset>
        <div className="readiness-actions"><button className="button secondary" disabled={step === 0} onClick={() => move(step - 1)}>Back</button><button className="button" disabled={answers[step] === null} onClick={() => { if (step === 9) { interacted.current = true; setComplete(true); } else move(step + 1); }}>{step === 9 ? 'See my results' : 'Continue'}</button></div>
      </div>
    </section> : <section className="readiness-results" aria-label="Your readiness report">
      <div className="readiness-summary"><div className="readiness-score"><strong>{result.score}</strong><span>out of 100</span></div><div><span className="eyebrow">Your self-assessment</span><h2 ref={heading} tabIndex={-1}>{result.title}</h2><p>{result.summary}</p></div></div>
      <p className="readiness-note">An indicative guide based on your answers, not an audit, certification or prediction of results.</p>
      <div className="readiness-report-grid"><div className="readiness-card"><h3>Your foundations</h3>{result.areas.map(area => <div className="readiness-area" key={area.name}><div><span>{area.name}</span><strong>{area.score}/100</strong></div><progress value={area.score} max={100} aria-label={`${area.name} score`} /></div>)}</div><div className="readiness-card"><h3>Your next steps</h3>{result.blockers.length > 0 && <div className="readiness-essentials"><strong>Before a pilot</strong><ul>{result.blockers.map(item => <li key={item}>{item}</li>)}</ul></div>}<ul className="readiness-next">{result.priorities.map(area => <li key={area.name}><strong>{area.name}</strong><p>{area.action}</p></li>)}</ul>{!result.priorities.length && <p>Agree a supervised pilot, acceptance criteria and a review date with your team.</p>}</div></div>
      <div className="readiness-actions"><button className="button secondary" onClick={download} disabled={downloading} aria-busy={downloading}>{downloading ? 'Preparing PDF…' : 'Download my report (PDF)'}</button><button className="text-link" onClick={() => { setComplete(false); move(0); setDelivery('idle'); setError(''); setDownloadError(''); }}>Review my answers</button></div>
      {downloadError && <p role="alert" className="form-error">{downloadError}</p>}
      <details className="readiness-method"><summary>How the score works</summary><p>Each question earns 0–3 points, from the first answer to the fourth. All ten questions have equal weight. The total is converted to a score out of 100. Below 40 suggests foundations need attention; 40–69 suggests defining a pilot; 70–100 suggests exploring a controlled pilot. Unresolved data permission or human oversight is always flagged, even with a high score.</p><p>These are AIVICO’s editorial guidance bands, not an independently validated assessment. Area scores use the two questions in each area.</p></details>
      <section className="readiness-share"><div><span className="eyebrow">Take the next step</span><h2>Talk through your results.</h2><p>Send your report to AIVICO Tech and request a follow-up conversation.</p><a href="/book" className="text-link">Or book a strategy call</a></div>{delivery === 'sent' ? <div className="readiness-card" role="status"><h3>Your report has been sent to our team.</h3><p>We’ll reply to arrange a conversation. You can download your report above.</p></div> : <form className="readiness-card" onSubmit={share}><label>Your name<input name="name" autoComplete="name" required maxLength={100} /></label><label>Work email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label><div className="honey" aria-hidden="true"><input name="fax" tabIndex={-1} autoComplete="off" aria-label="Leave this empty" /></div><label className="readiness-consent"><input type="checkbox" required /><span>Send my answers, score and contact details to AIVICO Tech so the team can follow up about this assessment. <a href="/privacy">Privacy notice</a></span></label>{error && <p role="alert" className="form-error">{error}</p>}<button className="button" disabled={delivery === 'sending'}>{delivery === 'sending' ? 'Sending…' : 'Send my results to AIVICO'}</button></form>}</section>
    </section>}
  </div>;
}
