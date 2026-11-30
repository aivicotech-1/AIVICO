import test from 'node:test';
import assert from 'node:assert/strict';
import { services } from './content.ts';
import { serviceFaqs, serializeFaqSchema } from './serviceFaqs.ts';

test('every published service has sourced, non-empty FAQs without duplicate questions', () => {
  assert.deepEqual(Object.keys(serviceFaqs).sort(), services.map(service => service.slug).sort());
  const questions = new Set();
  for (const service of services) {
    assert.ok(serviceFaqs[service.slug].length > 0);
    for (const item of serviceFaqs[service.slug]) {
      assert.ok(item.question.trim() && item.answer.trim() && item.source.trim());
      assert.ok(!questions.has(item.question), `Duplicate question: ${item.question}`);
      questions.add(item.question);
    }
  }
});

test('FAQ schema preserves the displayed questions and answers without editorial source notes', () => {
  const items = services.flatMap(service => serviceFaqs[service.slug]);
  const schema = JSON.parse(serializeFaqSchema(items));
  assert.equal(schema['@context'], 'https://schema.org');
  assert.equal(schema['@type'], 'FAQPage');
  assert.equal(schema.mainEntity.length, items.length);
  assert.deepEqual(schema.mainEntity, items.map(item => ({
    '@type': 'Question', name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })));
});

test('FAQ serialization cannot terminate its script element and preserves special characters', () => {
  const item = { question: 'R&D < AI?', answer: '</script><script>alert("test")</script> — café' };
  const output = serializeFaqSchema([item]);
  assert.ok(!output.includes('<'));
  const question = JSON.parse(output).mainEntity[0];
  assert.equal(question.name, item.question);
  assert.equal(question.acceptedAnswer.text, item.answer);
});
