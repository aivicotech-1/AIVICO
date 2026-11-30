import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

export function LeadCapture({ resource, figures }: { resource: 'calculator' | 'playbook'; figures?: { hours: number; people: number; cost: number } }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');
  const feedback = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => { if (state === 'sent' || state === 'error') feedback.current?.focus(); }, [state]);
  const playbook = resource === 'playbook';
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (state === 'sending') return;
    const data = new FormData(event.currentTarget); setState('sending'); setError('');
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ resource, figures, email: data.get('email'), website: data.get('fax'), consent: data.get('consent') === 'on' }) });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.received !== true) throw new Error(result?.error || 'Your request could not be sent. Please try again or email info@aivicotech.com.');
      setState('sent');
      if (playbook) { const link = document.createElement('a'); link.href = '/downloads/ai-workflow-playbook.txt'; link.download = 'aivico-ai-workflow-playbook.txt'; document.body.appendChild(link); link.click(); link.remove(); }
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Please try again.'); setState('error'); }
  }
  return <div className="lead-capture">
    {state === 'sent' ? <div ref={feedback} tabIndex={-1} role="status"><h3>{playbook ? 'Your playbook is ready.' : 'Your figures have been sent.'}</h3><p>Our team will reply to your email about the next step.</p>{playbook && <a className="text-link" href="/downloads/ai-workflow-playbook.txt" download="aivico-ai-workflow-playbook.txt">Download the playbook</a>}</div> : <form onSubmit={submit} method="post" action="/api/contact">
      <h3>{playbook ? 'Get the playbook' : 'Talk through your estimate'}</h3>
      <p id={`${id}-note`} className="small muted">{playbook ? 'Download the guide and request a follow-up conversation with AIVICO Tech.' : 'Share these figures with our team to discuss a practical starting point.'}</p>
      <label htmlFor={`${id}-email`}>Work email</label><input id={`${id}-email`} aria-describedby={`${id}-note`} name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@company.com" />
      <div className="honey" aria-hidden="true"><label>Leave this empty<input name="fax" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="lead-consent"><input name="consent" type="checkbox" required /><span>{playbook ? 'Send my email to AIVICO Tech so the team can follow up about this guide.' : 'Send my email and calculator figures to AIVICO Tech for a follow-up conversation.'} <a href="/privacy">Privacy notice</a></span></label>
      {state === 'error' && <div ref={feedback} tabIndex={-1} role="alert" className="form-error">{error}</div>}
      <button className="button" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : playbook ? 'Get the playbook' : 'Send my figures'}</button>
      {playbook && <a className="text-link" href="/downloads/ai-workflow-playbook.txt" download="aivico-ai-workflow-playbook.txt">Download without follow-up</a>}
    </form>}
  </div>;
}
