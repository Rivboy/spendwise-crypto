# SpendWise Crypto

Can I afford this? Crypto prices in plain naira for beginners.

Live demo: https://muse.ai/s/spendwise-crypto-demo-xkr6um0xjxsxgzm/KrJr1n6HVCx8Qd5q5vLJUjR68sMXBn2rptMZFHZ6UCY

## What it does

- Enter an item cost in naira, pick a coin, and see how much of that coin it costs, plus a plain yes / not-yet answer against your budget.
- NGN/USD converter using the live USDT price.
- Live prices for BTC, ETH, SOL, USDT, BNB, XRP, USDC, DOGE and ADA in USD and NGN, with market rank and 24h change.
- A personal watchlist and a savings-goal tracker (tracking only, no money moves).
- A beginner guide that explains crypto in plain language.
- A read-only Solana wallet viewer: paste a public address to see its SOL balance and naira value. No signing, no private keys, ever.
- If live data is unavailable, clearly labelled sample data is shown as a fallback.

This app is for learning and budgeting. It is not financial advice.

## CoinGecko

All prices come from the CoinGecko public API. The /coins/markets endpoint (USD and NGN) drives the price table, the affordability calculator, the NGN/USD converter, the watchlist, the savings goal and the Solana balance valuation.

Data by CoinGecko.

No API key is committed to this repository. An optional key can be supplied locally via config.js (see config.example.js) or an environment variable (see .env.example); config.js and .env are git-ignored.

## Solana

The wallet viewer validates a Solana public address (Base58) and reads its balance with the getBalance JSON-RPC method on mainnet, then values it in naira using the CoinGecko SOL price. It is read-only: it never asks for a seed phrase or private key and never signs transactions.

## Run locally

python3 -m http.server 8000

Then open http://localhost:8000 in your browser.

## Files

- index.html - page structure
- styles.css - styling
- app.js - CoinGecko fetch, affordability, watchlist, goal tracker, Solana viewer
- config.example.js - optional local config template (copy to config.js)
- .env.example - optional environment template
