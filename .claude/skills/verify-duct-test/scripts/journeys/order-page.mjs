// 打開訂單頁，截金額和結帳按鈕。
import { run, expect, BASE_URL } from '../lib.mjs';

await run('order-page', async ({ page, proof, caption, focus }) => {
  await caption('打開訂單頁');
  await page.goto(`${BASE_URL}/web/`);
  const total = page.locator('#total');
  await total.waitFor();
  expect((await total.textContent()).startsWith('總計'), 'total missing');
  await caption('看每一項的金額');
  await focus(page.locator('#items'));
  await proof('1-items');
  await caption('看總計和結帳按鈕');
  await focus(page.locator('#total'));
  await proof('2-total');
  await focus(page.locator('#checkout'));
  await proof('3-checkout');
});
