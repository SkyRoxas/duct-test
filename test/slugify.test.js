const test = require('node:test');
const assert = require('node:assert/strict');
const { slugify } = require('../src/slugify');

test('轉成小寫，空白和標點換成一個 -', () => {
  assert.equal(slugify('Hello, World!'), 'hello-world');
});

test('連續的空白和標點只換成一個 -', () => {
  assert.equal(slugify('a  --  b...c'), 'a-b-c');
});

test('去掉頭尾的 -', () => {
  assert.equal(slugify('  ¡Hola!  '), 'hola');
});

test('保留數字和非英文字母', () => {
  assert.equal(slugify('Node 24 新功能'), 'node-24-新功能');
});

test('只有標點時回傳空字串', () => {
  assert.equal(slugify('?!'), '');
});

test('組合符號留在字裡，不會把字切開', () => {
  assert.equal(slugify('हिन्दी भाषा'), 'हिन्दी-भाषा');
  assert.equal(slugify('İstanbul'), 'i̇stanbul');
});

test('組合和預先組好的重音字母得到同一個 slug', () => {
  assert.equal(slugify('Café au lait'), slugify('Café au lait'));
});
