import assert from 'node:assert/strict';
import { test } from 'node:test';
import { format, total } from '../lib/price.mjs';

test('total 加總每項的單價乘數量', () => {
  assert.equal(total([{ price: 2, qty: 3 }, { price: 1, qty: 1 }]), 7);
});

test('total 沒有浮點數誤差', () => {
  assert.equal(total([{ price: 10.1, qty: 3 }, { price: 0.7, qty: 3 }]), 32.4);
  assert.equal(total([{ price: 10.1, qty: 3 }]), 30.3);
});

test('format 固定兩位小數', () => {
  assert.equal(format(7), '$7.00');
  assert.equal(format(30.3), '$30.30');
});
