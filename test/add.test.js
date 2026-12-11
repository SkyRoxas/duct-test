const test = require('node:test');
const assert = require('node:assert');
const { add } = require('../src/add');

test('兩個正數相加', () => {
  assert.strictEqual(add(2, 3), 5);
});

test('負數相加', () => {
  assert.strictEqual(add(-2, -3), -5);
  assert.strictEqual(add(-2, 5), 3);
});

test('小數相加', () => {
  assert.ok(Math.abs(add(0.1, 0.2) - 0.3) < Number.EPSILON);
});
