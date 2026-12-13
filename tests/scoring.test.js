const test = require('node:test');
const assert = require('node:assert/strict');

const data = require('../js/questions.js');
const scoring = require('../js/scoring.js');

test('dataset has 50 balanced questions (10 per trait: 5 forward, 5 reverse)', () => {
  assert.equal(data.QUESTIONS.length, 50);

  const ids = new Set(data.QUESTIONS.map((q) => q.id));
  assert.equal(ids.size, 50, 'All question IDs must be unique');

  data.TRAIT_ORDER.forEach((trait) => {
    const items = data.QUESTIONS.filter((q) => q.trait === trait);
    assert.equal(items.length, 10, `${trait} should have 10 items`);
    assert.equal(items.filter((q) => !q.reverse).length, 5, `${trait} should have 5 forward items`);
    assert.equal(items.filter((q) => q.reverse).length, 5, `${trait} should have 5 reverse items`);
  });
});

test('quick mode has 20 balanced questions (4 per trait: 2 forward, 2 reverse)', () => {
  const quick = scoring.getQuestionsForMode('quick');
  assert.equal(quick.length, 20);

  data.TRAIT_ORDER.forEach((trait) => {
    const items = quick.filter((q) => q.trait === trait);
    assert.equal(items.length, 4, `${trait} quick should have 4 items`);
    assert.equal(items.filter((q) => !q.reverse).length, 2);
    assert.equal(items.filter((q) => q.reverse).length, 2);
  });
});

test('all neutral answers (3) score 50 and moderate band for all traits', () => {
  const answers = {};
  data.QUESTIONS.forEach((q) => {
    answers[q.id] = 3;
  });

  const result = scoring.scoreAssessment(answers, 'full');
  assert.equal(result.isComplete, true);
  assert.equal(result.answeredCount, 50);

  data.TRAIT_ORDER.forEach((trait) => {
    assert.equal(result.scores[trait].score, 50);
    assert.equal(result.scores[trait].mean, 3);
    assert.equal(result.scores[trait].band, 'moderate');
  });

  assert.equal(result.profile.archetypeTitle, '柔軟なバランス・アダプター');
});

test('reverse-scored items flip 1<->5 and produce 0..100 extremes accurately', () => {
  const answers = {};
  data.QUESTIONS.forEach((q) => {
    if (q.trait === 'O') {
      // Max Openness
      answers[q.id] = q.reverse ? 1 : 5;
    } else if (q.trait === 'N') {
      // Min Neuroticism
      answers[q.id] = q.reverse ? 5 : 1;
    } else {
      answers[q.id] = 3;
    }
  });

  const result = scoring.scoreAssessment(answers, 'full');
  assert.equal(result.scores.O.score, 100);
  assert.equal(result.scores.O.band, 'high');
  assert.equal(result.scores.N.score, 0);
  assert.equal(result.scores.N.band, 'low');
  assert.equal(result.profile.insights.length, 3);
});

test('incomplete answers report isComplete=false and accurate answeredCount', () => {
  const quick = scoring.getQuestionsForMode('quick');
  const partialAnswers = {
    [quick[0].id]: 4,
    [quick[1].id]: 2
  };

  const result = scoring.scoreAssessment(partialAnswers, 'quick');
  assert.equal(result.totalQuestions, 20);
  assert.equal(result.answeredCount, 2);
  assert.equal(result.isComplete, false);
});

test('formatResultText produces readable Japanese summary', () => {
  const answers = {};
  scoring.getQuestionsForMode('quick').forEach((q) => {
    answers[q.id] = q.trait === 'O' || q.trait === 'C' ? (q.reverse ? 1 : 5) : 3;
  });
  const result = scoring.scoreAssessment(answers, 'quick');
  const text = scoring.formatResultText(result);

  assert.match(text, /クイック診断（20問）/);
  assert.match(text, /構想を形にするビジョナリー/);
  data.TRAIT_ORDER.forEach((trait) => {
    assert.match(text, new RegExp(data.TRAITS[trait].name));
  });
});
