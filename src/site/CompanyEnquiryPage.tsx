import { useEffect, useRef, useState, type FormEvent } from 'react';
import { PageHero } from './PageParts';
import { company } from './content';

export default function CompanyEnquiryPage({ path }: { path: string }) {
  const careers = path === '/company/careers';
  const topic = careers ? 'Careers enquiry' : 'Partner enquiry';
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state === 'sent' || state === 'error') feedback.current?.focus(); }, [state]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (state === 'sending') return;
    const data = new FormData(event.currentTarget); setState('sending');
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: data.get('name'), email: data.get('email'), company: data.get('url'), message: data.get('message'), website: data.get('fax'), service: topic }) });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.received !== true) throw new Error(result?.error || 'Your enquiry could not be sent. Please try again or email info@aivicotech.com.');
      setState('sent');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Please try again.'); setState('error'); }
  }
  return <><PageHero label={topic} title={careers ? 'Tell us about your work.' : 'Discuss a delivery partnership.'} text={careers ? 'Introduce your skills, experience and the kind of work that interests you.' : 'Tell us about your agency, the work and the support you are looking for.'} action={false} />
    <section className="container booking-layout"><aside><h2>{careers ? 'Start a conversation.' : 'A clear starting point.'}</h2><p>{careers ? 'Share a profile or portfolio link and a short introduction for the team to review.' : 'Describe the project, your team and the AI delivery support you would like to discuss.'}</p><p><a className="text-link" href={`mailto:${company.email}`}>{company.email}</a></p><a className="text-link" href={careers ? '/leadership' : '/services'}>{careers ? 'Meet the leadership team' : 'Explore our services'}</a></aside>
      <div className="booking-card">{state === 'sent' ? <div ref={feedback} tabIndex={-1} role="status"><h2>Your enquiry has been sent.</h2><p>The team can now review your introduction and reply to your email.</p></div> : <form onSubmit={submit} method="post" action="/api/contact"><h2>{topic}</h2>
        <div className="form-row"><label>Your name<input name="name" required autoComplete="name" maxLength={100} /></label><label>Email<input name="email" type="email" required autoComplete="email" maxLength={254} /></label></div>
        <label>{careers ? 'Profile or portfolio URL (optional)' : 'Company website (optional)'}<input name="url" type="url" autoComplete="url" maxLength={500} placeholder="https://" /></label>
        <label>{careers ? 'Your experience and interests' : 'What would you like to discuss?'}<textarea name="message" required minLength={10} maxLength={5000} rows={5} /></label>
        <div className="honey" aria-hidden="true"><label>Leave this empty<input name="fax" tabIndex={-1} autoComplete="off" /></label></div>
        {state === 'error' && <div ref={feedback} tabIndex={-1} role="alert" className="form-error">{error}</div>}
        <button className="button" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send enquiry'}</button><p className="small muted">We’ll use these details to respond to your enquiry. <a href="/privacy">Privacy notice</a></p>
      </form>}</div>
    </section></>;
}
