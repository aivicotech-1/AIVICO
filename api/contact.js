import { createContactHandler, createTransport } from '../server/contact.js';

// Vercel entry point. SMTP secrets belong in server-side environment variables.
export default createContactHandler({ transport: createTransport() });
