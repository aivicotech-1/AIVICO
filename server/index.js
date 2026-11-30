import 'dotenv/config';
import express from 'express';
import { createContactHandler, createTransport } from './contact.js';

const app = express();
app.use(express.json({ limit: '12kb' }));
app.all('/api/contact', createContactHandler({ transport: createTransport() }));
app.use((error, _req, res, _next) => {
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Please shorten your enquiry.' });
  return res.status(400).json({ error: 'A valid JSON enquiry is required.' });
});
app.listen(process.env.PORT || 3001, () => console.log(`AIVICO Tech API ready on :${process.env.PORT || 3001}`));
