import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib';
import { assessReadiness, readinessQuestions, readinessMethod, readinessDisclaimer } from './readiness';

/** Loaded on download only. Answers stay in the browser; no service or API key. */
export async function createReadinessPdf(answers: readonly (number | null)[]) {
  const result = assessReadiness(answers);
  if (!result) throw new Error('Complete all ten questions before downloading your report.');

  const pdf = await PDFDocument.create();
  pdf.setTitle('AIVICO Tech - AI readiness report');
  pdf.setAuthor('AIVICO Tech');
  pdf.setSubject('AI readiness self-assessment');
  pdf.setLanguage('en');
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(.10, .13, .18), muted = rgb(.34, .39, .46);
  const blue = rgb(.09, .38, .70), line = rgb(.85, .88, .92);
  const width = 595.28, height = 841.89, margin = 48, contentWidth = width - margin * 2;
  let page = pdf.addPage([width, height]), y = height - 100;
  // Keep punctuation portable across PDF viewers using the standard fonts.
  const text = (value: string) => value.replace(/[\u2010-\u2015]/g, '-').replace(/\s+/g, ' ').trim();
  const wrap = (value: string, font: PDFFont, size: number, available = contentWidth) => {
    const lines: string[] = [];
    let current = '';
    for (const word of text(value).split(' ')) {
      const next = current ? `${current} ${word}` : word;
      if (current && font.widthOfTextAtSize(next, size) > available) { lines.push(current); current = word; }
      else current = next;
    }
    if (current) lines.push(current);
    return lines;
  };
  const header = () => {
    page.drawText('AIVICO TECH', { x: margin, y: height - 48, size: 11, font: bold, color: blue });
    const label = 'AI READINESS / SELF-ASSESSMENT';
    page.drawText(label, { x: width - margin - regular.widthOfTextAtSize(label, 8), y: height - 47, size: 8, font: regular, color: muted });
    page.drawLine({ start: { x: margin, y: height - 65 }, end: { x: width - margin, y: height - 65 }, color: line, thickness: .75 });
  };
  const newPage = () => { page = pdf.addPage([width, height]); y = height - 100; header(); };
  const ensure = (space: number) => { if (y - space < 65) newPage(); };
  const paragraph = (value: string, options: { font?: PDFFont; size?: number; inset?: number; gap?: number } = {}) => {
    const { font = regular, size = 10.5, inset = 0, gap = 8 } = options;
    const leading = size + 4;
    const lines = wrap(value, font, size, contentWidth - inset);
    ensure(lines.length * leading + gap);
    for (const value of lines) {
      page.drawText(value, { x: margin + inset, y, size, font, color: font === bold ? ink : muted });
      y -= leading;
    }
    y -= gap;
  };
  const heading = (value: string) => { ensure(65); paragraph(value, { font: bold, size: 14, gap: 11 }); };

  header();
  paragraph('Your AI readiness report', { font: bold, size: 25, gap: 10 });
  paragraph('Your score, foundations and practical next steps.', { size: 11, gap: 18 });
  const cardTop = y + 8;
  page.drawRectangle({ x: margin, y: cardTop - 102, width: contentWidth, height: 102, color: rgb(.94, .97, 1) });
  page.drawText(String(result.score), { x: margin + 18, y: cardTop - 52, size: 40, font: bold, color: blue });
  page.drawText('out of 100', { x: margin + 19, y: cardTop - 74, size: 10, font: regular, color: muted });
  page.drawText(result.title, { x: margin + 128, y: cardTop - 28, size: 16, font: bold, color: ink });
  wrap(result.summary, regular, 10.5, contentWidth - 146).forEach((value, index) => {
    page.drawText(value, { x: margin + 128, y: cardTop - 48 - index * 14, size: 10.5, font: regular, color: muted });
  });
  y = cardTop - 128;
  heading('Your foundations');
  for (const area of result.areas) {
    page.drawText(area.name, { x: margin, y, size: 10.5, font: regular, color: ink });
    const score = `${area.score}/100`;
    page.drawText(score, { x: width - margin - bold.widthOfTextAtSize(score, 10.5), y, size: 10.5, font: bold, color: blue });
    page.drawLine({ start: { x: margin, y: y - 8 }, end: { x: width - margin, y: y - 8 }, color: line, thickness: .5 });
    y -= 25;
  }
  y -= 10;
  heading('Your next steps');
  const steps = [...result.blockers, ...result.priorities.map(area => area.action)];
  if (!result.priorities.length) steps.push('Agree a supervised pilot, acceptance criteria and a review date with your team.');
  steps.forEach((step, index) => paragraph(`${index + 1}. ${step}`, { gap: 6 }));
  y -= 5;
  ensure(100);
  paragraph(readinessMethod, { size: 9, gap: 6 });
  paragraph(readinessDisclaimer, { size: 9 });

  newPage();
  heading('Your answers');
  readinessQuestions.forEach((question, index) => {
    const answer = question.options[answers[index] as number];
    const questionText = `${index + 1}. ${question.title}`;
    const blockHeight = (wrap(questionText, bold, 10.5).length + wrap(answer, regular, 10.5, contentWidth - 12).length) * 14.5 + 21;
    if (y - blockHeight < 65) { newPage(); heading('Your answers (continued)'); }
    paragraph(questionText, { font: bold, gap: 4 });
    paragraph(answer, { inset: 12, gap: 17 });
  });

  pdf.getPages().forEach((item, index, pages) => {
    item.drawLine({ start: { x: margin, y: 48 }, end: { x: width - margin, y: 48 }, color: line, thickness: .75 });
    item.drawText('AIVICO Tech  |  info@aivicotech.com', { x: margin, y: 32, size: 8, font: regular, color: muted });
    const number = `${index + 1} / ${pages.length}`;
    item.drawText(number, { x: width - margin - regular.widthOfTextAtSize(number, 8), y: 32, size: 8, font: regular, color: muted });
  });
  return pdf.save();
}
