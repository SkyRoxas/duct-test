#!/usr/bin/env node
// 用法：node bin/price.mjs [訂單檔]，預設讀 data/items.json
import { readFileSync } from 'node:fs';
import { format, total } from '../lib/price.mjs';

const file = process.argv[2] ?? new URL('../data/items.json', import.meta.url);
const items = JSON.parse(readFileSync(file, 'utf8'));
for (const item of items) console.log(`${item.name} x${item.qty}  ${format(item.price * item.qty)}`);
console.log(`總計 ${format(total(items))}`);
