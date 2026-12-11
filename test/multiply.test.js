const test = require('node:test');
const assert = require('node:assert/strict');
const { multiply } = require('../src/multiply');

test('multiplies positive numbers', () => {
  assert.equal(multiply(2, 3), 6);
});

test('multiplies negative numbers', () => {
  assert.equal(multiply(-2, 3), -6);
  assert.equal(multiply(-2, -3), 6);
});

test('multiplies by zero', () => {
  assert.equal(multiply(5, 0), 0);
  assert.equal(multiply(0, 7), 0);
});
