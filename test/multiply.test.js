const test = require('node:test');
const assert = require('node:assert');
const { multiply } = require('../src/multiply');

test('兩個正數相乘', () => {
  assert.strictEqual(multiply(2, 3), 6);
});

test('負數相乘', () => {
  assert.strictEqual(multiply(-2, 3), -6);
  assert.strictEqual(multiply(-2, -3), 6);
});

test('乘以 0', () => {
  assert.strictEqual(multiply(5, 0), 0);
  assert.strictEqual(multiply(0, 7), 0);
});
