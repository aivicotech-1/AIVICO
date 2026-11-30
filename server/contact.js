import nodemailer from 'nodemailer';
import { prepareResourceLead } from './resource-leads.js';

export function createTransport(env = process.env) {
  if (!env.SMTP_USER || !env.SMTP_PASS) return null;
  return nodemailer.createTransport({
    host: env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(env.SMTP_PORT) || 587,
    secure: Number(env.SMTP_PORT) === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
}

// Injectable transport keeps verification local: tests never send email.
export function createContactHandler({ transport, env = process.env, now = Date.now }) {
  const attempts = new Map();
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Use POST to send an enquiry.' });
    }
    const timestamp = now();
    for (const [key, value] of attempts) if (timestamp - value.started >= 60_000) attempts.delete(key);
    // Do not trust a client-controlled forwarded header for rate limiting.
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const current = attempts.get(ip) || { started: timestamp, count: 0 };
    if (current.count >= 5) {
      res.setHeader('Retry-After', '60');
      return res.status(429).json({ error: 'Please wait a minute before trying again.' });
    }
    current.count++; attempts.set(ip, current);
    let body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) return res.status(400).json({ error: 'A valid enquiry is required.' });
    if (body.website) return res.status(400).json({ error: 'Your request could not be accepted.' });
    const resource = prepareResourceLead(body);
    if (resource.error) return res.status(400).json({ error: resource.error });
    body = resource.body;
    const resourceRequest = body.resource === 'calculator' || body.resource === 'playbook';
    const fields = {};
    const limits = { name: 100, email: 254, company: 500, service: 100, message: 5000, timeline: 100 };
    for (const [key, limit] of Object.entries(limits)) {
      const value = body[key] ?? '';
      if (typeof value !== 'string' || value.length > limit) return res.status(400).json({ error: `Please check the ${key} field.` });
      fields[key] = value.trim();
    }
    if (!resourceRequest && (!fields.name || /[\r\n]/.test(fields.name))) return res.status(400).json({ error: 'A valid name is required.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) return res.status(400).json({ error: 'A valid email is required.' });
    if (fields.message.length < 10) return res.status(400).json({ error: 'Please describe your project in at least 10 characters.' });
    if (/[\r\n]/.test(fields.service)) return res.status(400).json({ error: 'Please check the service field.' });
    if (!transport) return res.status(503).json({ error: 'Online enquiries are temporarily unavailable. Please email info@aivicotech.com instead.' });
    try {
      const readiness = fields.service === 'AI readiness assessment';
      const companyEnquiry = ['Careers enquiry', 'Partner enquiry'].includes(fields.service);
      const result = await transport.sendMail({
        from: { name: 'AIVICO Tech website', address: env.SMTP_USER },
        to: env.INBOX_EMAIL || 'info@aivicotech.com', replyTo: fields.email,
        subject: `AIVICO Tech ${resourceRequest || companyEnquiry ? fields.service : readiness ? 'AI readiness assessment' : 'strategy call'} — ${resourceRequest ? fields.email : fields.name}`,
        // Plain text prevents user-supplied HTML from being interpreted in email.
        text: `${resourceRequest ? 'Resource follow-up request (explicit visitor consent)' : companyEnquiry ? fields.service : readiness ? 'AI readiness follow-up request (visitor-provided self-assessment)' : 'New strategy call request'}\n\n${resourceRequest ? '' : `Name: ${fields.name}\n`}Email: ${fields.email}\n${fields.service === 'Careers enquiry' ? 'Profile or portfolio' : 'Company website'}: ${fields.company || 'Not supplied'}\nService: ${fields.service || 'General'}\nTimeline: ${fields.timeline || 'Not supplied'}\n\n${readiness ? 'Readiness report' : 'Enquiry details'}\n${fields.message}`,
      });
      if (!result.accepted?.length) throw new Error('No recipient accepted the message');
      return res.status(202).json({ received: true });
    } catch {
      console.error('[contact] Email delivery failed.');
      return res.status(502).json({ error: 'Your request could not be delivered. Please try again or email info@aivicotech.com.' });
    }
  };
}
