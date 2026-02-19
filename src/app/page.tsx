'use client';
import { AppProvider, useApp } from '@/lib/store';
import { templates, categories, llmProviders, marketplaceAgents, seedImprovements, seedLiveFeed, seedGitCommits, type Agent, type AgentCategory, type AgentTemplate } from '@/data/agents';
import { Headset, HeartPulse, CalendarCheck, CircleDollarSign, ShieldCheck, FolderKanban, Wifi, CreditCard, Brain, Bell, Bot, Code, Shield, LayoutDashboard, Zap, ArrowLeft, Search, Plus, X, Check, CheckCircle, Clock, AlertTriangle, MessageSquare, Trash2, Download, Star, Eye, Cpu, Database, ShoppingBag, Sparkles, Lock, Globe, FileText, Heart, Package, ToggleRight, ChevronDown, ChevronUp, Pencil, ArrowRight, GitBranch, GitCommit, GitPullRequest, Rocket, Activity, Users, TrendingUp, Play, Pause, CircleDot } from 'lucide-react';
import { useState, useCallback } from 'react';

const IC: Record<string, React.ElementType> = { Headset, HeartPulse, CalendarCheck, CircleDollarSign, ShieldCheck, FolderKanban, Wifi, CreditCard, Brain, Bell, Bot, Code, Shield, MessageSquare, FileText, Heart, Search, Globe, Package };
const cn = (...c: (string | boolean | undefined | null)[]) => c.filter(Boolean).join(' ');

/* ═══ Shared ═══ */
function Toggle({ checked, onChange, sm }: { checked: boolean; onChange: () => void; sm?: boolean }) {
  return (<button onClick={e => { e.stopPropagation(); onChange(); }} className={cn('relative rounded-full transition-colors flex-shrink-0 cursor-pointer', sm ? 'w-8 h-[18px]' : 'w-10 h-[22px]', checked ? 'bg-brand-500' : 'bg-slate-300')}><div className={cn('absolute top-[2px] left-[2px] rounded-full bg-white shadow-sm transition-transform', sm ? 'w-[14px] h-[14px]' : 'w-[18px] h-[18px]', checked && (sm ? 'translate-x-[14px]' : 'translate-x-[18px]'))} /></button>);
}
function Badge({ children, cls }: { children: React.ReactNode; cls: string }) {
  return <span className={cn('inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border whitespace-nowrap', cls)}>{children}</span>;
}
function Stat({ label, value, cls, sub }: { label: string; value: string | number; cls?: string; sub?: string }) {
  return (<div className="bg-white rounded-xl border border-slate-200 p-3.5"><div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</div><div className={cn('text-lg font-bold font-mono', cls || 'text-slate-800')}>{value}</div>{sub && <div className="text-[9px] text-slate-400 mt-0.5">{sub}</div>}</div>);
}
function AIcon({ agent, size = 'md' }: { agent: { icon: string; color: string; bg: string }; size?: 'sm' | 'md' | 'lg' }) {
  const I = IC[agent.icon] || Bot;
  const s = { sm: 'w-6 h-6', md: 'w-8 h-8', lg: 'w-11 h-11' }[size];
  const is2 = { sm: 'w-3 h-3', md: 'w-4 h-4', lg: 'w-5 h-5' }[size];
  return <div className={cn(s, 'rounded-lg flex items-center justify-center flex-shrink-0')} style={{ backgroundColor: agent.bg }}><I className={is2} style={{ color: agent.color }} /></div>;
}
function Sec({ title, extra, children }: { title: string; extra?: React.ReactNode; children: React.ReactNode }) {
  return <div className="bg-white rounded-xl border border-slate-200 p-4"><div className="flex items-center justify-between mb-2.5"><div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{title}</div>{extra}</div>{children}</div>;
}
const resCls: Record<string, string> = { success: 'bg-emerald-50 text-emerald-700 border-emerald-200', pending: 'bg-amber-50 text-amber-600 border-amber-200', failed: 'bg-red-50 text-red-600 border-red-200', info: 'bg-blue-50 text-blue-600 border-blue-200' };
const stCls: Record<string, string> = { proposed: 'bg-blue-50 text-blue-600 border-blue-200', approved: 'bg-violet-50 text-violet-600 border-violet-200', applied: 'bg-emerald-50 text-emerald-700 border-emerald-200', testing: 'bg-amber-50 text-amber-600 border-amber-200', rejected: 'bg-red-50 text-red-500 border-red-200' };
const tyE: Record<string, string> = { prompt_optimization: '🎯', capability_addition: '⚡', workflow_change: '🔄', new_agent_hire: '🤝', patient_insight: '💡', process_discovery: '🔍' };
const pubCls: Record<string, string> = { draft: 'bg-slate-100 text-slate-500 border-slate-200', published: 'bg-blue-50 text-blue-600 border-blue-200', deployed: 'bg-emerald-50 text-emerald-700 border-emerald-200', deprecated: 'bg-red-50 text-red-500 border-red-200' };
const gitCls: Record<string, { cls: string; icon: React.ElementType }> = { pushed: { cls: 'text-blue-500', icon: GitCommit }, 'pr-open': { cls: 'text-amber-500', icon: GitPullRequest }, merged: { cls: 'text-violet-500', icon: GitBranch }, deployed: { cls: 'text-emerald-500', icon: Rocket } };

function DeleteConfirm() {
  const { state, dispatch } = useApp();
  const agent = state.confirmDelete ? state.agents.find(a => a.id === state.confirmDelete) : null;
  if (!agent) return null;
  return (<div className="fixed inset-0 z-[200] bg-black/50 flex items-center justify-center p-4" onClick={() => dispatch({ type: 'CONFIRM_DELETE', id: null })}><div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}><div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center"><Trash2 className="w-5 h-5 text-red-600" /></div><div><h3 className="text-[14px] font-bold text-slate-900">Delete {agent.name}?</h3><p className="text-[11px] text-slate-500">This cannot be undone.</p></div></div><div className="flex gap-2 justify-end"><button onClick={() => dispatch({ type: 'CONFIRM_DELETE', id: null })} className="px-4 py-1.5 text-[11px] text-slate-500 border border-slate-200 rounded-lg">Cancel</button><button onClick={() => dispatch({ type: 'DELETE_AGENT', id: agent.id })} className="px-4 py-1.5 text-[11px] font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700">Delete</button></div></div></div>);
}

/* ═══ Sidebar — simplified nav ═══ */
function Sidebar() {
  const { state, dispatch } = useApp();
  const active = state.agents.filter(a => a.enabled).length;
  const pending = seedLiveFeed.filter(e => e.type === 'approval_needed').length;
  const navItems = [
    { id: 'dashboard', l: 'Command Center', i: LayoutDashboard, badge: '' },
    { id: 'agents', l: 'Agents', i: Users, badge: `${state.agents.length}` },
    { id: 'live', l: 'Live Activity', i: Activity, badge: '' },
    { id: 'github', l: 'Engineer / GitHub', i: GitBranch, badge: '' },
    { id: 'results', l: 'Results & KPIs', i: TrendingUp, badge: '' },
    { id: 'approvals', l: 'Needs Approval', i: AlertTriangle, badge: pending ? `${pending}` : '' },
    { id: 'marketplace', l: 'Marketplace', i: ShoppingBag, badge: '' },
  ];
  return (
    <aside className="w-[220px] bg-white border-r border-slate-200 flex flex-col fixed inset-y-0 left-0 z-50">
      <div className="px-4 h-[52px] flex items-center border-b border-slate-200 gap-2">
        <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center"><Zap className="w-3.5 h-3.5 text-white" /></div>
        <span className="text-[14px] font-extrabold text-slate-900 tracking-tight">PracticeAI</span>
      </div>
      <nav className="flex-1 overflow-y-auto px-2 pt-3">
        {navItems.map(n => (<button key={n.id} onClick={() => dispatch({ type: 'SET_PAGE', page: n.id })} className={cn('w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] mb-0.5 transition-colors', state.page === n.id && !state.selectedAgent ? 'bg-brand-50 text-brand-700 font-semibold' : 'text-slate-500 hover:bg-slate-50')}><n.i className="w-4 h-4" /><span className="flex-1 text-left">{n.l}</span>{n.badge && <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded-full', n.id === 'approvals' ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500')}>{n.badge}</span>}</button>))}
        <div className="mt-4 mb-1 px-3 text-[8px] font-bold text-slate-300 uppercase tracking-widest">Quick Access</div>
        {state.agents.slice(0, 6).map(a => (<button key={a.id} onClick={() => dispatch({ type: 'SELECT_AGENT', id: a.id })} className={cn('w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] mb-px', state.selectedAgent === a.id ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-400 hover:bg-slate-50')}><AIcon agent={a} size="sm" /><span className="flex-1 text-left truncate">{a.short}</span>{a.enabled && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}</button>))}
      </nav>
      <div className="px-3 py-3 border-t border-slate-200"><div className="flex items-center gap-2 text-[10px] text-slate-400"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /><span><span className="font-bold text-slate-600">{active}</span> agents running autonomously</span></div></div>
    </aside>
  );
}

/* ═══ Create Modal ═══ */
function CreateModal() {
  const { state, dispatch } = useApp();
  const [step, setStep] = useState<'tpl' | 'form'>('tpl');
  const [tpl, setTpl] = useState<AgentTemplate | null>(null);
  const [form, setForm] = useState({ name: '', short: '', role: '', description: '', systemPrompt: '', icon: 'Bot', color: '#64748b', bg: '#f8fafc', category: 'custom' as AgentCategory, provider: 'ollama', model: 'llama3.3:70b' });
  const reset = useCallback(() => { setStep('tpl'); setTpl(null); setForm({ name: '', short: '', role: '', description: '', systemPrompt: '', icon: 'Bot', color: '#64748b', bg: '#f8fafc', category: 'custom', provider: 'ollama', model: 'llama3.3:70b' }); }, []);
  const close = () => { dispatch({ type: 'HIDE_CREATE' }); reset(); };
  const pick = (t: AgentTemplate) => { setTpl(t); setForm(f => ({ ...f, name: t.name, short: t.name.replace(' Agent', ''), role: t.role, description: t.description, systemPrompt: t.systemPrompt, icon: t.icon, color: t.color, bg: t.bg, category: t.category })); setStep('form'); };
  const create = () => {
    const id = `agent-${Date.now().toString(36)}`;
    const a: Agent = { id, name: form.name, short: form.short || form.name, role: form.role, icon: form.icon, color: form.color, bg: form.bg, category: form.category, enabled: false, status: 'idle', description: form.description, systemPrompt: form.systemPrompt, llm: { provider: form.provider, model: form.model, temperature: 0.3, maxTokens: 4096, useForConversation: true, useForReasoning: true, useForCode: false }, autonomy: [{ id: 'send-sms', label: 'Send SMS', description: '', enabled: true, requiresApproval: false, riskLevel: 'low' }, { id: 'send-link', label: 'Send payment links', description: '', enabled: true, requiresApproval: false, riskLevel: 'medium' }], strictly: { autoSendLinks: true, autoRecurringPayments: false, smartTiming: true, combinedDelivery: true, autoPaymentPlans: false, maxAutoAmount: 500, requireApprovalAbove: 2000 }, capabilities: tpl ? tpl.capabilities.map((c, i) => ({ id: `cap-${i}`, label: c, enabled: true })) : [], metrics: [], logs: [{ id: `${Date.now()}`, action: 'Agent created', detail: `From ${tpl?.name || 'scratch'}`, time: 'now', result: 'success' }], memory: { shortTerm: [], longTerm: [], shared: [] }, improvements: [], hiredAgents: [], publishStatus: 'draft', repo: `practiceai/agents/${id}`, version: '0.1.0', whyExists: form.description || 'Custom agent', createdAt: new Date().toISOString(), createdBy: 'user', config: {} };
    dispatch({ type: 'CREATE_AGENT', agent: a }); reset();
  };
  if (!state.showCreate) return null;
  return (<div className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-4" onClick={close}><div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}><div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10"><h2 className="text-lg font-extrabold text-slate-900">{step === 'tpl' ? 'Choose Template' : `Configure: ${form.name}`}</h2><button onClick={close} className="p-1.5 rounded-lg hover:bg-slate-100"><X className="w-4 h-4" /></button></div>
    {step === 'tpl' ? (<div className="p-6 grid grid-cols-3 gap-2">{templates.map(t => (<button key={t.id} onClick={() => pick(t)} className="text-left border border-slate-200 rounded-xl p-3 hover:shadow-md transition-all"><AIcon agent={t} /><div className="text-[12px] font-bold text-slate-900 mt-1.5">{t.name}</div><div className="text-[10px] text-slate-400">{t.role}</div></button>))}</div>) : (
    <div className="p-6 space-y-3"><button onClick={() => setStep('tpl')} className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-600"><ArrowLeft className="w-3 h-3" />Back</button><div className="grid grid-cols-2 gap-3"><div><label className="text-[9px] font-bold text-slate-400 uppercase">Name</label><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full px-3 py-1.5 text-[12px] rounded-lg border border-slate-200 mt-1 focus:outline-none focus:ring-2 focus:ring-brand-200" /></div><div><label className="text-[9px] font-bold text-slate-400 uppercase">Short</label><input value={form.short} onChange={e => setForm(f => ({ ...f, short: e.target.value }))} className="w-full px-3 py-1.5 text-[12px] rounded-lg border border-slate-200 mt-1 focus:outline-none focus:ring-2 focus:ring-brand-200" /></div></div><div><label className="text-[9px] font-bold text-slate-400 uppercase">Role</label><input value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className="w-full px-3 py-1.5 text-[12px] rounded-lg border border-slate-200 mt-1 focus:outline-none focus:ring-2 focus:ring-brand-200" /></div><div><label className="text-[9px] font-bold text-slate-400 uppercase">System Prompt</label><textarea value={form.systemPrompt} onChange={e => setForm(f => ({ ...f, systemPrompt: e.target.value }))} rows={3} className="w-full px-3 py-1.5 text-[11px] font-mono rounded-lg border border-slate-200 bg-slate-50 mt-1 focus:outline-none focus:ring-2 focus:ring-brand-200" /></div><div className="grid grid-cols-2 gap-3"><div><label className="text-[9px] font-bold text-slate-400 uppercase">LLM Provider</label><select value={form.provider} onChange={e => setForm(f => ({ ...f, provider: e.target.value }))} className="w-full px-3 py-1.5 text-[12px] rounded-lg border border-slate-200 mt-1">{llmProviders.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div><div><label className="text-[9px] font-bold text-slate-400 uppercase">Model</label><select value={form.model} onChange={e => setForm(f => ({ ...f, model: e.target.value }))} className="w-full px-3 py-1.5 text-[12px] rounded-lg border border-slate-200 mt-1">{(llmProviders.find(p => p.id === form.provider)?.models || []).map(m => <option key={m} value={m}>{m}</option>)}</select></div></div><div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-[10px] text-amber-700"><AlertTriangle className="w-3.5 h-3.5 inline mr-1" />New agents are created as <span className="font-bold">Draft</span>. The Engineer Agent will set up the repository. You deploy when ready.</div><div className="flex justify-end gap-2 pt-2"><button onClick={close} className="px-4 py-1.5 text-[11px] text-slate-500 border border-slate-200 rounded-lg">Cancel</button><button onClick={create} disabled={!form.name || !form.role} className="px-4 py-1.5 text-[11px] font-semibold text-white bg-brand-500 rounded-lg disabled:opacity-40"><Plus className="w-3 h-3 inline mr-1" />Create Draft</button></div></div>)}
  </div></div>);
}

/* ═══ COMMAND CENTER (Dashboard) ═══ */
function Dashboard() {
  const { state, dispatch } = useApp();
  const agents = state.agents; const active = agents.filter(x => x.enabled).length;
  const deployed = agents.filter(a => a.publishStatus === 'deployed').length;
  const approvals = seedLiveFeed.filter(e => e.type === 'approval_needed');
  return (<div>
    <div className="flex items-end justify-between mb-5"><div><h1 className="text-xl font-extrabold text-slate-900">Command Center</h1><p className="text-xs text-slate-400">Your agents run autonomously 24/7. You observe and approve when needed.</p></div><button onClick={() => dispatch({ type: 'SHOW_CREATE' })} className="flex items-center gap-1.5 text-[11px] font-semibold text-white bg-brand-500 rounded-lg px-3 py-1.5 hover:bg-brand-600"><Plus className="w-3.5 h-3.5" />New Agent</button></div>

    {/* KPI strip */}
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 mb-5">
      <Stat label="Deployed" value={deployed} cls="text-emerald-600" sub={`of ${agents.length} total`} />
      <Stat label="Active Now" value={active} cls="text-brand-600" />
      <Stat label="Collected" value="$14,280" cls="text-amber-600" sub="today via Strictly" />
      <Stat label="MRR" value="$4,410" cls="text-violet-600" sub="membership plans" />
      <Stat label="PRs Deployed" value={seedGitCommits.filter(g => g.status === 'deployed').length} cls="text-cyan-600" sub="by Engineer 24/7" />
      <Stat label="Improvements" value={seedImprovements.filter(i => i.status === 'applied').length} cls="text-rose-600" sub="self-optimized" />
    </div>

    {/* Approvals needed */}
    {approvals.length > 0 && <div className="mb-5"><div className="text-[9px] font-bold text-red-500 uppercase tracking-wider mb-2 flex items-center gap-1"><AlertTriangle className="w-3 h-3" />Needs Your Approval ({approvals.length})</div>{approvals.map(e => { const ag = state.agents.find(a => a.id === e.agentId); return (<div key={e.id} className="bg-white rounded-xl border-2 border-amber-200 p-3.5 mb-2 flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />{ag && <AIcon agent={ag} size="sm" />}<div className="flex-1 min-w-0"><div className="text-[12px] font-bold text-slate-900">{e.title}</div><div className="text-[10px] text-slate-500">{e.detail}</div></div><div className="flex gap-1.5"><button className="text-[10px] font-semibold text-white bg-emerald-500 px-3 py-1 rounded-lg hover:bg-emerald-600"><Check className="w-3 h-3 inline mr-0.5" />Approve</button><button className="text-[10px] text-slate-500 px-3 py-1 rounded-lg border border-slate-200">Dismiss</button></div></div>);})}</div>}

    {/* Live feed — latest 8 */}
    <div className="mb-5"><div className="flex items-center justify-between mb-2"><div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1"><Activity className="w-3 h-3" />Live Activity</div><button onClick={() => dispatch({ type: 'SET_PAGE', page: 'live' })} className="text-[10px] text-brand-600 font-semibold">View all →</button></div>
      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-50">{seedLiveFeed.filter(e => e.type !== 'approval_needed').slice(0, 8).map(e => { const ag = state.agents.find(a => a.id === e.agentId); const to = e.toAgentId ? state.agents.find(a => a.id === e.toAgentId) : null; return (<div key={e.id} className="flex items-center gap-2.5 px-4 py-2.5"><span className="text-[9px] text-slate-400 font-mono w-14 flex-shrink-0">{e.time}</span>{ag && <AIcon agent={ag} size="sm" />}{to && <><ArrowRight className="w-3 h-3 text-slate-300" /><AIcon agent={to} size="sm" /></>}<div className="flex-1 min-w-0"><span className="text-[11px] font-semibold text-slate-800">{e.title}</span><div className="text-[10px] text-slate-500 truncate">{e.detail}</div></div><Badge cls={resCls[e.result]}>{e.result}</Badge></div>);})}</div>
    </div>

    {/* Engineer latest */}
    <div><div className="flex items-center justify-between mb-2"><div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1"><GitBranch className="w-3 h-3" />Engineer Agent — GitHub (24/7)</div><button onClick={() => dispatch({ type: 'SET_PAGE', page: 'github' })} className="text-[10px] text-brand-600 font-semibold">View all →</button></div>
      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-50">{seedGitCommits.slice(0, 4).map(g => { const GI = gitCls[g.status]?.icon || GitCommit; return (<div key={g.id} className="flex items-center gap-2.5 px-4 py-2.5"><span className={cn('flex-shrink-0', gitCls[g.status]?.cls)}><GI className="w-4 h-4" /></span><div className="flex-1 min-w-0"><div className="text-[11px] font-semibold text-slate-800 font-mono truncate">{g.message}</div><div className="text-[10px] text-slate-400"><span className="font-mono">{g.sha}</span> · {g.branch} · +{g.additions}/−{g.deletions}</div></div><Badge cls={g.status === 'deployed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : g.status === 'merged' ? 'bg-violet-50 text-violet-600 border-violet-200' : g.status === 'pr-open' ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-blue-50 text-blue-600 border-blue-200'}>{g.status}</Badge><span className="text-[9px] text-slate-400 font-mono flex-shrink-0">{g.time}</span></div>);})}</div>
    </div>
  </div>);
}

/* ═══ AGENTS TAB — unified, searchable, highlights why ═══ */
function AgentsPage() {
  const { state, dispatch } = useApp();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<AgentCategory | 'all'>('all');
  let list = state.agents;
  if (search) { const q = search.toLowerCase(); list = list.filter(a => a.name.toLowerCase().includes(q) || a.role.toLowerCase().includes(q) || a.whyExists.toLowerCase().includes(q) || a.category.includes(q)); }
  if (catFilter !== 'all') list = list.filter(a => a.category === catFilter);
  return (<div>
    <div className="flex items-end justify-between mb-4"><div><h1 className="text-xl font-extrabold text-slate-900">Agents</h1><p className="text-xs text-slate-400">{state.agents.length} agents — each runs independently and improves itself via the Engineer.</p></div><button onClick={() => dispatch({ type: 'SHOW_CREATE' })} className="flex items-center gap-1.5 text-[11px] font-semibold text-white bg-brand-500 rounded-lg px-3 py-1.5 hover:bg-brand-600"><Plus className="w-3.5 h-3.5" />New Agent</button></div>
    {/* Search + Category filter */}
    <div className="flex gap-2 mb-4 items-center flex-wrap"><div className="relative flex-1 min-w-[200px]"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" /><input type="text" placeholder="Search by name, role, category, or purpose..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-8 pr-3 py-2 text-[12px] rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-200" /></div>
      <div className="flex gap-1">{[{ v: 'all' as const, l: 'All' }, ...Object.entries(categories).map(([k, v]) => ({ v: k as AgentCategory, l: v.label, c: v.color }))].map(f => (<button key={f.v} onClick={() => setCatFilter(f.v)} className={cn('text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-colors', catFilter === f.v ? (f.v === 'all' ? 'bg-brand-100 text-brand-700' : 'text-white') : 'text-slate-400 hover:bg-slate-50 bg-white border border-slate-200')} style={catFilter === f.v && f.v !== 'all' ? { backgroundColor: (f as { c?: string }).c } : {}}>{f.l}</button>))}</div>
    </div>
    {/* Agent cards */}
    <div className="space-y-2">{list.map(a => (<div key={a.id} onClick={() => dispatch({ type: 'SELECT_AGENT', id: a.id })} className={cn('bg-white rounded-xl border border-slate-200 p-4 cursor-pointer hover:shadow-md hover:border-slate-300 transition-all', !a.enabled && 'opacity-50')}>
      <div className="flex items-start gap-3">
        <AIcon agent={a} size="lg" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-0.5"><h3 className="text-[14px] font-extrabold text-slate-900">{a.name}</h3><Badge cls={pubCls[a.publishStatus]}>{a.publishStatus === 'deployed' ? <><Rocket className="w-2.5 h-2.5" />{a.publishStatus}</> : a.publishStatus}</Badge><Badge cls="bg-slate-50 text-slate-500 border-slate-200">{categories[a.category]?.label}</Badge><Badge cls="bg-violet-50 text-violet-500 border-violet-200"><Cpu className="w-2.5 h-2.5" />{a.llm.model.split('/').pop()?.split(':')[0]}</Badge>{a.version && <span className="text-[9px] font-mono text-slate-400">v{a.version}</span>}</div>
          <p className="text-[10px] text-slate-400 font-mono mb-1">{a.role}</p>
          <div className="bg-brand-50 border border-brand-100 rounded-lg px-2.5 py-1.5 mb-2"><span className="text-[9px] font-bold text-brand-600 uppercase">Why this agent: </span><span className="text-[10px] text-brand-700">{a.whyExists}</span></div>
          <div className="flex items-center gap-3 flex-wrap">{a.metrics.slice(0, 4).map((m, i) => (<div key={i} className="text-[10px]"><span className="text-slate-400">{m.label}: </span><span className="font-bold font-mono" style={{ color: a.color }}>{m.value}</span></div>))}{a.repo && <div className="text-[9px] text-slate-400 font-mono flex items-center gap-1"><GitBranch className="w-3 h-3" />{a.repo}</div>}</div>
        </div>
        <div className="flex flex-col items-end gap-1.5 flex-shrink-0"><Toggle checked={a.enabled} onChange={() => dispatch({ type: 'TOGGLE_AGENT', id: a.id })} sm />{a.enabled ? <span className="text-[9px] text-emerald-600 font-semibold flex items-center gap-1"><Play className="w-3 h-3" />Running</span> : <span className="text-[9px] text-slate-400 flex items-center gap-1"><Pause className="w-3 h-3" />Paused</span>}</div>
      </div>
    </div>))}</div>
    {list.length === 0 && <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center"><Users className="w-8 h-8 text-slate-300 mx-auto mb-2" /><p className="text-[12px] text-slate-500">No agents match your search.</p></div>}
  </div>);
}

/* ═══ LIVE ACTIVITY — full feed ═══ */
function LivePage() {
  const { state } = useApp();
  const tCls: Record<string, string> = { action: 'border-l-emerald-400', transfer: 'border-l-violet-400', insight: 'border-l-amber-400', payment: 'border-l-green-500', alert: 'border-l-red-400', deploy: 'border-l-cyan-400', approval_needed: 'border-l-amber-500' };
  return (<div>
    <h1 className="text-xl font-extrabold text-slate-900 mb-1">Live Activity Feed</h1>
    <p className="text-xs text-slate-400 mb-5">Real-time log of everything your agents are doing. Sit back and observe.</p>
    <div className="space-y-1">{seedLiveFeed.map(e => { const ag = state.agents.find(a => a.id === e.agentId); const to = e.toAgentId ? state.agents.find(a => a.id === e.toAgentId) : null; return (<div key={e.id} className={cn('bg-white rounded-lg border border-slate-200 border-l-4 px-4 py-3 flex items-center gap-3', tCls[e.type] || 'border-l-slate-300')}>
      <span className="text-[9px] text-slate-400 font-mono w-16 flex-shrink-0">{e.time}</span>
      {ag && <AIcon agent={ag} size="sm" />}
      {to && <><ArrowRight className="w-3 h-3 text-slate-300" /><AIcon agent={to} size="sm" /></>}
      <div className="flex-1 min-w-0"><div className="text-[12px] font-semibold text-slate-800">{e.title}</div><div className="text-[10px] text-slate-500">{e.detail}</div></div>
      <Badge cls={resCls[e.result]}>{e.result === 'success' ? <CheckCircle className="w-2.5 h-2.5" /> : e.result === 'pending' ? <Clock className="w-2.5 h-2.5" /> : e.result === 'failed' ? <AlertTriangle className="w-2.5 h-2.5" /> : <CircleDot className="w-2.5 h-2.5" />}{e.result}</Badge>
      <Badge cls={e.type === 'payment' ? 'bg-green-50 text-green-700 border-green-200' : e.type === 'transfer' ? 'bg-violet-50 text-violet-600 border-violet-200' : e.type === 'deploy' ? 'bg-cyan-50 text-cyan-700 border-cyan-200' : e.type === 'alert' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-slate-50 text-slate-500 border-slate-200'}>{e.type}</Badge>
    </div>);})}</div>
  </div>);
}

/* ═══ GITHUB / ENGINEER ═══ */
function GitHubPage() {
  const { state } = useApp();
  const engineer = state.agents.find(a => a.id === 'engineer');
  const deployed = seedGitCommits.filter(g => g.status === 'deployed').length;
  const open = seedGitCommits.filter(g => g.status === 'pr-open').length;
  return (<div>
    <div className="flex items-center gap-3 mb-5"><div><h1 className="text-xl font-extrabold text-slate-900">Engineer Agent — GitHub</h1><p className="text-xs text-slate-400">Autonomous 24/7. Reads practice data, writes code, opens PRs, deploys improvements. No human coding needed.</p></div>{engineer && <Badge cls="bg-emerald-50 text-emerald-700 border-emerald-200"><Play className="w-3 h-3" />Running 24/7</Badge>}</div>
    <div className="grid grid-cols-4 gap-2.5 mb-5"><Stat label="Total PRs" value={seedGitCommits.length} cls="text-blue-600" /><Stat label="Deployed" value={deployed} cls="text-emerald-600" sub="live in production" /><Stat label="Open PRs" value={open} cls="text-amber-600" sub="awaiting merge" /><Stat label="Lines Changed" value={`+${seedGitCommits.reduce((s, g) => s + g.additions, 0)}`} cls="text-cyan-600" /></div>
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden"><div className="bg-slate-900 px-4 py-2.5 flex items-center gap-2"><GitBranch className="w-4 h-4 text-slate-400" /><span className="text-[12px] font-mono text-slate-300">practiceai/agents</span><span className="ml-auto text-[9px] text-slate-500 font-mono">main</span></div>
      <div className="divide-y divide-slate-100">{seedGitCommits.map(g => { const GI = gitCls[g.status]?.icon || GitCommit; const ag = state.agents.find(a => a.id === g.agentId); return (<div key={g.id} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50"><span className={cn('flex-shrink-0', gitCls[g.status]?.cls)}><GI className="w-4 h-4" /></span><div className="flex-1 min-w-0"><div className="text-[12px] font-semibold text-slate-800 font-mono truncate">{g.message}</div><div className="flex items-center gap-2 text-[10px] text-slate-400"><span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[9px]">{g.sha}</span><span>{g.branch}</span>{ag && <span style={{ color: ag.color }}>→ {ag.short}</span>}<span>+{g.additions} −{g.deletions}</span><span>{g.filesChanged} files</span></div></div><Badge cls={g.status === 'deployed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : g.status === 'merged' ? 'bg-violet-50 text-violet-600 border-violet-200' : g.status === 'pr-open' ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-blue-50 text-blue-600 border-blue-200'}>{g.status}</Badge><span className="text-[9px] text-slate-400 font-mono w-14 text-right flex-shrink-0">{g.time}</span></div>);})}</div>
    </div>
    <div className="mt-4 bg-slate-50 rounded-xl border border-slate-200 p-4 text-[11px] text-slate-600"><Code className="w-4 h-4 inline text-brand-500 mr-2" /><span className="font-bold">How it works:</span> The Engineer Agent has read/write access to <span className="font-mono font-bold text-slate-800">practiceai/agents</span> on GitHub. It analyzes practice data, patient outcomes, and agent performance to generate code improvements. PRs are auto-merged when CI passes and confidence {'>'}85%. Critical changes require your approval.</div>
  </div>);
}

/* ═══ RESULTS & KPIs ═══ */
function ResultsPage() {
  const { state } = useApp();
  return (<div>
    <h1 className="text-xl font-extrabold text-slate-900 mb-1">Results & KPIs</h1>
    <p className="text-xs text-slate-400 mb-5">Measurable improvements from agent self-optimization.</p>
    <div className="grid grid-cols-4 gap-2.5 mb-5"><Stat label="Proposals" value={seedImprovements.length} cls="text-blue-600" /><Stat label="Applied" value={seedImprovements.filter(i => i.status === 'applied').length} cls="text-emerald-600" /><Stat label="Testing" value={seedImprovements.filter(i => i.status === 'testing').length} cls="text-amber-600" /><Stat label="Avg Confidence" value={`${(seedImprovements.reduce((s, i) => s + i.confidence, 0) / seedImprovements.length * 100).toFixed(0)}%`} cls="text-violet-600" /></div>
    <div className="space-y-2">{seedImprovements.map(imp => { const ag = state.agents.find(a => a.id === imp.agentId); return (<div key={imp.id} className="bg-white rounded-xl border border-slate-200 p-4"><div className="flex items-center gap-2 mb-2 flex-wrap"><span className="text-[14px]">{tyE[imp.type] || '📋'}</span>{ag && <AIcon agent={ag} size="sm" />}<span className="text-[12px] font-bold text-slate-800 flex-1">{imp.title}</span><Badge cls={stCls[imp.status] || stCls.proposed}>{imp.status}</Badge><span className="text-[9px] text-slate-400 font-mono">{imp.createdAt}</span></div><p className="text-[11px] text-slate-600 mb-1.5">{imp.description}</p><p className="text-[10px] text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-2.5 py-1.5 mb-2">{imp.reasoning}</p>{imp.metrics && <div className="flex gap-3 flex-wrap">{imp.metrics.map((m, i) => (<div key={i} className="bg-slate-50 rounded-lg px-3 py-2 text-center"><div className="text-[8px] font-bold text-slate-400 uppercase">{m.label}</div><div className="text-[11px] mt-0.5"><span className="line-through text-slate-400">{m.before}</span><span className="mx-1 text-slate-300">→</span><span className="font-extrabold text-emerald-600">{m.projected}</span></div></div>))}</div>}</div>);})}</div>
  </div>);
}

/* ═══ APPROVALS ═══ */
function ApprovalsPage() {
  const { state } = useApp();
  const approvals = seedLiveFeed.filter(e => e.type === 'approval_needed');
  const proposed = seedImprovements.filter(i => i.status === 'proposed');
  return (<div>
    <h1 className="text-xl font-extrabold text-slate-900 mb-1">Needs Your Approval</h1>
    <p className="text-xs text-slate-400 mb-5">These are the only items that need human decision. Everything else runs autonomously.</p>
    {approvals.length === 0 && proposed.length === 0 && <div className="bg-white rounded-xl border border-dashed border-emerald-300 p-10 text-center"><CheckCircle className="w-8 h-8 text-emerald-300 mx-auto mb-2" /><p className="text-[12px] text-emerald-600 font-semibold">All clear!</p><p className="text-[10px] text-slate-400">No approvals needed. Agents are running autonomously.</p></div>}
    {approvals.length > 0 && <div className="mb-5"><div className="text-[9px] font-bold text-red-500 uppercase tracking-wider mb-2">Live Actions</div>{approvals.map(e => { const ag = state.agents.find(a => a.id === e.agentId); return (<div key={e.id} className="bg-white rounded-xl border-2 border-amber-200 p-4 mb-2"><div className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse flex-shrink-0" />{ag && <AIcon agent={ag} size="sm" />}<div className="flex-1"><div className="text-[13px] font-bold text-slate-900">{e.title}</div><div className="text-[11px] text-slate-500">{e.detail}</div></div><div className="flex gap-1.5"><button className="text-[11px] font-semibold text-white bg-emerald-500 px-4 py-1.5 rounded-lg hover:bg-emerald-600"><Check className="w-3 h-3 inline mr-1" />Approve</button><button className="text-[11px] text-slate-500 px-3 py-1.5 rounded-lg border border-slate-200">Dismiss</button></div></div></div>);})}</div>}
    {proposed.length > 0 && <div><div className="text-[9px] font-bold text-blue-500 uppercase tracking-wider mb-2">Proposed Improvements</div>{proposed.map(imp => { const ag = state.agents.find(a => a.id === imp.agentId); return (<div key={imp.id} className="bg-white rounded-xl border border-slate-200 p-4 mb-2"><div className="flex items-center gap-2 mb-2 flex-wrap"><span className="text-[14px]">{tyE[imp.type]}</span>{ag && <AIcon agent={ag} size="sm" />}<span className="text-[12px] font-bold text-slate-800 flex-1">{imp.title}</span><Badge cls="bg-blue-50 text-blue-600 border-blue-200">proposed</Badge></div><p className="text-[11px] text-slate-600 mb-2">{imp.description}</p><p className="text-[10px] text-amber-700 bg-amber-50 rounded-lg px-2.5 py-1.5 mb-2">{imp.reasoning}</p>{imp.metrics && <div className="flex gap-3 mb-3">{imp.metrics.map((m, i) => (<div key={i} className="bg-slate-50 rounded-lg px-3 py-1.5 text-center"><div className="text-[8px] font-bold text-slate-400">{m.label}</div><div className="text-[10px]"><span className="line-through text-slate-400">{m.before}</span> → <span className="font-bold text-emerald-600">{m.projected}</span></div></div>))}</div>}<div className="flex gap-1.5"><button className="text-[11px] font-semibold text-white bg-brand-500 px-4 py-1.5 rounded-lg"><Check className="w-3 h-3 inline mr-1" />Approve</button><button className="text-[11px] text-slate-500 px-3 py-1.5 rounded-lg border border-slate-200">Reject</button></div></div>);})}</div>}
  </div>);
}

/* ═══ MARKETPLACE ═══ */
function MarketplacePage() {
  const { dispatch } = useApp();
  return (<div>
    <h1 className="text-xl font-extrabold text-slate-900 mb-1">Agent Marketplace</h1>
    <p className="text-xs text-slate-400 mb-5">Install community agents. New agents start as Draft — deploy when ready.</p>
    <div className="grid grid-cols-2 gap-3">{marketplaceAgents.map(a => { const AI = IC[a.icon] || Bot; return (<div key={a.id} className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-all"><div className="flex items-start gap-3 mb-3"><div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: a.bg }}><AI className="w-5 h-5" style={{ color: a.color }} /></div><div className="flex-1 min-w-0"><div className="flex items-center gap-2"><span className="text-[13px] font-bold text-slate-900">{a.name}</span>{a.verified && <Badge cls="bg-emerald-50 text-emerald-600 border-emerald-200"><CheckCircle className="w-2.5 h-2.5" />Verified</Badge>}</div><div className="text-[10px] text-slate-400">{a.role} · {a.author}</div></div><div className="text-[13px] font-extrabold flex-shrink-0" style={{ color: a.price === 'free' ? '#059669' : '#d97706' }}>{a.price === 'free' ? 'Free' : `$${a.price}/mo`}</div></div><p className="text-[11px] text-slate-500 mb-2 line-clamp-2">{a.description}</p><div className="flex items-center gap-3 pt-2 border-t border-slate-100"><div className="flex items-center gap-0.5 text-amber-500">{Array(5).fill(0).map((_, i) => <Star key={i} className={cn('w-3 h-3', i < Math.floor(a.rating) ? 'fill-current' : 'text-slate-200')} />)}<span className="text-[10px] text-slate-500 ml-1">{a.rating}</span></div><span className="text-[10px] text-slate-400">{a.installs.toLocaleString()}</span><button onClick={() => dispatch({ type: 'INSTALL_MARKETPLACE', mkt: a })} className="ml-auto text-[10px] font-semibold text-white bg-brand-500 px-3 py-1 rounded-lg hover:bg-brand-600 flex items-center gap-1"><Download className="w-3 h-3" />Install</button></div></div>);})}</div>
  </div>);
}

/* ═══ AGENT DETAIL ═══ */
function AgentDetail() {
  const { state, dispatch } = useApp();
  const [tab, setTab] = useState('overview');
  const [showPrompt, setShowPrompt] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState(false);
  const [promptDraft, setPromptDraft] = useState('');
  const agent = state.agents.find(a => a.id === state.selectedAgent);
  if (!agent) return null;

  const tabs = [{ id: 'overview', l: 'Overview', i: Eye }, { id: 'llm', l: 'LLM', i: Cpu }, { id: 'autonomy', l: 'Autonomy', i: ToggleRight }, { id: 'strictly', l: 'Strictly', i: CreditCard }, { id: 'memory', l: 'Memory', i: Database }, { id: 'improve', l: 'Self-Improve', i: Sparkles }];
  const memCount = agent.memory.shortTerm.length + agent.memory.longTerm.length;
  const imps = agent.improvements.length > 0 ? agent.improvements : seedImprovements.filter(i => i.agentId === agent.id);
  const commits = seedGitCommits.filter(g => g.agentId === agent.id);
  const metricCols = Math.min(Math.max(agent.metrics.length, 2), 5);
  const pubNext: Record<string, 'published' | 'deployed' | 'draft'> = { draft: 'published', published: 'deployed', deployed: 'draft' };

  return (<div>
    <button onClick={() => dispatch({ type: 'SET_PAGE', page: 'agents' })} className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-600 mb-3"><ArrowLeft className="w-3 h-3" />All Agents</button>
    {/* Header with publish status */}
    <div className="bg-white rounded-xl border border-slate-200 p-4 mb-3"><div className="flex items-center gap-3"><AIcon agent={agent} size="lg" /><div className="flex-1 min-w-0"><div className="flex items-center gap-2 flex-wrap"><h1 className="text-[16px] font-extrabold text-slate-900">{agent.name}</h1><Badge cls={pubCls[agent.publishStatus]}>{agent.publishStatus === 'deployed' ? <><Rocket className="w-2.5 h-2.5" />{agent.publishStatus}</> : agent.publishStatus}</Badge><Badge cls={agent.enabled ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-400 border-slate-200'}>{agent.enabled ? 'Running' : 'Paused'}</Badge><span className="text-[9px] font-mono text-slate-400">v{agent.version}</span></div><p className="text-[10px] text-slate-400 font-mono">{agent.role}</p><div className="text-[10px] text-brand-700 mt-0.5"><span className="font-bold">Why: </span>{agent.whyExists}</div></div>
      <div className="flex flex-col items-end gap-1.5 flex-shrink-0"><Toggle checked={agent.enabled} onChange={() => dispatch({ type: 'TOGGLE_AGENT', id: agent.id })} />
        <button onClick={() => dispatch({ type: 'PUBLISH_AGENT', id: agent.id, status: pubNext[agent.publishStatus] || 'draft' })} className={cn('text-[10px] font-semibold px-3 py-1 rounded-lg', agent.publishStatus === 'draft' ? 'bg-blue-500 text-white' : agent.publishStatus === 'published' ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600')}>{agent.publishStatus === 'draft' ? 'Publish' : agent.publishStatus === 'published' ? 'Deploy' : 'Unpublish'}</button>
        {agent.repo && <span className="text-[9px] font-mono text-slate-400 flex items-center gap-1"><GitBranch className="w-3 h-3" />{agent.repo}</span>}
        {agent.createdBy === 'user' && <button onClick={() => dispatch({ type: 'CONFIRM_DELETE', id: agent.id })} className="p-1 text-red-400 hover:bg-red-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>}
      </div></div></div>
    {agent.metrics.length > 0 && <div className="grid gap-2.5 mb-3" style={{ gridTemplateColumns: `repeat(${metricCols}, minmax(0, 1fr))` }}>{agent.metrics.map((m, i) => <Stat key={i} label={m.label} value={m.value} />)}</div>}
    <div className="flex gap-0.5 bg-slate-100 rounded-lg p-0.5 mb-4 overflow-x-auto">{tabs.map(t => (<button key={t.id} onClick={() => setTab(t.id)} className={cn('flex items-center gap-1 px-3 py-1.5 rounded-md text-[11px] font-semibold whitespace-nowrap', tab === t.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700')}><t.i className="w-3 h-3" />{t.l}{t.id === 'memory' && memCount > 0 && <span className="ml-0.5 text-[9px] bg-cyan-100 text-cyan-700 px-1 rounded">{memCount}</span>}{t.id === 'improve' && imps.length > 0 && <span className="ml-0.5 text-[9px] bg-amber-100 text-amber-700 px-1 rounded">{imps.length}</span>}</button>))}</div>

    {tab === 'overview' && (<div className="space-y-3">
      {agent.capabilities.length > 0 && <Sec title="Capabilities"><div className="flex flex-wrap gap-1.5">{agent.capabilities.map(c => <Badge key={c.id} cls="bg-emerald-50 text-emerald-700 border-emerald-200"><Check className="w-2.5 h-2.5" />{c.label}</Badge>)}</div></Sec>}
      {/* Git commits for this agent */}
      {commits.length > 0 && <Sec title={`GitHub Activity (${commits.length} PRs)`} extra={<span className="text-[9px] font-mono text-slate-400">by Engineer Agent</span>}><div className="space-y-1">{commits.map(g => { const GI = gitCls[g.status]?.icon || GitCommit; return (<div key={g.id} className="flex items-center gap-2 py-1.5 border-b border-slate-50 last:border-0"><span className={gitCls[g.status]?.cls}><GI className="w-3.5 h-3.5" /></span><div className="flex-1 min-w-0 text-[10px] font-mono text-slate-700 truncate">{g.message}</div><Badge cls={g.status === 'deployed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : g.status === 'pr-open' ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-violet-50 text-violet-600 border-violet-200'}>{g.status}</Badge><span className="text-[9px] text-slate-400">{g.time}</span></div>);})}</div></Sec>}
      <Sec title="System Prompt">{!editingPrompt ? (<><button onClick={() => setShowPrompt(!showPrompt)} className="flex items-center gap-1 text-[11px] text-brand-600 font-semibold">{showPrompt ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}{showPrompt ? 'Hide' : 'Show'} ({agent.systemPrompt.length} chars)</button>{showPrompt && <><pre className="bg-slate-900 rounded-lg p-3 text-[10px] text-slate-300 font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto mt-2">{agent.systemPrompt}</pre><button onClick={() => { setEditingPrompt(true); setPromptDraft(agent.systemPrompt); }} className="mt-2 flex items-center gap-1 text-[10px] text-brand-600 font-semibold"><Pencil className="w-3 h-3" />Edit</button></>}</>) : (<><textarea value={promptDraft} onChange={e => setPromptDraft(e.target.value)} rows={6} className="w-full px-3 py-2 text-[11px] font-mono rounded-lg border border-brand-300 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-200" /><div className="flex gap-2 mt-2"><button onClick={() => { dispatch({ type: 'UPDATE_AGENT', id: agent.id, updates: { systemPrompt: promptDraft } }); setEditingPrompt(false); }} className="text-[10px] font-semibold text-white bg-brand-500 px-3 py-1 rounded-lg">Save</button><button onClick={() => setEditingPrompt(false)} className="text-[10px] text-slate-500 px-3 py-1 border border-slate-200 rounded-lg">Cancel</button></div></>)}</Sec>
      {agent.logs.length > 0 && <Sec title={`Activity Log (${agent.logs.length})`}><div className="space-y-1">{agent.logs.map(l => (<div key={l.id} className="flex items-start gap-2 py-1.5 border-b border-slate-50 last:border-0"><Badge cls={resCls[l.result] || resCls.info}>{l.result === 'success' ? <CheckCircle className="w-2.5 h-2.5" /> : l.result === 'failed' ? <AlertTriangle className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}{l.result}</Badge><div className="flex-1 min-w-0"><div className="text-[11px] font-semibold text-slate-800">{l.action}</div><div className="text-[10px] text-slate-500 truncate">{l.detail}</div></div><span className="text-[9px] text-slate-400 font-mono flex-shrink-0">{l.time}</span></div>))}</div></Sec>}
    </div>)}

    {tab === 'llm' && (<div className="space-y-3"><Sec title="Provider & Model"><div className="grid grid-cols-2 gap-3 mb-3"><div><label className="text-[9px] font-bold text-slate-400">Provider</label><select value={agent.llm.provider} onChange={e => dispatch({ type: 'UPDATE_LLM', agentId: agent.id, field: 'provider', value: e.target.value })} className="w-full px-3 py-1.5 text-[12px] rounded-lg border border-slate-200 mt-1">{llmProviders.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div><div><label className="text-[9px] font-bold text-slate-400">Model</label><select value={agent.llm.model} onChange={e => dispatch({ type: 'UPDATE_LLM', agentId: agent.id, field: 'model', value: e.target.value })} className="w-full px-3 py-1.5 text-[12px] rounded-lg border border-slate-200 mt-1">{(llmProviders.find(p => p.id === agent.llm.provider)?.models || []).map(m => <option key={m} value={m}>{m}</option>)}</select></div></div>
      {(() => { const prov = llmProviders.find(p => p.id === agent.llm.provider); if (!prov) return null; return (<div className={cn('rounded-lg p-3 border mb-3', prov.type === 'self-hosted' ? 'bg-emerald-50 border-emerald-200' : 'bg-blue-50 border-blue-200')}><div className="flex items-center gap-2 mb-1">{prov.type === 'self-hosted' ? <Lock className="w-3.5 h-3.5 text-emerald-600" /> : <Globe className="w-3.5 h-3.5 text-blue-600" />}<span className="text-[11px] font-bold" style={{ color: prov.type === 'self-hosted' ? '#059669' : '#2563eb' }}>{prov.type === 'self-hosted' ? 'Self-Hosted · HIPAA Safe · Free' : `Cloud · $${prov.costPer1kTokens}/1K`}</span></div><p className="text-[10px] text-slate-600">{prov.description}</p>{prov.endpoint && <div className="text-[9px] font-mono text-slate-400 mt-1">{prov.endpoint}</div>}</div>); })()}
      <div className="grid grid-cols-3 gap-3">{[{ f: 'useForConversation', l: 'Conversation' }, { f: 'useForReasoning', l: 'Reasoning' }, { f: 'useForCode', l: 'Code' }].map(x => (<div key={x.f} className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2"><span className="text-[11px] text-slate-600">{x.l}</span><Toggle sm checked={!!agent.llm[x.f]} onChange={() => dispatch({ type: 'UPDATE_LLM', agentId: agent.id, field: x.f, value: !agent.llm[x.f] })} /></div>))}</div>
    </Sec></div>)}

    {tab === 'autonomy' && (<Sec title="Agent Authority"><p className="text-[10px] text-slate-500 mb-3">What this agent can do without asking you.</p><div className="space-y-2">{agent.autonomy.map(c => (<div key={c.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg"><Toggle sm checked={c.enabled} onChange={() => dispatch({ type: 'TOGGLE_AUTONOMY', agentId: agent.id, controlId: c.id })} /><div className="flex-1"><div className="text-[12px] font-semibold text-slate-800">{c.label}</div>{c.description && <div className="text-[10px] text-slate-400">{c.description}</div>}</div><Badge cls={c.riskLevel === 'low' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : c.riskLevel === 'medium' ? 'bg-amber-50 text-amber-600 border-amber-200' : c.riskLevel === 'high' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-red-100 text-red-800 border-red-300'}>{c.riskLevel}</Badge>{c.requiresApproval && <Badge cls="bg-violet-50 text-violet-600 border-violet-200"><Lock className="w-2.5 h-2.5" />Approval</Badge>}</div>))}</div></Sec>)}

    {tab === 'strictly' && (<Sec title="Strictly Payment Controls"><p className="text-[10px] text-slate-500 mb-3">How this agent uses <span className="font-mono font-bold text-brand-600">api.strictlyzero.com</span></p><div className="space-y-2">{[{ f: 'autoSendLinks', l: 'Auto-send payment links', d: 'Creates and sends Strictly links autonomously' }, { f: 'autoRecurringPayments', l: 'Auto recurring payments', d: 'Sets up monthly Strictly subscriptions' }, { f: 'smartTiming', l: 'Smart timing (10am)', d: '34% higher click-through' }, { f: 'combinedDelivery', l: 'SMS + Email', d: '41% faster payment' }, { f: 'autoPaymentPlans', l: 'Auto payment plans', d: 'Multi-month plans via Strictly' }].map(x => (<div key={x.f} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg"><Toggle sm checked={!!agent.strictly[x.f]} onChange={() => dispatch({ type: 'TOGGLE_STRICTLY', agentId: agent.id, field: x.f })} /><div className="flex-1"><div className="text-[12px] font-semibold text-slate-800">{x.l}</div><div className="text-[10px] text-slate-400">{x.d}</div></div></div>))}</div><div className="grid grid-cols-2 gap-3 mt-3"><div className="bg-slate-50 rounded-lg p-3"><div className="text-[9px] font-bold text-slate-400">Max Auto</div><div className="text-lg font-extrabold font-mono text-slate-800">${agent.strictly.maxAutoAmount}</div></div><div className="bg-slate-50 rounded-lg p-3"><div className="text-[9px] font-bold text-slate-400">Approval Above</div><div className="text-lg font-extrabold font-mono text-red-600">${agent.strictly.requireApprovalAbove}</div></div></div></Sec>)}

    {tab === 'memory' && (<div className="space-y-3"><div className="grid grid-cols-3 gap-2.5"><Stat label="Short-Term" value={agent.memory.shortTerm.length} cls="text-amber-600" sub="24h expiry" /><Stat label="Long-Term" value={agent.memory.longTerm.length} cls="text-blue-600" sub="Persisted" /><Stat label="Shared" value={agent.memory.shared.length} cls="text-violet-600" sub="All agents" /></div>
      {memCount > 0 ? <Sec title="Memory Entries">{[...agent.memory.shortTerm, ...agent.memory.longTerm].map(m => (<div key={m.id} className="flex items-start gap-3 py-2.5 border-b border-slate-50 last:border-0"><Badge cls={m.type === 'short' ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-blue-50 text-blue-600 border-blue-200'}>{m.type === 'short' ? 'Short' : 'Long'}</Badge><div className="flex-1 min-w-0"><div className="text-[11px] text-slate-700 leading-relaxed">{m.content}</div><div className="flex gap-1 mt-1.5 flex-wrap">{m.tags.map(t => <span key={t} className="text-[8px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">{t}</span>)}</div></div><div className="text-[9px] text-slate-400 text-right flex-shrink-0"><div className="font-semibold">{(m.confidence * 100).toFixed(0)}%</div><div>{m.accessCount}x</div><div>{m.createdAt}</div></div></div>))}</Sec> : <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center"><Database className="w-8 h-8 text-slate-300 mx-auto mb-2" /><p className="text-[12px] text-slate-500 font-semibold mb-1">No memories yet</p><p className="text-[10px] text-slate-400">Memories form as the agent operates.</p></div>}
    </div>)}

    {tab === 'improve' && (<div className="space-y-3">{imps.length > 0 ? imps.map(imp => (<div key={imp.id} className="bg-white rounded-xl border border-slate-200 p-4"><div className="flex items-center gap-2 mb-2 flex-wrap"><span className="text-[14px]">{tyE[imp.type] || '📋'}</span><span className="text-[12px] font-bold text-slate-800 flex-1">{imp.title}</span><Badge cls={stCls[imp.status] || stCls.proposed}>{imp.status}</Badge><span className="text-[9px] text-slate-400 font-mono">{imp.createdAt}</span></div><p className="text-[11px] text-slate-600 mb-2">{imp.description}</p><div className="bg-amber-50 border border-amber-100 rounded-lg p-2.5 mb-2"><div className="text-[9px] font-bold text-amber-700 flex items-center gap-1"><Sparkles className="w-3 h-3" />Reasoning</div><p className="text-[10px] text-amber-800 mt-0.5">{imp.reasoning}</p></div>{imp.metrics && <div className="flex gap-2 mb-2 flex-wrap">{imp.metrics.map((m, i) => (<div key={i} className="bg-slate-50 rounded-lg px-3 py-1.5 text-center"><div className="text-[8px] font-bold text-slate-400">{m.label}</div><div className="text-[10px]"><span className="line-through text-slate-400">{m.before}</span> → <span className="font-bold text-emerald-600">{m.projected}</span></div></div>))}</div>}{imp.status === 'proposed' && <button onClick={() => dispatch({ type: 'APPROVE_IMPROVEMENT', agentId: agent.id, impId: imp.id })} className="text-[10px] font-semibold text-white bg-brand-500 px-3 py-1 rounded-lg"><Check className="w-3 h-3 inline mr-1" />Approve</button>}</div>)) : <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center"><Sparkles className="w-8 h-8 text-slate-300 mx-auto mb-2" /><p className="text-[12px] text-slate-500 font-semibold mb-1">No proposals yet</p><p className="text-[10px] text-slate-400">The Engineer Agent analyzes performance and proposes improvements.</p></div>}</div>)}
  </div>);
}

/* ═══ Router ═══ */
function Content() {
  const { state } = useApp();
  const titles: Record<string, string> = { dashboard: 'Command Center', agents: 'Agents', live: 'Live Activity', github: 'Engineer / GitHub', results: 'Results & KPIs', approvals: 'Approvals', marketplace: 'Marketplace' };
  const current = state.selectedAgent ? state.agents.find(a => a.id === state.selectedAgent)?.name : titles[state.page] || state.page;
  const page = () => { if (state.selectedAgent) return <AgentDetail />; switch (state.page) { case 'agents': return <AgentsPage />; case 'live': return <LivePage />; case 'github': return <GitHubPage />; case 'results': return <ResultsPage />; case 'approvals': return <ApprovalsPage />; case 'marketplace': return <MarketplacePage />; default: return <Dashboard />; } };
  return (<div className="flex min-h-screen bg-[#f8f9fb]"><Sidebar /><main className="flex-1 ml-[220px]"><header className="sticky top-0 z-40 bg-white/90 backdrop-blur-sm border-b border-slate-200 h-11 flex items-center px-6"><span className="text-[12px] text-slate-400">PracticeAI <span className="text-slate-300 mx-1">/</span> <span className="text-slate-700 font-medium">{current}</span></span><div className="ml-auto flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /><span className="text-[9px] font-mono text-slate-400">{state.agents.filter(a => a.enabled).length} agents running</span></div></header><div className="p-5 max-w-[1100px]">{page()}</div></main><CreateModal /><DeleteConfirm /></div>);
}

export default function Home() { return <AppProvider><Content /></AppProvider>; }
