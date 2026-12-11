const test = require('node:test');
const assert = require('node:assert/strict');
const { postUrl } = require('../src/post-url');

test('回傳 /posts/YYYY/MM/<slug>', () => {
  assert.equal(postUrl(new Date('2026-12-11'), 'Hello, World!'), '/posts/2026/12/hello-world');
});

test('月份補成兩位數', () => {
  assert.equal(postUrl(new Date('2026-03-05'), 'Spring'), '/posts/2026/03/spring');
});

test('用 UTC 的年月，跨年的那一刻不會因時區跑掉', () => {
  assert.equal(postUrl(new Date('2027-01-01T00:00:00Z'), 'New Year'), '/posts/2027/01/new-year');
});
