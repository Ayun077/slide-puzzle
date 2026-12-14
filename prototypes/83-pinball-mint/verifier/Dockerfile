# 昭和遊技場 · 排位賽後驗證伺服器
# 建置時的資料夾要是 prototypes/83-pinball-mint（才拿得到 game.js 與 index.html）：
#   cd prototypes/83-pinball-mint
#   docker build -f verifier/Dockerfile -t showa-verifier .
# 沒有任何 npm 套件，只用 Node 內建功能。
FROM node:22-slim
WORKDIR /app
COPY game.js index.html ./
COPY sim/headless.mjs sim/verify-core.mjs ./sim/
COPY verifier/server.mjs verifier/billing.mjs ./verifier/
ENV NODE_ENV=production
USER node
CMD ["node", "--max-old-space-size=384", "verifier/server.mjs"]
