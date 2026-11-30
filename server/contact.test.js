import test from 'node:test';
import assert from 'node:assert/strict';
import { createContactHandler } from './contact.js';

const valid = { name: 'Test Person', email: 'test@example.com', company: 'https://example.com', message: 'Please discuss a document processing workflow.', timeline: 'Next quarter' };
const env = { SMTP_USER: 'test@example.com', INBOX_EMAIL: 'inbox@example.com' };
async function invoke(handler, body = valid, method = 'POST') {
  const res = { code: 200, headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(n) { this.code = n; return this; }, json(data) { this.data = data; return this; } };
  await handler({ body, method, ip: '127.0.0.1' }, res);
  return res;
}
test('unconfigured email never reports a received enquiry', async () => {
  const result = await invoke(createContactHandler({ transport: null, env }));
  assert.equal(result.code, 503); assert.equal(result.data.received, undefined);
});
test('validation rejects malformed email, header injection and oversized messages', async () => {
  for (const body of [{ ...valid, email: 'invalid' }, { ...valid, name: 'Test\r\nBcc: unwanted@example.com' }, { ...valid, message: 'x'.repeat(5001) }, { ...valid, email: ['test@example.com'] }]) {
    const result = await invoke(createContactHandler({ transport: null, env }), body);
    assert.equal(result.code, 400);
  }
});
test('SMTP failure is an error, never a success', async () => {
  const handler = createContactHandler({ transport: { sendMail: async () => { throw new Error('Simulated transport failure'); } }, env });
  assert.equal((await invoke(handler)).code, 502);
});
test('successful delivery includes timeline and safely retains input as plain text', async () => {
  let message;
  const handler = createContactHandler({ transport: { sendMail: async mail => { message = mail; return { accepted: ['inbox@example.com'] }; } }, env });
  const result = await invoke(handler, { ...valid, message: '<img src=x onerror=alert(1)> example' });
  assert.equal(result.code, 202); assert.equal(result.data.received, true);
  assert.match(message.text, /Timeline: Next quarter/); assert.equal(message.html, undefined);
  assert.equal(message.replyTo, valid.email);
});
test('unaccepted recipients do not produce a success', async () => {
  const handler = createContactHandler({ transport: { sendMail: async () => ({ accepted: [] }) }, env });
  assert.equal((await invoke(handler)).code, 502);
});

test('readiness follow-up sends the report to the team without emailing the visitor', async () => {
  let message;
  const handler = createContactHandler({ transport: { sendMail: async mail => { message = mail; return { accepted: [env.INBOX_EMAIL] }; } }, env });
  const result = await invoke(handler, { name: 'Quiz Test', email: 'visitor@example.com', service: 'AI readiness assessment', message: 'Score: 80/100\nConfirm data permission before a pilot.' });
  assert.equal(result.code, 202);
  assert.equal(message.to, env.INBOX_EMAIL);
  assert.equal(message.replyTo, 'visitor@example.com');
  assert.match(message.subject, /AI readiness assessment/);
  assert.match(message.text, /visitor-provided self-assessment/);
  assert.match(message.text, /Score: 80\/100/);
});
test('honeypot, method and burst limits are enforced, then reset', async () => {
  let time = 1000;
  const handler = createContactHandler({ transport: null, env, now: () => time });
  assert.equal((await invoke(handler, valid, 'GET')).code, 405);
  assert.equal((await invoke(handler, { ...valid, website: 'bot' })).code, 400);
  for (let i = 0; i < 4; i++) await invoke(handler);
  const limited = await invoke(handler); assert.equal(limited.code, 429); assert.equal(limited.headers['Retry-After'], '60');
  time += 60_001; assert.equal((await invoke(handler)).code, 503);
});

test('calculator follow-up needs explicit consent and validates every figure', async () => {
  const body = { resource: 'calculator', email: 'visitor@example.com', consent: true, figures: { hours: 5, people: 5, cost: 25 } };
  for (const invalid of [
    { ...body, consent: false }, { ...body, resource: 'unknown' },
    { ...body, figures: { ...body.figures, hours: 169 } },
    { ...body, figures: { ...body.figures, people: 1.5 } },
    { ...body, figures: { ...body.figures, cost: '25' } },
    { ...body, figures: { ...body.figures, cost: Infinity } },
    { ...body, figures: null }, { ...body, email: 'a@example.com\r\nBcc: other@example.com' },
  ]) {
    const response = await invoke(createContactHandler({ transport: null, env }), invalid);
    assert.equal(response.code, 400);
  }
});

test('calculator reports are computed on the server, with no fabricated visitor name', async () => {
  let mail;
  const handler = createContactHandler({ transport: { sendMail: async value => { mail = value; return { accepted: [env.INBOX_EMAIL] }; } }, env });
  const response = await invoke(handler, { resource: 'calculator', email: 'visitor@example.com', consent: true, figures: { hours: 5, people: 5, cost: 25 }, message: 'Guaranteed savings: 999999', name: 'Injected name' });
  assert.equal(response.code, 202);
  assert.match(mail.text, /Annual time value \(USD\): 32500\.00/);
  assert.doesNotMatch(mail.text, /Guaranteed savings|Injected name|Name:/);
  assert.match(mail.subject, /Time-value calculator/);
  assert.equal(mail.to, env.INBOX_EMAIL);
  assert.equal(mail.replyTo, 'visitor@example.com');
});

test('playbook requests collect only an opted-in email and never pretend SMTP is configured', async () => {
  const body = { resource: 'playbook', email: 'visitor@example.com', consent: true };
  assert.equal((await invoke(createContactHandler({ transport: null, env }), body)).code, 503);
  assert.equal((await invoke(createContactHandler({ transport: null, env }), { ...body, consent: undefined })).code, 400);
  const mail = [];
  const handler = createContactHandler({ transport: { sendMail: async value => { mail.push(value); return { accepted: [env.INBOX_EMAIL] }; } }, env });
  assert.equal((await invoke(handler, body)).code, 202);
  assert.equal(mail.length, 1); // Team follow-up, not an undisclosed marketing subscription.
  assert.match(mail[0].subject, /AI workflow playbook/);
  assert.match(mail[0].text, /explicit visitor consent/);
});

test('careers and partner requests retain their topic and optional URL without claiming a booking', async () => {
  for (const service of ['Careers enquiry', 'Partner enquiry']) {
    let mail;
    const handler = createContactHandler({ transport: { sendMail: async value => { mail = value; return { accepted: [env.INBOX_EMAIL] }; } }, env });
    const result = await invoke(handler, { ...valid, service, company: '' });
    assert.equal(result.code, 202);
    assert.match(mail.subject, new RegExp(service));
    assert.doesNotMatch(mail.text, /New strategy call request/);
    assert.match(mail.text, /Not supplied/);
  }
});
