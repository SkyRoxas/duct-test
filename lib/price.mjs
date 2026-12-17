// 訂單金額的計算和顯示，CLI 和網頁共用。
// 價錢是小數，直接相加會有浮點數誤差，所以都換成「分」再算。
const CENTS = 100;

const toCents = (amount) => Math.round(amount * CENTS);

export function total(items) {
  return items.reduce((sum, item) => sum + toCents(item.price) * item.qty, 0) / CENTS;
}

export function format(amount) {
  return `$${amount.toFixed(2)}`;
}
