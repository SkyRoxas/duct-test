import assert from 'node:assert/strict';
import { test } from 'node:test';
import { format, total } from '../lib/price.mjs';

test('total 加總每項的單價乘數量', () => {
  assert.equal(total([{ price: 2, qty: 3 }, { price: 1, qty: 1 }]), 7);
});

test('format 加上錢字號', () => {
  assert.equal(format(7), '$7');
});
