import React, { useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured } from './supabase'
import { Menu, X, ChevronRight, ArrowUpRight, ShieldCheck, TrendingUp, BookOpen, LayoutDashboard, Wallet, UserRound, LogOut, Plus, Search, LockKeyhole, Mail, ChartNoAxesCombined, CircleHelp, Clock3, BadgeCheck } from 'lucide-react'

const strategies = [
  { name: 'London Session Breakout', category: 'Session', level: 'Intermediate', timeframe: 'M15–H1', description: 'Plan around the London session range and wait for a confirmed breakout and retest.', risk: 'Use a defined invalidation level; avoid chasing the first candle.' },
  { name: 'Trend Pullback', category: 'Trend', level: 'Beginner', timeframe: 'H1–H4', description: 'Look for a pullback toward a trend area, then wait for price-action confirmation.', risk: 'Skip setups when the market is range-bound or the stop is too wide.' },
  { name: 'Order Block Study', category: 'Price Action', level: 'Advanced', timeframe: 'M15–H4', description: 'Study areas of displacement and potential retests as a structured chart exercise.', risk: 'Zones are hypotheses, not guaranteed support or resistance.' },
  { name: 'Range Rejection', category: 'Price Action', level: 'Beginner', timeframe: 'M15–H1', description: 'Map a clear range and study rejection near its boundaries.', risk: 'Avoid entries in the middle of the range; define risk before entry.' },
  { name: 'NY Session Continuation', category: 'Session', level: 'Intermediate', timeframe: 'M15–H1', description: 'Review continuation setups during the New York session after a directional move.', risk: 'Watch scheduled news and volatility; reduce exposure when uncertain.' },
]
const navItems = [
  ['Overview', 'dashboard', LayoutDashboard], ['Strategies', 'strategies', BookOpen],
  ['Trade journal', 'journal', ChartNoAxesCombined], ['Wallet', 'wallet', Wallet], ['Profile', 'profile', UserRound]
]
function money(n) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n) }

export default function App() {
  const [page, setPage] = useState('home')
  const [menu, setMenu] = useState(false)
  const [user, setUser] = useState(null)
  const [authMode, setAuthMode] = useState('login')
  const [notice, setNotice] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [journal, setJournal] = useState([])
  const [symbol, setSymbol] = useState('EUR/USD')
  const [direction, setDirection] = useState('Long')
  const [setup, setSetup] = useState('')
  const [risk, setRisk] = useState('1')
  const [requestType, setRequestType] = useState('Deposit')
  const [requestAmount, setRequestAmount] = useState('')
  const [requests, setRequests] = useState([])
  const [profileName, setProfileName] = useState('')

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
    return () => listener.subscription.unsubscribe()
  }, [])

  const filtered = useMemo(() => strategies.filter(s =>
    (filter === 'All' || s.category === filter) &&
    (s.name + s.description + s.category).toLowerCase().includes(query.toLowerCase())
  ), [filter, query])

  function go(next) { setPage(next); setMenu(false); setNotice(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  function requireMember(next) { if (!user) { setAuthMode('login'); setPage('auth'); setNotice('Please sign in to access your member workspace.'); } else go(next) }

  async function handleAuth(e) {
    e.preventDefault(); setNotice('')
    if (!supabase) {
      setNotice('Preview mode: configure Supabase environment variables to enable real registration and login.')
      return
    }
    try {
      if (authMode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password, options: { data: { display_name: name } } })
        if (error) throw error
        setNotice('Registration submitted. Check your email to confirm your account.')
      } else if (authMode === 'recover') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
        if (error) throw error
        setNotice('Password recovery email sent if the account exists.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        go('dashboard')
      }
    } catch (err) { setNotice(err.message || 'Authentication failed.') }
  }
  async function logout() { if (supabase) await supabase.auth.signOut(); setUser(null); go('home') }
  async function addJournal(e) {
    e.preventDefault()
    if (!user) { setNotice('Sign in to save a private trade journal entry.'); return }
    if (supabase) {
      const { error } = await supabase.from('trade_journal').insert({ user_id: user.id, symbol, direction, setup, risk_percent: Number(risk) })
      if (error) { setNotice(error.message); return }
    }
    setJournal(prev => [{ symbol, direction, setup: setup || 'Personal setup', risk, created: new Date().toLocaleDateString() }, ...prev])
    setSetup(''); setNotice('Journal entry saved.')
  }
  function submitRequest(e) {
    e.preventDefault()
    if (!user) { setNotice('Sign in to submit a request.'); return }
    const amount = Number(requestAmount)
    if (!amount || amount <= 0) { setNotice('Enter a valid amount.'); return }
    setRequests(prev => [{ type: requestType, amount, status: 'Demo request only', date: new Date().toLocaleDateString() }, ...prev])
    setRequestAmount(''); setNotice('Demo request recorded locally. No money was sent or received.')
  }

  return <div className="app-shell">
    <header className="topbar">
      <button className="icon-btn mobile-menu" onClick={() => setMenu(!menu)} aria-label="Toggle navigation">{menu ? <X/> : <Menu/>}</button>
      <button className="brand" onClick={() => go('home')}><span className="brand-mark">TM</span><span>TRADER WITH ME <b>GLOBAL</b></span></button>
      <nav className={menu ? 'nav open' : 'nav'}>
        <button onClick={() => go('home')}>Home</button>
        <button onClick={() => go('strategies')}>Strategies</button>
        <button onClick={() => requireMember('dashboard')}>Member area</button>
      </nav>
      <div className="top-actions">
        {user ? <button className="user-pill" onClick={() => go('profile')}><UserRound size={16}/>{user.user_metadata?.display_name || user.email?.split('@')[0] || 'Member'}</button> :
          <button className="user-pill" onClick={() => { setAuthMode('login'); go('auth') }}><LockKeyhole size={15}/> Member login</button>}
      </div>
    </header>

    {!isSupabaseConfigured && <div className="preview-banner"><ShieldCheck size={15}/> PREVIEW MODE — demo interface; authentication and data storage are not connected.</div>}
    <main>
      {page === 'home' && <Home go={go} requireMember={requireMember} />}
      {page === 'strategies' && <section className="page-wrap"><PageTitle eyebrow="RESEARCH & EDUCATION" title="Strategy library" subtitle="Structured playbooks for chart study. Strategies are educational examples, not trade signals."/><div className="filters"><div className="searchbox"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search strategies"/></div><select value={filter} onChange={e => setFilter(e.target.value)}><option>All</option>{['Session','Trend','Price Action'].map(x=><option key={x}>{x}</option>)}</select></div><div className="strategy-grid">{filtered.map(s=><StrategyCard key={s.name} strategy={s} />)}</div></section>}
      {page === 'auth' && <section className="auth-wrap"><div className="auth-card"><div className="brand-mark large">TM</div><p className="eyebrow">MEMBER ACCESS</p><h1>{authMode === 'signup' ? 'Create your account' : authMode === 'recover' ? 'Recover access' : 'Welcome back'}</h1><p className="muted">Access your strategy workspace and trade journal.</p><form onSubmit={handleAuth} className="form">
        {authMode === 'signup' && <label>Full name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label>}
        <label>Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label>
        {authMode !== 'recover' && <label>Password<input required minLength={8} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label>}
        <button className="btn primary full" type="submit">{authMode === 'signup' ? 'Register' : authMode === 'recover' ? 'Send recovery email' : 'Sign in'} <ArrowUpRight size={17}/></button>
      </form>{notice && <p className="notice">{notice}</p>}<div className="auth-links">{authMode !== 'login' && <button onClick={()=>setAuthMode('login')}>Back to login</button>}{authMode === 'login' && <><button onClick={()=>setAuthMode('recover')}>Forgot password?</button><button onClick={()=>setAuthMode('signup')}>Create account</button></>}</div><p className="tiny muted">Never share your password or account recovery code.</p></div></section>}
      {page === 'dashboard' && <MemberLayout user={user} page={page} go={go} logout={logout}><PageTitle eyebrow="MEMBER WORKSPACE" title="Your dashboard" subtitle="A place to organize your learning and trade journal."/><div className="stats"><Stat label="Journal entries" value={journal.length} icon={BookOpen}/><Stat label="Risk guideline" value="1%*" icon={ShieldCheck}/><Stat label="Account balance" value="Not connected" icon={Wallet}/></div><div className="panel"><h3>Recent journal activity</h3>{journal.length ? journal.slice(0,4).map((j,i)=><div className="activity" key={i}><span className="symbol">{j.symbol}</span><span>{j.direction} · {j.setup}</span><small>{j.created}</small></div>) : <Empty text="No journal entries yet. Start by recording a planned or reviewed setup."/>}<button className="btn secondary" onClick={()=>go('journal')}>Open trade journal <ChevronRight size={16}/></button></div><p className="tiny muted">*Illustrative risk education only, not personalized financial advice.</p></MemberLayout>}
      {page === 'journal' && <MemberLayout user={user} page={page} go={go} logout={logout}><PageTitle eyebrow="RECORD & REVIEW" title="Trade journal" subtitle="Record your study notes. Entries are private when saved to your configured Supabase account."/><div className="panel"><form className="form two-col" onSubmit={addJournal}><label>Pair<input value={symbol} onChange={e=>setSymbol(e.target.value)} required/></label><label>Direction<select value={direction} onChange={e=>setDirection(e.target.value)}><option>Long</option><option>Short</option></select></label><label className="span-2">Setup / notes<input value={setup} onChange={e=>setSetup(e.target.value)} placeholder="What did you observe?"/></label><label>Risk plan (%)<input type="number" min="0" max="100" step=".1" value={risk} onChange={e=>setRisk(e.target.value)}/></label><button className="btn primary" type="submit"><Plus size={16}/> Save journal entry</button></form>{notice && <p className="notice">{notice}</p>}</div><div className="panel"><h3>Entries</h3>{journal.length ? journal.map((j,i)=><div className="activity" key={i}><b>{j.symbol}</b><span>{j.direction} · {j.setup}</span><small>{j.created}</small></div>) : <Empty text="Your journal is empty."/>}</div></MemberLayout>}
      {page === 'wallet' && <MemberLayout user={user} page={page} go={go} logout={logout}><PageTitle eyebrow="ACCOUNT REQUESTS" title="Wallet" subtitle="This starter does not hold funds or process payments."/><div className="warning"><ShieldCheck size={18}/><span><b>Not a live wallet.</b> No deposits or withdrawals are processed. This form records a local demo request only.</span></div><div className="panel"><form className="form two-col" onSubmit={submitRequest}><label>Request type<select value={requestType} onChange={e=>setRequestType(e.target.value)}><option>Deposit</option><option>Withdrawal</option></select></label><label>Amount (illustrative USD)<input type="number" min="1" step=".01" value={requestAmount} onChange={e=>setRequestAmount(e.target.value)} required placeholder="0.00"/></label><button className="btn primary" type="submit">Record demo request <ArrowUpRight size={16}/></button></form>{notice && <p className="notice">{notice}</p>}</div><div className="panel"><h3>Request history</h3>{requests.length ? requests.map((r,i)=><div className="activity" key={i}><b>{r.type} · {money(r.amount)}</b><span>{r.status}</span><small>{r.date}</small></div>) : <Empty text="No requests recorded."/>}</div></MemberLayout>}
      {page === 'profile' && <MemberLayout user={user} page={page} go={go} logout={logout}><PageTitle eyebrow="ACCOUNT SETTINGS" title="Profile" subtitle="Your authenticated account details."/><div className="panel profile"><div className="avatar"><UserRound/></div><h3>{user?.user_metadata?.display_name || 'Member'}</h3><p className="muted">{user?.email}</p><div className="verified"><BadgeCheck size={16}/> Supabase account {isSupabaseConfigured ? 'connected' : 'preview'}</div><button className="btn secondary" onClick={logout}><LogOut size={16}/> Sign out</button></div></MemberLayout>}
    </main>
    <footer><div className="brand smallbrand"><span className="brand-mark">TM</span><span>TRADER WITH ME <b>GLOBAL</b></span></div><p>Forex education · Strategy research · Risk awareness</p><p className="tiny">Trading involves substantial risk. Educational content only; not financial advice or a brokerage service.</p><span className="tiny">© {new Date().getFullYear()} Trader With Me Global</span></footer>
  </div>
}

function Home({ go, requireMember }) {
  return <><section className="hero page-wrap"><div className="hero-copy"><p className="eyebrow">INSTITUTIONAL DISCIPLINE · GLOBAL FX WORKSPACE</p><h1>Master the Markets with <span>TRADER WITH ME GLOBAL</span></h1><p className="hero-sub">A structured Forex strategy hub and member trading workspace crafted for disciplined technical analysis, position risk management, and transparent trade tracking.</p><div className="hero-actions"><button className="btn primary" onClick={()=>{requireMember('dashboard')}}>Open member account <ArrowUpRight size={17}/></button><button className="btn secondary" onClick={()=>go('strategies')}>Explore strategy library</button></div><p className="tiny muted">Dark Navy & Gold UI · Educational workspace · Demo data clearly labeled</p></div><ChartArt/></section><section className="page-wrap home-below"><div className="section-heading"><div><p className="eyebrow">01 / STRATEGY HUB</p><h2>Curated Strategy Library</h2><p className="muted">Study session breakouts, trend pullbacks, price action and risk discipline.</p></div><button className="text-link" onClick={()=>go('strategies')}>View strategies <ChevronRight size={16}/></button></div><div className="feature-grid"><div className="feature"><BookOpen/><h3>Structured learning</h3><p>Organize concepts and review setups with a repeatable process.</p></div><div className="feature"><ShieldCheck/><h3>Risk awareness</h3><p>Practice defining invalidation and exposure before considering a setup.</p></div><div className="feature"><ChartNoAxesCombined/><h3>Trade journal</h3><p>Capture observations, review decisions and learn from your process.</p></div></div></section></>
}
function ChartArt() {
  return <div className="chart-card"><div className="chart-label">XAU/USD & EUR/USD · ILLUSTRATIVE CHART</div><svg viewBox="0 0 620 340" role="img" aria-label="Illustrative candlestick chart, not live market data"><defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d8b744" stopOpacity=".24"/><stop offset="1" stopColor="#d8b744" stopOpacity="0"/></linearGradient></defs>{[50,130,210,290].map(y=><line key={y} x1="0" x2="620" y1={y} y2={y} stroke="#24334a" strokeWidth="1"/>)}{[125,250,375,500].map(x=><line key={x} y1="0" y2="340" x1={x} x2={x} stroke="#24334a" strokeWidth="1"/>)}<path d="M0 290 C60 260 75 260 120 220 S190 210 245 180 S310 150 365 130 S430 150 480 95 S550 115 620 40 L620 340 L0 340Z" fill="url(#fill)"/><path d="M0 290 C60 260 75 260 120 220 S190 210 245 180 S310 150 365 130 S430 150 480 95 S550 115 620 40" fill="none" stroke="#d8b744" strokeWidth="3"/>{[[120,190,30,25,'#32c99a'],[160,230,30,22,'#ef7189'],[205,150,30,28,'#32c99a'],[260,180,30,22,'#ef7189'],[305,130,30,28,'#32c99a'],[385,100,30,28,'#32c99a'],[435,145,30,24,'#ef7189'],[485,85,30,28,'#32c99a']].map(([x,y,w,h,c],i)=><g key={i}><line x1={x+w/2} x2={x+w/2} y1={y-20} y2={y+h+20} stroke={c}/><rect x={x} y={y} width={w} height={h} fill={c}/></g>)}</svg><div className="chart-foot"><span><i className="dot green"/> Illustrative candles</span><span><i className="dot gold"/> Trend study</span></div></div>
}
function PageTitle({eyebrow,title,subtitle}) { return <div className="page-title"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="muted">{subtitle}</p></div> }
function StrategyCard({strategy:s}) { return <article className="strategy-card"><div className="card-top"><span className="tag">{s.category}</span><span className="tiny muted">{s.timeframe}</span></div><h3>{s.name}</h3><p>{s.description}</p><div className="risk-note"><ShieldCheck size={16}/>{s.risk}</div><div className="card-bottom"><span className="tiny muted">{s.level}</span><span className="tiny gold">Education only</span></div></article> }
function MemberLayout({user,page,go,logout,children}) { return <div className="member-layout page-wrap"><aside className="sidebar"><div className="side-user"><div className="avatar"><UserRound/></div><div><b>{user?.user_metadata?.display_name || 'Member'}</b><small>{user?.email || 'Preview account'}</small></div></div>{navItems.map(([label,key,Icon])=><button className={page===key?'side-link active':'side-link'} key={key} onClick={()=>go(key)}><Icon size={17}/>{label}</button>)}<button className="side-link" onClick={logout}><LogOut size={17}/>Sign out</button></aside><div className="member-content">{children}</div></div> }
function Stat({label,value,icon:Icon}) { return <div className="stat"><span className="stat-icon"><Icon size={18}/></span><span className="muted tiny">{label}</span><b>{value}</b></div> }
function Empty({text}) { return <div className="empty"><CircleHelp size={22}/><p>{text}</p></div> }
