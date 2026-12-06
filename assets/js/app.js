  const pages = ['home', 'strategies', 'dashboard', 'wallet', 'deposit', 'withdraw', 'history', 'profile', 'register', 'login', 'recover'];
  const titles = {
    home: 'Homepage',
    strategies: 'Strategy Library',
    dashboard: 'Trading Dashboard',
    wallet: 'Wallet & Balance',
    deposit: 'Deposits',
    withdraw: 'Withdrawals',
    history: 'Transaction History',
    profile: 'Profile Settings',
    register: 'Registration',
    login: 'Login',
    recover: 'Password Recovery'
  };

  const strategiesData = [
    {
      title: 'London–NY Overlap Breakout',
      cat: 'Breakout',
      level: 'Intermediate',
      time: '10 min',
      desc: 'Captures liquidity expansion when the New York session opens over the established London range on EUR/USD and GBP/USD.',
      rules: '1. Mark Asian/Early London high and low.<br>2. Wait for a 15m candle close outside range with volume expansion.<br>3. Place stop-loss inside the range midpoint; target 1:2.5 R:R.'
    },
    {
      title: 'XAU/USD Institutional Pullback',
      cat: 'Trend',
      level: 'Advanced',
      time: '12 min',
      desc: 'Trades Gold (XAU/USD) trend continuations into H1/H4 order blocks and 50-EMA dynamic support zones.',
      rules: '1. Confirm higher-timeframe structure (HH/HL).<br>2. Wait for price retest of prior breakout zone.<br>3. Enter on bullish/bearish engulfing confirmation; cap risk at 1%.'
    },
    {
      title: 'Key Level Supply & Demand',
      cat: 'Price Action',
      level: 'Beginner',
      time: '7 min',
      desc: 'Identifies clean institutional origin zones where strong impulsive moves departed from consolidation.',
      rules: '1. Locate fresh, unmitigated H4 zones.<br>2. Set alerts for first touch retest.<br>3. Require M15 market structure shift before entry.'
    },
    {
      title: '1% Asymmetric Risk Protocol',
      cat: 'Risk',
      level: 'Beginner',
      time: '6 min',
      desc: 'Core position-sizing framework ensuring no single losing streak compromises long-term account survival.',
      rules: '1. Calculate lot size strictly from stop-loss distance.<br>2. Never risk more than 1.0% of demo equity per setup.<br>3. Halt trading after 2 consecutive daily losses.'
    },
    {
      title: 'EMA Trend & RSI Divergence',
      cat: 'Trend',
      level: 'Intermediate',
      time: '8 min',
      desc: 'Combines 20/50 EMA alignment with hidden RSI divergence to time momentum resumption in trending FX pairs.',
      rules: '1. Confirm 20 EMA above 50 EMA on H1.<br>2. Spot hidden bullish divergence on pullback.<br>3. Trail stops below swing lows once 1:1.5 R:R is reached.'
    },
    {
      title: 'False Break Liquidity Sweep',
      cat: 'Price Action',
      level: 'Advanced',
      time: '11 min',
      desc: 'Fades stop-hunts above equal highs or below equal lows when price immediately reclaims the prior range.',
      rules: '1. Identify obvious retail support/resistance pools.<br>2. Wait for wick sweep and rapid close back inside.<br>3. Target opposing range liquidity.'
    }
  ];

  const demoTransactions = [
    { id: 'DEMO-TX-9041', type: 'Deposit (Demo)', method: 'Bank Wire Preview', date: '2026-12-04 14:20', amount: '+$3,000.00', status: 'Demo Credited', badge: 'green' },
    { id: 'DEMO-TX-9042', type: 'Deposit (Demo)', method: 'Card Gateway Preview', date: '2026-12-05 09:15', amount: '+$2,350.00', status: 'Demo Credited', badge: 'green' },
    { id: 'DEMO-TX-9043', type: 'Withdrawal (Demo)', method: 'Verified Bank (•••• 4821)', date: '2026-12-06 11:05', amount: '-$500.00', status: 'Pending Approval (Demo)', badge: 'gold' }
  ];

  function renderStrategies() {
    const container = document.getElementById('strategylist');
    container.innerHTML = strategiesData.map((s, idx) => `
      <article class="card strategycard strat" data-cat="${s.cat}" data-name="${s.title.toLowerCase()} ${s.desc.toLowerCase()}">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="tag ${s.cat === 'Breakout' || s.cat === 'Trend' ? 'gold' : ''}">${s.cat.toUpperCase()}</span>
          <span class="muted" style="font-size:11.5px">${s.level}</span>
        </div>
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
        <div class="stratfoot">
          <span class="muted" style="font-size:12px">Read time: ${s.time}</span>
          <button class="btn small" onclick="openStrategy(${idx})">Open Playbook ↗</button>
        </div>
      </article>
    `).join('');
  }

  function filterStrategies() {
    const q = document.getElementById('searchstrat').value.toLowerCase();
    const cat = document.getElementById('filtertype').value;
    document.querySelectorAll('.strat').forEach(el => {
      const matchText = el.dataset.name.includes(q);
      const matchCat = cat === 'all' || el.dataset.cat === cat;
      el.style.display = (matchText && matchCat) ? 'flex' : 'none';
    });
  }

  function renderTransactions() {
    const tbody = document.getElementById('txTableBody');
    tbody.innerHTML = demoTransactions.map(tx => `
      <tr>
        <td><strong>${tx.id}</strong></td>
        <td>${tx.type}</td>
        <td class="muted">${tx.method}</td>
        <td>${tx.date}</td>
        <td class="${tx.amount.startsWith('+') ? 'positive' : ''}">${tx.amount}</td>
        <td><span class="tag ${tx.badge}">${tx.status}</span></td>
      </tr>
    `).join('');
  }

  function go(id) {
    if (!pages.includes(id)) id = 'home';
    document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === id));
    document.querySelectorAll('.navitem').forEach(a => a.classList.toggle('active', a.dataset.page === id));
    document.getElementById('crumb').textContent = titles[id];
    document.getElementById('sidebar').classList.remove('open');
    window.location.hash = id;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => t.style.display = 'none', 4200);
  }

  function openStrategy(idx) {
    const s = strategiesData[idx];
    document.getElementById('modalCat').textContent = s.cat.toUpperCase() + ' · ' + s.level.toUpperCase();
    document.getElementById('modalTitle').textContent = s.title;
    document.getElementById('modalDesc').textContent = s.desc;
    document.getElementById('modalRules').innerHTML = s.rules;
    document.getElementById('stratModal').classList.add('open');
  }

  function closeModal() {
    document.getElementById('stratModal').classList.remove('open');
  }

  function handleDemoDeposit(e) {
    e.preventDefault();
    const amt = parseFloat(document.getElementById('depAmount').value || 0).toFixed(2);
    const method = document.getElementById('depMethod').value;
    demoTransactions.unshift({
      id: 'DEMO-TX-' + Math.floor(1000 + Math.random() * 9000),
      type: 'Deposit (Demo)',
      method: method.split(' (')[0],
      date: '2026-12-06 12:52',
      amount: '+$' + amt,
      status: 'Demo Preview Logged',
      badge: 'green'
    });
    renderTransactions();
    toast('Demo deposit request ($' + amt + ') logged to ledger. No real money moved.');
    go('history');
  }

  function handleDemoWithdraw(e) {
    e.preventDefault();
    const amt = parseFloat(document.getElementById('wdAmount').value || 0).toFixed(2);
    const method = document.getElementById('wdMethod').value;
    demoTransactions.unshift({
      id: 'DEMO-TX-' + Math.floor(1000 + Math.random() * 9000),
      type: 'Withdrawal (Demo)',
      method: method,
      date: '2026-12-06 12:52',
      amount: '-$' + amt,
      status: 'Pending Approval (Demo)',
      badge: 'gold'
    });
    renderTransactions();
    toast('Demo withdrawal request ($' + amt + ') queued for simulated approval.');
    go('history');
  }

  function handleProfileSave(e) {
    e.preventDefault();
    const name = document.getElementById('profName').value.trim();
    if (name) document.getElementById('userlabel').textContent = name;
    toast('Demo profile settings updated locally.');
  }

  function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    if (name) document.getElementById('userlabel').textContent = name + ' (Demo)';
    toast('Demo registration complete. Welcome to TRADER WITH ME GLOBAL.');
    go('dashboard');
  }

  function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    if (email) document.getElementById('userlabel').textContent = email.split('@')[0] + ' (Demo)';
    toast('Signed into TRADER WITH ME GLOBAL demo workspace.');
    go('dashboard');
  }

  function handleRecover(e) {
    e.preventDefault();
    toast('Demo recovery link dispatched. In production, this uses a verified email provider.');
  }

  renderStrategies();
  renderTransactions();
  const initialHash = location.hash.replace('#', '');
  if (pages.includes(initialHash)) go(initialHash);
