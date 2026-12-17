import { format, total } from '../lib/price.mjs';

const items = await (await fetch('../data/items.json')).json();
const sum = total(items);
document.getElementById('items').innerHTML = items
  .map((item) => `<tr><td>${item.name} x${item.qty}</td><td class="amount">${format(total([item]))}</td></tr>`)
  .join('');
document.getElementById('total').textContent = `總計 ${format(sum)}`;
const checkout = document.getElementById('checkout');
checkout.textContent = `結帳（${format(sum)}）`;
checkout.disabled = sum <= 0;
