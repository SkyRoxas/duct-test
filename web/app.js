import { format, total } from '../lib/price.mjs';

const items = await (await fetch('../data/items.json')).json();
document.getElementById('items').innerHTML = items
  .map((item) => `<tr><td>${item.name} x${item.qty}</td><td class="amount">${format(item.price * item.qty)}</td></tr>`)
  .join('');
document.getElementById('total').textContent = `總計 ${format(total(items))}`;
