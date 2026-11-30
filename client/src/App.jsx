import { useEffect, useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import {
  Activity, AlertTriangle, ArrowUpRight, BrainCircuit, ChevronRight,
  CircleDot, Clock3, Command, FileSearch, Fingerprint, Globe2, LayoutDashboard,
  LockKeyhole, LogOut, Menu, Plus, Search, Shield, ShieldAlert, Sparkles,
  Target, Terminal, X, Zap, CheckCircle2, RefreshCw
} from 'lucide-react'
import api from './api'

const categories = ['Phishing', 'Identity Theft', 'Online Fraud', 'Cyberstalking', 'Data Breach', 'Malware', 'Other']
const initialForm = { title: '', category: 'Phishing', description: '', location: '', priority: 'Medium', incidentDate: '' }

function Brand({ small = false }) {
  return <div className={`brand ${small ? 'brand-small' : ''}`}>
    <div className="brand-mark"><Shield size={19} /></div>
    <div><div className="brand-name">CYBER<span>NEX</span></div><div className="brand-sub">INCIDENT INTELLIGENCE</div></div>
  </div>
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true)
    try {
      const { data } = await api.post(`/auth/${mode}`, form)
      if (mode === 'register') {
        setMode('login'); setError('Account created. Sign in with your credentials.'); setForm({ name: '', email: form.email, password: '' })
      } else onAuth(data)
    } catch (err) { setError(err.response?.data?.message || 'Could not connect to the server. Check that the backend is running.') }
    finally { setBusy(false) }
  }
  return <div className="auth-shell">
    <div className="auth-grid" />
    <header className="auth-top"><Brand /><span className="live"><i /> SYSTEM ONLINE</span></header>
    <main className="auth-content">
      <section className="auth-copy">
        <div className="eyebrow"><span className="eyebrow-line" /> NEXT-GEN CYBER DEFENCE</div>
        <h1>SEE THE<br /><span className="gradient-text">THREATS.</span><br />READ THE<br /><span className="pink-text">SIGNALS.</span></h1>
        <p className="auth-lead">A unified intelligence workspace for cyber incident reporting, investigation workflows and AI-assisted analysis.</p>
        <div className="auth-metrics"><div><b>01</b><span>REPORT</span></div><div><b>02</b><span>ANALYZE</span></div><div><b>03</b><span>RESPOND</span></div></div>
      </section>
      <section className="auth-card">
        <div className="card-kicker"><LockKeyhole size={14} /> SECURE ACCESS PORTAL</div>
        <h2>{mode === 'login' ? 'Welcome back.' : 'Create access.'}</h2>
        <p className="muted">{mode === 'login' ? 'Sign in to your intelligence workspace.' : 'Register an officer account to get started.'}</p>
        <form onSubmit={submit}>
          {mode === 'register' && <label>FULL NAME<input required placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>}
          <label>EMAIL ADDRESS<input type="email" required placeholder="officer@cybernex.local" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
          <label>PASSWORD<input type="password" required minLength="8" placeholder="Minimum 8 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label>
          {error && <div className={error.startsWith('Account created') ? 'notice' : 'form-error'}>{error}</div>}
          <button className="button button-primary full" disabled={busy}>{busy ? 'PLEASE WAIT…' : mode === 'login' ? 'ENTER WORKSPACE' : 'CREATE ACCOUNT'} <ArrowUpRight size={16}/></button>
        </form>
        <div className="auth-switch">{mode === 'login' ? 'New to CYBERNEX?' : 'Already registered?'} <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>{mode === 'login' ? 'Create account' : 'Sign in'}</button></div>
        <div className="auth-foot"><Shield size={13}/> ENCRYPTED SESSION · AUTHORIZED ACCESS ONLY</div>
      </section>
    </main>
    <footer className="auth-footer"><span>CYBERNEX / DIGITAL INCIDENT INTELLIGENCE</span><span>BUILT FOR A SAFER DIGITAL WORLD</span></footer>
  </div>
}

function Sidebar({ page, setPage, user, logout, mobileOpen, setMobileOpen }) {
  const nav = [{ id: 'overview', label: 'Overview', icon: LayoutDashboard }, { id: 'incidents', label: 'Incident cases', icon: ShieldAlert }, { id: 'intelligence', label: 'AI intelligence', icon: BrainCircuit }]
  return <>
    {mobileOpen && <div className="mobile-scrim" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <Brand />
      <div className="side-label">WORKSPACE</div>
      <nav>{nav.map(item => { const Icon = item.icon; return <button key={item.id} className={`nav-link ${page === item.id ? 'selected' : ''}`} onClick={() => { setPage(item.id); setMobileOpen(false) }}><Icon size={17}/>{item.label}{page === item.id && <span className="nav-indicator"/>}</button> })}</nav>
      <div className="side-status"><div className="side-status-icon"><Activity size={17}/></div><div><b>AI CORE ACTIVE</b><small>Analysis engine ready</small></div><i /></div>
      <div className="sidebar-bottom"><div className="user-chip"><div className="avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div><div className="user-meta"><b>{user?.name || 'Investigator'}</b><small>{user?.role || 'officer'}</small></div><button title="Sign out" onClick={logout}><LogOut size={16}/></button></div><div className="version">CYBERNEX v1.0.0 <span>●</span> SECURE</div></div>
    </aside>
  </>
}

function StatCard({ label, value, detail, icon: Icon, tone }) {
  return <div className="stat-card"><div className="stat-head"><span>{label}</span><div className={`stat-icon ${tone}`}><Icon size={18}/></div></div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div><div className={`stat-glow ${tone}`} /></div>
}

function IncidentModal({ onClose, onCreate }) {
  const [form, setForm] = useState(initialForm)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const submit = async e => { e.preventDefault(); setBusy(true); setError(''); try { await onCreate(form); onClose() } catch (err) { setError(err.response?.data?.message || 'Could not create incident') } finally { setBusy(false) } }
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}><form className="modal" onSubmit={submit}>
    <div className="modal-head"><div><div className="eyebrow">NEW RECORD / 001</div><h2>Register incident</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={19}/></button></div>
    <label>INCIDENT TITLE<input required maxLength="120" placeholder="e.g. Suspicious payment gateway activity" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}/></label>
    <div className="form-row"><label>THREAT CATEGORY<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{categories.map(x => <option key={x}>{x}</option>)}</select></label><label>PRIORITY<select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label></div>
    <label>INCIDENT DESCRIPTION<textarea required minLength="10" rows="4" placeholder="Describe the reported incident, observed indicators and known facts…" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}/></label>
    <div className="form-row"><label>LOCATION<input placeholder="City / region (optional)" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })}/></label><label>INCIDENT DATE<input type="date" value={form.incidentDate} onChange={e => setForm({ ...form, incidentDate: e.target.value })}/></label></div>
    {error && <div className="form-error">{error}</div>}<button className="button button-primary full" disabled={busy}>{busy ? 'SAVING…' : 'SAVE INCIDENT'} <ArrowUpRight size={16}/></button>
  </form></div>
}


function AnalysisModal({ item, onClose }) {
  const [analysis, setAnalysis] = useState('');
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;

    api.post(`/ai/analyze/${item._id}`)
      .then(({ data }) => {
        if (live) setAnalysis(data.analysis);
      })
      .catch(err => {
        if (live) {
          setError(
            err.response?.data?.message ||
            'AI analysis failed. Check your Gemini API key.'
          );
        }
      })
      .finally(() => {
        if (live) setBusy(false);
      });

    return () => {
      live = false;
    };
  }, [item._id]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal analysis-modal">
        <div className="modal-head">
          <div>
            <div className="eyebrow">
              <Sparkles size={13} /> AI-ASSISTED REVIEW
            </div>
            <h2>{item.title}</h2>
            <p className="muted">
              {item.caseId} · {item.category}
            </p>
          </div>

          <button className="icon-button" onClick={onClose}>
            <X size={19} />
          </button>
        </div>

        {busy ? (
          <div className="loading-state">
            <div className="loader" />
            <p>Analyzing incident signals…</p>
          </div>
        ) : error ? (
          <div className="form-error">{error}</div>
        ) : (
          <>
            <div className="analysis-copy">
              <ReactMarkdown>{analysis}</ReactMarkdown>
            </div>

            <p className="disclaimer">
              AI-generated preliminary assistance. Verify all findings
              against original evidence. This analysis does not
              establish guilt or determine legal outcomes.
            </p>
          </>
        )}
      </div>
    </div>
  );
}


function Overview({ cases, onNew, onAnalyze, loading, error }) {
  const open = cases.filter(c => !['Resolved', 'Closed'].includes(c.status)).length
  const resolved = cases.filter(c => c.status === 'Resolved').length
  const high = cases.filter(c => c.priority === 'High').length
  return <>
    <section className="hero-panel"><div className="hero-orb orb-one"/><div className="hero-orb orb-two"/><div className="hero-content"><div className="eyebrow"><span className="eyebrow-line"/> INTELLIGENCE OPERATIONS / LIVE</div><h1>THE DIGITAL WORLD<br/>LEAVES <span className="gradient-text">SIGNALS.</span></h1><p>Detect patterns. Understand incidents. Make informed decisions with AI-assisted cyber intelligence.</p><button className="button button-primary" onClick={onNew}>REGISTER INCIDENT <ArrowUpRight size={16}/></button></div><div className="hero-visual"><div className="radar"><div className="radar-ring r1"/><div className="radar-ring r2"/><div className="radar-ring r3"/><div className="radar-sweep"/><div className="radar-core"><Fingerprint size={38}/></div><i className="radar-dot dot-a"/><i className="radar-dot dot-b"/><i className="radar-dot dot-c"/></div><div className="radar-caption"><span className="pulse-dot"/> NETWORK MONITORING ACTIVE</div></div><div className="hero-index">CNX / 001</div></section>
    <div className="section-heading"><div><div className="eyebrow">SYSTEM OVERVIEW</div><h2>Incident intelligence</h2></div><div className="updated"><span className="pulse-dot"/> LIVE DATABASE</div></div>
    <section className="stats-grid"><StatCard label="TOTAL INCIDENTS" value={cases.length} detail="All registered records" icon={FileSearch} tone="blue"/><StatCard label="ACTIVE CASES" value={open} detail="Awaiting resolution" icon={Clock3} tone="pink"/><StatCard label="HIGH PRIORITY" value={high} detail="Requires attention" icon={AlertTriangle} tone="orange"/><StatCard label="RESOLVED" value={resolved} detail="Marked as resolved" icon={CheckCircle2} tone="green"/></section>
    <section className="panel"><div className="panel-heading"><div><div className="eyebrow">LATEST ACTIVITY</div><h3>Recent incidents</h3></div><button className="text-button" onClick={onNew}>+ NEW RECORD</button></div>{error && <div className="form-error">{error}</div>}{loading ? <div className="loading-inline"><RefreshCw size={16} className="spin"/> Loading incidents…</div> : <IncidentTable cases={cases.slice(0, 5)} onAnalyze={onAnalyze}/>}</section>
  </>
}


function IncidentTable({ cases, onAnalyze, onStatus = () => {}, onDelete = () => {}, onDetails = () => {}, onEdit = () => {} }) {
  if (!cases.length) return <div className="empty-state"><div className="empty-icon"><ShieldAlert size={24}/></div><h3>No incidents found</h3><p>Try changing your filters or register a new incident.</p></div>
  return <div className="table-wrap"><table><thead><tr><th>CASE REFERENCE</th><th>INCIDENT</th><th>CATEGORY</th><th>PRIORITY</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{cases.map(c => <tr key={c._id}>
    <td className="case-id">{c.caseId}</td><td><b>{c.title}</b><small>{c.location || 'Location not provided'}</small></td><td>{c.category}</td>
    <td><span className={`priority priority-${(c.priority || 'medium').toLowerCase()}`}><i/> {c.priority}</span></td>
    <td><select className="status-select" value={c.status} onChange={e => onStatus(c._id, e.target.value)}><option>Open</option><option>Under Investigation</option><option>Resolved</option><option>Closed</option></select></td>
    <td><div className="action-row"><button className="table-action" title="View details" onClick={() => onDetails(c)}><FileSearch size={16}/></button><button className="table-action" title="Edit incident" onClick={() => onEdit(c)}><Command size={16}/></button><button className="table-action" title="AI analysis" onClick={() => onAnalyze(c)}><BrainCircuit size={16}/></button><button className="table-action danger-action" title="Delete incident" onClick={() => onDelete(c._id)}><X size={16}/></button></div></td>
  </tr>)}</tbody></table></div>
}

function IncidentsPage({ cases, onNew, onAnalyze, onUpdate, onDelete, onDetails, onEdit, loading, error }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')
  const [priority, setPriority] = useState('All')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('newest')
  const filtered = useMemo(() => {
    const result = cases.filter(c => `${c.caseId} ${c.title} ${c.category} ${c.status} ${c.description || ''}`.toLowerCase().includes(query.toLowerCase()))
      .filter(c => status === 'All' || c.status === status)
      .filter(c => priority === 'All' || c.priority === priority)
      .filter(c => category === 'All' || c.category === category)
    return result.sort((a,b) => sort === 'oldest' ? new Date(a.createdAt)-new Date(b.createdAt) : sort === 'priority' ? ({High:0,Medium:1,Low:2}[a.priority] - {High:0,Medium:1,Low:2}[b.priority]) : new Date(b.createdAt)-new Date(a.createdAt))
  }, [cases, query, status, priority, category, sort])
  const exportCSV = () => {
    const cols = ['caseId','title','category','priority','status','location','description','createdAt']
    const csv = [cols.join(','), ...filtered.map(c => cols.map(k => `"${String(c[k] ?? '').replaceAll('"','""')}"`).join(','))].join('\n')
    const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}))
    const a = document.createElement('a'); a.href = url; a.download = 'cybernex-incidents.csv'; a.click(); URL.revokeObjectURL(url)
  }
  return <section className="panel incidents-panel">
    <div className="panel-heading"><div><div className="eyebrow">CASE MANAGEMENT</div><h2>Incident registry</h2><p className="muted">Track, review and manage reported cyber incidents.</p></div><div className="action-row"><button className="button button-outline" onClick={exportCSV}>EXPORT CSV</button><button className="button button-primary" onClick={onNew}><Plus size={16}/> NEW INCIDENT</button></div></div>
    <div className="toolbar"><div className="search-box"><Search size={16}/><input placeholder="Search case, title, category or description…" value={query} onChange={e => setQuery(e.target.value)}/></div><span className="record-count">{filtered.length} / {cases.length} RECORDS</span></div>
    <div className="filter-row"><label>STATUS<select value={status} onChange={e=>setStatus(e.target.value)}><option>All</option><option>Open</option><option>Under Investigation</option><option>Resolved</option><option>Closed</option></select></label><label>PRIORITY<select value={priority} onChange={e=>setPriority(e.target.value)}><option>All</option><option>High</option><option>Medium</option><option>Low</option></select></label><label>CATEGORY<select value={category} onChange={e=>setCategory(e.target.value)}><option>All</option>{categories.map(x=><option key={x}>{x}</option>)}</select></label><label>SORT BY<select value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="priority">Priority</option></select></label></div>
    {error && <div className="form-error">{error}</div>}
    {loading ? <div className="loading-inline">Loading incidents…</div> : <IncidentTable cases={filtered} onAnalyze={onAnalyze} onStatus={onUpdate} onDelete={onDelete} onDetails={onDetails} onEdit={onEdit}/>}
    {filtered.length > 0 && <div className="table-foot">Showing {filtered.length} of {cases.length} records</div>}
  </section>
}

function CaseDetailsModal({item,onClose}) {
  if (!item) return null
  const printReport = () => {
    const safe = value => String(value || 'Not provided').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
    const w = window.open('', '_blank')
    if (!w) return
    w.document.write(`<html><head><title>${safe(item.caseId)} Report</title><style>body{font:14px Arial;padding:40px;color:#172033}h1{color:#075985}hr{border:0;border-top:1px solid #ddd}small{color:#64748b}</style></head><body><h1>CYBERNEX Incident Report</h1><small>${safe(item.caseId)}</small><hr><h2>${safe(item.title)}</h2><p><b>Category:</b> ${safe(item.category)} &nbsp; <b>Priority:</b> ${safe(item.priority)} &nbsp; <b>Status:</b> ${safe(item.status)}</p><p><b>Location:</b> ${safe(item.location)}</p><p><b>Incident date:</b> ${safe(item.incidentDate?.slice?.(0,10))}</p><h3>Description</h3><p>${safe(item.description)}</p><hr><small>Generated by CYBERNEX. Verify all information against original records.</small><script>window.onload=()=>window.print()</script></body></html>`)
    w.document.close()
  }
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="modal"><div className="modal-head"><div><div className="eyebrow">INCIDENT RECORD</div><h2>{item.title}</h2><p className="muted">{item.caseId}</p></div><button className="icon-button" onClick={onClose}><X size={19}/></button></div><div className="details-grid"><p><b>Category</b><span>{item.category}</span></p><p><b>Priority</b><span>{item.priority}</span></p><p><b>Status</b><span>{item.status}</span></p><p><b>Location</b><span>{item.location || 'Not provided'}</span></p><p><b>Reported</b><span>{item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Not available'}</span></p><p><b>Incident date</b><span>{item.incidentDate ? new Date(item.incidentDate).toLocaleDateString() : 'Not provided'}</span></p></div><h3>Description</h3><p className="detail-description">{item.description}</p><button className="button button-primary" onClick={printReport}>PRINT / SAVE PDF</button></div></div>
}

function EditIncidentModal({item,onClose,onSave}) {
 const [form,setForm]=useState({title:item.title,category:item.category,description:item.description,location:item.location||'',priority:item.priority,incidentDate:item.incidentDate?.slice?.(0,10)||''})
 const [busy,setBusy]=useState(false),[error,setError]=useState('')
 const submit=async e=>{e.preventDefault();setBusy(true);setError('');try{await onSave(item._id,form);onClose()}catch(err){setError(err.response?.data?.message||'Could not update incident')}finally{setBusy(false)}}
 return <div className="modal-backdrop"><form className="modal" onSubmit={submit}><div className="modal-head"><div><div className="eyebrow">EDIT RECORD / {item.caseId}</div><h2>Update incident</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={19}/></button></div><label>INCIDENT TITLE<input required maxLength="120" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><div className="form-row"><label>CATEGORY<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.map(x=><option key={x}>{x}</option>)}</select></label><label>PRIORITY<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label></div><label>DESCRIPTION<textarea required minLength="10" rows="4" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><div className="form-row"><label>LOCATION<input value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></label><label>INCIDENT DATE<input type="date" value={form.incidentDate} onChange={e=>setForm({...form,incidentDate:e.target.value})}/></label></div>{error&&<div className="form-error">{error}</div>}<button className="button button-primary full" disabled={busy}>{busy?'UPDATING…':'SAVE CHANGES'}</button></form></div>
}

function IntelligencePage({ cases, onAnalyze }) {
  return <><section className="hero-panel compact-hero"><div className="hero-content"><div className="eyebrow"><span className="eyebrow-line"/> ARTIFICIAL INTELLIGENCE</div><h1>INTELLIGENCE<br/><span className="pink-text">AMPLIFIED.</span></h1><p>Use Gemini-powered analysis to summarize incident reports, identify potential indicators and suggest evidence-preservation steps.</p></div><div className="ai-hero-icon"><BrainCircuit size={76}/><span className="ai-orbit"/></div></section><section className="panel"><div className="panel-heading"><div><div className="eyebrow">AVAILABLE ANALYSES</div><h3>Select an incident to analyze</h3></div><span className="ai-status"><i/> AI ENGINE READY</span></div>{cases.length ? <div className="ai-case-list">{cases.map(c => <div className="ai-case" key={c._id}><div className="ai-case-icon"><FileSearch size={18}/></div><div className="ai-case-info"><b>{c.title}</b><small>{c.caseId} · {c.category}</small></div><button className="button button-outline" onClick={() => onAnalyze(c)}>ANALYZE <ChevronRight size={15}/></button></div>)}</div> : <div className="empty-state"><p>Register an incident before starting AI analysis.</p></div>}</section><div className="notice-box"><Shield size={18}/><p><b>Responsible AI notice</b><br/>AI output is preliminary decision-support only. It may be incomplete or incorrect. Investigators must verify all information against source records. Never treat model output as proof or a determination of guilt.</p></div></>
}

export default function App() {
  const [session, setSession] = useState(() => {
    const token = localStorage.getItem('cybernex_token')
    let user = null

    try {
      const storedUser = localStorage.getItem('cybernex_user')
      user = storedUser ? JSON.parse(storedUser) : null
    } catch {
      // A stale or corrupted browser value should not prevent the app from loading.
      localStorage.removeItem('cybernex_user')
    }

    return { token, user }
  })
  const [page, setPage] = useState('overview')
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(false)
  const [selected, setSelected] = useState(null)
  const [detailItem, setDetailItem] = useState(null)
  const [editItem, setEditItem] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  const auth = data => { localStorage.setItem('cybernex_token', data.token); localStorage.setItem('cybernex_user', JSON.stringify(data.user)); setSession({ token: data.token, user: data.user }) }
  const logout = () => { localStorage.removeItem('cybernex_token'); localStorage.removeItem('cybernex_user'); setSession({ token: null, user: null }); setCases([]) }
  const loadCases = async () => { setLoading(true); setError(''); try { const { data } = await api.get('/cases'); setCases(data) } catch (e) { setError(e.response?.data?.message || 'Could not load incidents') } finally { setLoading(false) } }
  useEffect(() => { if (session.token) loadCases() }, [session.token])
  const createCase = async form => { await api.post('/cases', form); await loadCases() }
  const updateStatus = async (id, status) => { await api.patch(`/cases/${id}/status`, { status }); await loadCases() }
  const deleteCase = async id => { if (window.confirm('Delete this incident record? This cannot be undone.')) { await api.delete(`/cases/${id}`); await loadCases() } }
  const editCase = async (id, form) => { await api.put(`/cases/${id}`, form); await loadCases() }

  if (!session.token) return <AuthScreen onAuth={auth}/>
  const pageTitle = page === 'overview' ? 'Overview' : page === 'incidents' ? 'Incident cases' : 'AI intelligence'
  return <div className="app-shell"><Sidebar page={page} setPage={setPage} user={session.user} logout={logout} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}/>
    <main className="main-area"><header className="topbar"><button className="mobile-menu" onClick={() => setMobileOpen(true)}><Menu size={20}/></button><div><div className="breadcrumb">CYBERNEX <span>/</span> WORKSPACE <span>/</span> {pageTitle.toUpperCase()}</div><h2>{pageTitle}</h2></div><div className="topbar-right"><div className="top-live"><i/> SYSTEM OPERATIONAL</div><div className="top-avatar">{session.user?.name?.[0]?.toUpperCase() || 'U'}</div></div></header>
      <div className="page-content">{page === 'overview' ? <Overview cases={cases} onNew={() => setModal(true)} onAnalyze={setSelected} loading={loading} error={error}/> : page === 'incidents' ? <IncidentsPage cases={cases} onNew={() => setModal(true)} onAnalyze={setSelected} loading={loading} error={error} onUpdate={updateStatus} onDelete={deleteCase} onDetails={setDetailItem} onEdit={setEditItem}/> : <IntelligencePage cases={cases} onAnalyze={setSelected}/>}</div>
      <footer className="main-footer"><span>© 2026 CYBERNEX INTELLIGENCE SYSTEM</span><span>SECURE BY DESIGN <Shield size={12}/></span></footer>
    </main>
    {modal && <IncidentModal onClose={() => setModal(false)} onCreate={createCase}/>}
    {selected && <AnalysisModal item={selected} onClose={() => setSelected(null)}/>}
    {detailItem && <CaseDetailsModal item={detailItem} onClose={()=>setDetailItem(null)}/>}
    {editItem && <EditIncidentModal item={editItem} onClose={()=>setEditItem(null)} onSave={editCase}/>}
  </div>
}
