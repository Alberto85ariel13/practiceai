'use client';
import React, { createContext, useContext, useReducer } from 'react';
import { createSeedAgents, type Agent, type AgentCategory, type MarketplaceAgent } from '@/data/agents';

export interface State {
  agents: Agent[];
  page: string;
  selectedAgent: string | null;
  search: string;
  categoryFilter: AgentCategory | 'all';
  showCreate: boolean;
  confirmDelete: string | null;
}

export type Action =
  | { type: 'SET_PAGE'; page: string }
  | { type: 'SELECT_AGENT'; id: string }
  | { type: 'TOGGLE_AGENT'; id: string }
  | { type: 'SET_SEARCH'; q: string }
  | { type: 'SET_CATEGORY'; cat: AgentCategory | 'all' }
  | { type: 'SHOW_CREATE' }
  | { type: 'HIDE_CREATE' }
  | { type: 'CREATE_AGENT'; agent: Agent }
  | { type: 'CONFIRM_DELETE'; id: string | null }
  | { type: 'DELETE_AGENT'; id: string }
  | { type: 'UPDATE_AGENT'; id: string; updates: Partial<Agent> }
  | { type: 'TOGGLE_AUTONOMY'; agentId: string; controlId: string }
  | { type: 'UPDATE_LLM'; agentId: string; field: string; value: string | number | boolean }
  | { type: 'TOGGLE_STRICTLY'; agentId: string; field: string }
  | { type: 'APPROVE_IMPROVEMENT'; agentId: string; impId: string }
  | { type: 'INSTALL_MARKETPLACE'; mkt: MarketplaceAgent }
  | { type: 'PUBLISH_AGENT'; id: string; status: 'draft' | 'published' | 'deployed' | 'deprecated' };

const init: State = {
  agents: createSeedAgents(), page: 'dashboard', selectedAgent: null,
  search: '', categoryFilter: 'all', showCreate: false, confirmDelete: null,
};

function mapAgent(s: State, id: string, fn: (a: Agent) => Agent): State {
  return { ...s, agents: s.agents.map(ag => ag.id === id ? fn(ag) : ag) };
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'SET_PAGE': return { ...s, page: a.page, selectedAgent: null };
    case 'SELECT_AGENT': return { ...s, selectedAgent: a.id, page: 'agent' };
    case 'TOGGLE_AGENT': return mapAgent(s, a.id, ag => ({ ...ag, enabled: !ag.enabled, status: ag.enabled ? 'disabled' : 'active' } as Agent));
    case 'SET_SEARCH': return { ...s, search: a.q };
    case 'SET_CATEGORY': return { ...s, categoryFilter: a.cat };
    case 'SHOW_CREATE': return { ...s, showCreate: true };
    case 'HIDE_CREATE': return { ...s, showCreate: false };
    case 'CREATE_AGENT': return { ...s, agents: [...s.agents, a.agent], showCreate: false, selectedAgent: a.agent.id, page: 'agent' };
    case 'CONFIRM_DELETE': return { ...s, confirmDelete: a.id };
    case 'DELETE_AGENT': return { ...s, agents: s.agents.filter(ag => ag.id !== a.id), selectedAgent: s.selectedAgent === a.id ? null : s.selectedAgent, page: s.selectedAgent === a.id ? 'dashboard' : s.page, confirmDelete: null };
    case 'UPDATE_AGENT': return mapAgent(s, a.id, ag => ({ ...ag, ...a.updates }));
    case 'TOGGLE_AUTONOMY': return mapAgent(s, a.agentId, ag => ({ ...ag, autonomy: ag.autonomy.map(c => c.id === a.controlId ? { ...c, enabled: !c.enabled } : c) }));
    case 'UPDATE_LLM': return mapAgent(s, a.agentId, ag => ({ ...ag, llm: { ...ag.llm, [a.field]: a.value } }));
    case 'TOGGLE_STRICTLY': return mapAgent(s, a.agentId, ag => ({ ...ag, strictly: { ...ag.strictly, [a.field]: !ag.strictly[a.field] } }));
    case 'APPROVE_IMPROVEMENT': return mapAgent(s, a.agentId, ag => ({ ...ag, improvements: ag.improvements.map(i => i.id === a.impId ? { ...i, status: 'approved' as const } : i) }));
    case 'PUBLISH_AGENT': return mapAgent(s, a.id, ag => ({ ...ag, publishStatus: a.status, lastDeploy: a.status === 'deployed' ? new Date().toISOString() : ag.lastDeploy }));
    case 'INSTALL_MARKETPLACE': {
      const m = a.mkt; const id = `agent-${Date.now().toString(36)}`;
      const agent: Agent = { id, name: m.name, short: m.name, role: m.role, icon: m.icon, color: m.color, bg: m.bg, category: m.category, enabled: true, status: 'active', description: m.description, systemPrompt: `You are the ${m.name}. ${m.description}`, llm: { provider: 'ollama', model: 'llama3.3:70b', temperature: 0.3, maxTokens: 4096, useForConversation: true, useForReasoning: true, useForCode: false }, autonomy: [{ id: 'send-sms', label: 'Send SMS', description: '', enabled: true, requiresApproval: false, riskLevel: 'low' }], strictly: { autoSendLinks: true, autoRecurringPayments: false, smartTiming: true, combinedDelivery: true, autoPaymentPlans: false, maxAutoAmount: 500, requireApprovalAbove: 2000 }, capabilities: m.capabilities.map((c, i) => ({ id: `cap-${i}`, label: c, enabled: true })), metrics: [], logs: [{ id: `${Date.now()}`, action: 'Installed from Marketplace', detail: `${m.name} by ${m.author}`, time: 'now', result: 'success' }], memory: { shortTerm: [], longTerm: [], shared: [] }, improvements: [], hiredAgents: [], publishStatus: 'draft', repo: `practiceai/agents/${id}`, version: '0.1.0', whyExists: m.description, createdAt: new Date().toISOString(), createdBy: 'user', config: {} };
      return { ...s, agents: [...s.agents, agent], selectedAgent: id, page: 'agent' };
    }
    default: return s;
  }
}

const Ctx = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, init);
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}
export function useApp() { const c = useContext(Ctx); if (!c) throw new Error('useApp'); return c; }

export function filteredAgents(s: State): Agent[] {
  let list = s.agents;
  if (s.search) { const q = s.search.toLowerCase(); list = list.filter(a => a.name.toLowerCase().includes(q) || a.role.toLowerCase().includes(q) || a.short.toLowerCase().includes(q) || a.description.toLowerCase().includes(q) || a.whyExists.toLowerCase().includes(q)); }
  if (s.categoryFilter !== 'all') list = list.filter(a => a.category === s.categoryFilter);
  return list;
}
