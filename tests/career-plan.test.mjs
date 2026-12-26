// Run with Node 24: node --test tests/career-plan.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { hardToRead, validFeedback, validLesson, validPlan, validRoles } from '../supabase/functions/generate-career-plan/contract.ts';
import { lessons as readyMade } from '../src/data/curriculum.ts';

const role = { title: 'AI Finance Analyst', whyItFits: 'Uses accounting skills', whatTheyDo: 'Check invoices', portfolioProject: 'Invoice review' };
const roles = [role, { ...role, title: 'Finance Automation Specialist' }];
const weeks = Array.from({ length: 8 }, (_, i) => ({ week: i + 1, title: 'Check invoices', outcome: 'Report' }));
const plan = { title: 'Build a report', destinationRole: role.title, outcome: 'Report', rationale: 'Uses existing skills', weeks };
const step = { icon: 'phone', title: 'Open it', how: 'Tap the app.' };
const lesson = { title: 'Check invoices', why: 'It saves time.', story: [{ icon: 'food', text: 'You cook.' }, { icon: 'help', text: 'A friend helps.' }, { icon: 'ai', text: 'AI helps too.' }],
  idea: 'Start small.', remember: 'Start small.', before: 'It was slow.', after: 'It is quick.', gains: [{ icon: 'clock', text: 'More time.' }, { icon: 'happy', text: 'Less stress.' }],
  learnTask: 'What is slow?', learnExample: 'Bills.', tool: 'ChatGPT', makes: 'A list', steps: [step, step, step], doTask: 'Paste the list.' };
const feedback = { score: 70, headline: 'Good start', strength: 'Clear task', improve: 'Add a check', nextStep: 'Write one check' };

test('requires complete lessons and whole-number scores from 0 to 100', () => {
  assert.ok(validLesson(lesson));
  assert.ok(validFeedback(feedback));
  for (const invalid of [null, {}, { ...lesson, why: '' }, { ...lesson, steps: [step] }, { ...lesson, story: [{ icon: 'made-up', text: 'x' }, ...lesson.story.slice(1)] }]) assert.equal(validLesson(invalid), false);
  for (const score of [-1, 101, 7.5, '80']) assert.equal(validFeedback({ ...feedback, score }), false);
});

test('spots hard English, and every ready-made lesson is complete and easy', () => {
  assert.equal(hardToRead(lesson), '');
  assert.match(hardToRead({ ...lesson, idea: 'Automate the workflow.' }), /automate, workflow/);
  const long = 'This is a very long sentence that keeps going and going so nobody can read it well.';
  assert.match(hardToRead({ ...lesson, why: long, idea: long }), /too long/);
  for (const item of readyMade) {
    assert.ok(validLesson(item), item.id);
    assert.equal(hardToRead(item), '', item.id);
  }
});

test('requires 2 or 3 different complete roles', () => {
  assert.ok(validRoles(roles));
  for (const invalid of [[role], [...roles, ...roles], [role, role], [role, {}], [role, null]]) {
    assert.equal(validRoles(invalid), false);
  }
});

test('requires the chosen destination and eight ordered, complete weeks', () => {
  assert.ok(validPlan(plan, role.title));
  assert.equal(validPlan(plan, 'Different role'), false);
  for (const invalid of [weeks.slice(1), weeks.toReversed(), [...weeks, weeks[0]], weeks.with(1, null), weeks.with(0, { ...weeks[0], outcome: ' ' })]) {
    assert.equal(validPlan({ ...plan, weeks: invalid }, role.title), false);
  }
});

test('checks sign-in, both planner modes and upstream failures with simulated services', async t => {
  let handler;
  globalThis.Deno = { env: { get: () => 'test' }, serve: fn => { handler = fn; } };
  t.after(() => { delete globalThis.Deno; });
  await import('../supabase/functions/generate-career-plan/index.ts');
  let result = { suggestedRoles: roles };
  const calls = t.mock.method(globalThis, 'fetch', async url => url.endsWith('/user')
    ? Response.json({ id: 'test' })
    : Response.json({ choices: [{ message: { content: JSON.stringify(result) } }] }));
  const invoke = (mode, headers = { Authorization: 'Bearer test' }, task = undefined) => handler(new Request('https://example.invalid', {
    method: 'POST', headers, body: JSON.stringify({ mode, learner: { role: 'Accountant', selectedRole: role.title }, task }),
  }));
  assert.equal((await invoke('roles', {})).status, 401);
  assert.equal(calls.mock.callCount(), 0);
  assert.deepEqual(await (await invoke('roles')).json(), result);
  result = { plan };
  assert.deepEqual(await (await invoke('plan')).json(), result);
  result = { plan: { ...plan, weeks: [] } };
  assert.equal((await invoke('plan')).status, 502);

  const signedIn = { Authorization: 'Bearer test' };
  const task = { week: 1, title: 'Check invoices', message: 'I check invoices by hand' };
  for (const [mode, output] of [['lesson', { lesson }], ['coach', { reply: 'Start with one invoice.' }], ['feedback', { feedback }]]) {
    result = output;
    assert.deepEqual(await (await invoke(mode, signedIn, task)).json(), output);
    result = {};
    assert.equal((await invoke(mode, signedIn, task)).status, 502);
  }
  // A hard lesson is written once more. If the second try is no better, the first is still used.
  const asked = () => calls.mock.calls.filter(call => call.arguments[0].includes('openai')).length;
  const hard = { ...lesson, idea: 'Automate the workflow.' };
  result = { lesson: hard };
  let count = asked();
  assert.deepEqual(await (await invoke('lesson', signedIn, task)).json(), { lesson: hard });
  assert.equal(asked() - count, 2);
  result = { lesson };
  count = asked();
  await invoke('lesson', signedIn, task);
  assert.equal(asked() - count, 1);

  // Missing lesson or answer is refused before OpenAI is paid for.
  const paid = () => calls.mock.calls.filter(call => call.arguments[0].includes('openai')).length;
  const before = paid();
  assert.equal((await invoke('lesson', signedIn)).status, 502);
  assert.equal((await invoke('feedback', signedIn, { ...task, message: ' ' })).status, 502);
  assert.equal(paid(), before);
});
