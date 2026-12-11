const test = require('node:test');
const assert = require('node:assert/strict');
const { add } = require('../src/add');

test('adds positive numbers', () => {
  assert.equal(add(2, 3), 5);
});

test('adds negative numbers', () => {
  assert.equal(add(-2, -3), -5);
  assert.equal(add(-2, 5), 3);
});

test('adds decimals', () => {
  assert.ok(Math.abs(add(0.1, 0.2) - 0.3) < Number.EPSILON);
  assert.equal(add(1.5, 2.25), 3.75);
});
