---
name: verify-duct-test
description: 在瀏覽器打開 duct-test 的訂單頁，截圖和錄影，證明畫面的改動有效。
---

# verify-duct-test

## Doctor

- `node --version` 要 18 以上。
- 有安裝 Google Chrome。
- `~/.cache/verify-duct-test/node_modules/playwright-core` 存在。沒有就跑 `scripts/setup.sh`。

## Launch

在 repo 根目錄開靜態伺服器。同一台電腦同時有好幾個驗證在跑時，換一個 port：

```bash
python3 -m http.server <port> --bind 127.0.0.1
```

## Drive

```bash
PORT=<port> RECORD_VIDEO=1 node .claude/skills/verify-duct-test/scripts/journeys/order-page.mjs
```

沒有對應的 journey 時，照 `journeys/order-page.mjs` 在 scratchpad 寫一個。從 `lib.mjs` import `run`、`expect` 和 `BASE_URL`。

## Evidence

證據在 `tmp/verify-duct-test/<時間>-<名稱>/`：每一步的 `.png`、`.aria.txt`、`log.jsonl` 和 `journey.webm`。

## Cleanup

停掉自己開的 `http.server`。`tmp/` 留著當證據，不要 commit。
