import test from 'node:test';
import assert from 'node:assert/strict';
import { assessReadiness, readinessReport } from './readiness.ts';

test('a report requires exactly ten valid answers, including legitimate zero answers', () => {
  for (const input of [[], Array(9).fill(0), Array(11).fill(3), [...Array(9).fill(1), null], [...Array(9).fill(1), NaN], [...Array(9).fill(1), 4], [...Array(9).fill(1), -1], [...Array(9).fill(1), 1.5]]) assert.equal(assessReadiness(input), null);
  assert.equal(assessReadiness(Array(10).fill(0)).score, 0);
  assert.equal(readinessReport([]), '');
});

test('strong preparation produces a complete report without invented weaknesses', () => {
  const result = assessReadiness(Array(10).fill(3));
  assert.equal(result.score, 100);
  assert.equal(result.title, 'Explore a controlled pilot');
  assert.deepEqual(result.blockers, []);
  assert.deepEqual(result.priorities, []);
  assert.match(readinessReport(Array(10).fill(3)), /supervised pilot/);
});

test('a high overall score cannot hide missing data permission and oversight', () => {
  const answers = Array(10).fill(3); answers[3] = 0; answers[6] = 0;
  const result = assessReadiness(answers);
  assert.equal(result.score, 80);
  assert.equal(result.title, 'Resolve the essentials first');
  assert.equal(result.blockers.length, 2);
  assert.deepEqual(result.priorities.map(area => area.name), ['Data', 'Oversight']);
});

test('guidance bands change at the documented boundaries', () => {
  assert.equal(assessReadiness([3,3,3,2,0,0,0,0,0,0]).title, 'Build your foundations');
  assert.equal(assessReadiness([3,3,3,3,0,0,0,0,0,0]).title, 'Define a focused pilot');
  assert.equal(assessReadiness([3,3,2,2,2,2,2,2,2,0]).score, 67);
  assert.equal(assessReadiness([3,3,2,2,2,2,2,2,2,1]).title, 'Explore a controlled pilot');
});

test('a report includes all ten chosen answers and stays within enquiry size limits', () => {
  const report = readinessReport(Array(10).fill(3));
  assert.match(report, /10\. How prepared/);
  assert.match(report, /not a validated benchmark/);
  assert.ok(report.length < 5000);
});
