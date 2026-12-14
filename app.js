// SpendWise Crypto - CoinGecko public API, no key required or committed.
// Optional local key: copy config.example.js to config.js (git-ignored).
const COINS = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
  { id: 'solana', symbol: 'SOL', name: 'Solana' },
  { id: 'tether', symbol: 'USDT', name: 'Tether' },
  { id: 'binancecoin', symbol: 'BNB', name: 'BNB' },
  { id: 'ripple', symbol: 'XRP', name: 'XRP' },
  { id: 'usd-coin', symbol: 'USDC', name: 'USD Coin' },
  { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin' },
  { id: 'cardano', symbol: 'ADA', name: 'Cardano' }
];
const SAMPLE = COINS.map(function (c, i) {
  return { id: c.id, symbol: c.symbol, name: c.name, rank: i + 1, usd: 1, ngn: 1500, change24h: 0 };
});
let prices = [];
let watchlist = JSON.parse(localStorage.getItem('spendwise-watchlist') || '[]');
const $ = function (id) { return document.getElementById(id); };
const fmtNGN = function (n) { return 'NGN ' + Number(n).toLocaleString('en-NG', { maximumFractionDigits: 2 }); };
const fmtUSD = function (n) { return '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 4 }); };

async function fetchMarkets(currency) {
  const ids = COINS.map(function (c) { return c.id; }).join(',');
  const url = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=' + currency + '&ids=' + ids + '&price_change_percentage=24h';
  const res = await fetch(url);
  if (!res.ok) throw new Error('CoinGecko ' + res.status);
  return res.json();
}

async function loadPrices() {
  try {
    const both = await Promise.all([fetchMarkets('usd'), fetchMarkets('ngn')]);
    const ngnById = {};
    both[1].forEach(function (c) { ngnById[c.id] = c.current_price; });
    prices = both[0].map(function (c) {
      return { id: c.id, symbol: c.symbol.toUpperCase(), name: c.name, rank: c.market_cap_rank, usd: c.current_price, ngn: ngnById[c.id], change24h: c.price_change_percentage_24h || 0 };
    });
    $('status').textContent = 'Live prices loaded. Data by CoinGecko.';
  } catch (err) {
    prices = SAMPLE;
    $('status').textContent = 'Live data unavailable - showing clearly labelled SAMPLE data. Data by CoinGecko.';
  }
  render();
}

function render() {
  $('coin').innerHTML = prices.map(function (c) {
    return '<option value="' + c.id + '">' + c.symbol + ' - ' + c.name + '</option>';
  }).join('');
  $('prices').innerHTML = prices.map(function (c) {
    const cls = c.change24h >= 0 ? 'up' : 'down';
    const watched = watchlist.indexOf(c.id) >= 0 ? 'Watching' : 'Watch';
    return '<tr><td>' + (c.rank || '-') + '</td><td>' + c.name + ' (' + c.symbol + ')</td><td>' + fmtUSD(c.usd) + '</td><td>' + fmtNGN(c.ngn) + '</td><td class="' + cls + '">' + c.change24h.toFixed(2) + '%</td><td><button type="button" data-watch="' + c.id + '">' + watched + '</button></td></tr>';
  }).join('');
  document.querySelectorAll('[data-watch]').forEach(function (btn) {
    btn.addEventListener('click', function () { toggleWatch(btn.getAttribute('data-watch')); });
  });
  renderWatchlist();
}

function toggleWatch(id) {
  const i = watchlist.indexOf(id);
  if (i >= 0) watchlist.splice(i, 1); else watchlist.push(id);
  localStorage.setItem('spendwise-watchlist', JSON.stringify(watchlist));
  render();
}

function renderWatchlist() {
  const items = prices.filter(function (c) { return watchlist.indexOf(c.id) >= 0; });
  $('watchlist').innerHTML = items.length ? items.map(function (c) {
    return '<li>' + c.name + ' (' + c.symbol + '): ' + fmtNGN(c.ngn) + ' / ' + fmtUSD(c.usd) + '</li>';
  }).join('') : '<li>Nothing watched yet. Tap Watch beside a coin.</li>';
}

$('check').addEventListener('click', function () {
  const cost = Number($('cost').value);
  const budget = Number($('budget').value);
  const coin = prices.find(function (c) { return c.id === $('coin').value; });
  if (!coin || !(cost > 0)) { $('affordResult').textContent = 'Enter an item cost in naira first.'; return; }
  const amount = cost / coin.ngn;
  const verdict = budget > 0 ? (cost <= budget ? 'Yes - it fits your budget, with ' + fmtNGN(budget - cost) + ' left.' : 'Not yet - it is ' + fmtNGN(cost - budget) + ' over your budget.') : '';
  $('affordResult').textContent = fmtNGN(cost) + ' is about ' + amount.toFixed(8) + ' ' + coin.symbol + '. ' + verdict;
});

$('convert').addEventListener('click', function () {
  const ngn = Number($('ngn').value);
  const usdt = prices.find(function (c) { return c.id === 'tether'; });
  if (!usdt || !(ngn > 0)) { $('convertResult').textContent = 'Enter an amount in naira first.'; return; }
  $('convertResult').textContent = fmtNGN(ngn) + ' is about ' + fmtUSD(ngn / usdt.ngn) + ' at the live USDT rate of ' + fmtNGN(usdt.ngn) + ' per dollar.';
});

$('goalBtn').addEventListener('click', function () {
  const name = $('goalName').value || 'Your goal';
  const target = Number($('goalTarget').value);
  const saved = Number($('goalSaved').value);
  if (!(target > 0)) { $('goalResult').textContent = 'Enter a target amount.'; return; }
  const pct = Math.min(100, Math.max(0, (saved / target) * 100));
  $('goalBar').value = pct;
  localStorage.setItem('spendwise-goal', JSON.stringify({ name: name, target: target, saved: saved }));
  $('goalResult').textContent = name + ': ' + fmtNGN(saved) + ' of ' + fmtNGN(target) + ' saved (' + pct.toFixed(1) + '%). ' + fmtNGN(Math.max(0, target - saved)) + ' to go. Tracking only.';
});

$('solBtn').addEventListener('click', async function () {
  const address = $('solAddress').value.trim();
  const base58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
  if (!base58.test(address)) { $('solResult').textContent = 'That does not look like a valid Solana public address (Base58, 32-44 characters).'; return; }
  $('solResult').textContent = 'Checking balance (read-only)...';
  try {
    const res = await fetch('https://api.mainnet-beta.solana.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getBalance', params: [address] })
    });
    const data = await res.json();
    if (!data.result) throw new Error('No result');
    const sol = data.result.value / 1000000000;
    const solCoin = prices.find(function (c) { return c.id === 'solana'; });
    const value = solCoin ? ' (about ' + fmtNGN(sol * solCoin.ngn) + ')' : '';
    $('solResult').textContent = 'Balance: ' + sol + ' SOL' + value + '. Read-only - nothing was signed.';
  } catch (err) {
    $('solResult').textContent = 'Could not read that balance right now. Please try again later.';
  }
});

loadPrices();
