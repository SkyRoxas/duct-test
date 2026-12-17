// 訂單金額的計算和顯示，CLI 和網頁共用。
export function total(items) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function format(amount) {
  return `$${amount}`;
}
