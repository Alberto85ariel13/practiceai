// ═══════════════════════════════════════════════════════════
// PracticeAI — Complete Agent Ecosystem Type System
// Fixed: Index signatures, proper typing, richer seed data
// ═══════════════════════════════════════════════════════════

// ── LLM ─────────────────────────────────────────────────
export interface LLMProvider {
  id: string; name: string; models: string[]; type: 'cloud' | 'self-hosted' | 'local';
  endpoint?: string; costPer1kTokens?: number; description: string;
}
export const llmProviders: LLMProvider[] = [
  { id: 'anthropic', name: 'Anthropic Claude', models: ['claude-sonnet-4-5-20250929', 'claude-haiku-4-5-20251001'], type: 'cloud', costPer1kTokens: 0.003, description: 'Best for reasoning, medical analysis, complex coordination' },
  { id: 'openai', name: 'OpenAI', models: ['gpt-4o', 'gpt-4o-mini'], type: 'cloud', costPer1kTokens: 0.005, description: 'General purpose, strong coding and analysis' },
  { id: 'ollama', name: 'Ollama (Self-Hosted)', models: ['llama3.3:70b', 'mistral-nemo', 'deepseek-r1:14b', 'qwen2.5:32b', 'gemma2:27b', 'codellama:34b'], type: 'self-hosted', endpoint: 'http://localhost:11434', costPer1kTokens: 0, description: 'Free, private, on your hardware. HIPAA safe.' },
  { id: 'vllm', name: 'vLLM Server', models: ['meta-llama/Llama-3.3-70B', 'mistralai/Mistral-Nemo'], type: 'self-hosted', endpoint: 'http://localhost:8000', costPer1kTokens: 0, description: 'High-throughput production inference' },
  { id: 'groq', name: 'Groq', models: ['llama-3.3-70b-versatile', 'mixtral-8x7b'], type: 'cloud', costPer1kTokens: 0.0007, description: 'Ultra-fast inference, lowest latency' },
  { id: 'together', name: 'Together AI', models: ['meta-llama/Llama-3.3-70B', 'deepseek-ai/DeepSeek-R1'], type: 'cloud', costPer1kTokens: 0.0009, description: 'Open-source models in the cloud' },
];

export interface AgentLLMConfig {
  [key: string]: string | number | boolean | undefined;
  provider: string; model: string; temperature: number; maxTokens: number;
  useForConversation: boolean; useForReasoning: boolean; useForCode: boolean;
  fallbackProvider?: string; fallbackModel?: string;
}

// ── Memory ──────────────────────────────────────────────
export interface MemoryEntry {
  id: string; type: 'short' | 'long' | 'episodic' | 'semantic' | 'procedural';
  content: string; tags: string[]; source: string; subject?: string;
  confidence: number; accessCount: number; createdAt: string; lastAccessed: string;
}
export interface MemoryStore { shortTerm: MemoryEntry[]; longTerm: MemoryEntry[]; shared: MemoryEntry[]; }

// ── Sentiment ───────────────────────────────────────────
export interface SentimentAnalysis { score: number; label: 'very_negative' | 'negative' | 'neutral' | 'positive' | 'very_positive'; emotions: string[]; confidence: number; }
export interface PatientIntelligence {
  patientId: string; name: string; currentSentiment: SentimentAnalysis;
  sentimentHistory: { date: string; score: number; context: string }[];
  riskFactors: string[]; opportunities: string[];
  preferences: Record<string, string>;
  insights: { agent: string; insight: string; date: string }[];
}

// ── Autonomy ────────────────────────────────────────────
export interface AutonomyControl {
  id: string; label: string; description: string;
  enabled: boolean; requiresApproval: boolean;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

// ── Marketplace ─────────────────────────────────────────
export interface MarketplaceAgent {
  id: string; name: string; role: string; author: string; rating: number; installs: number;
  price: 'free' | number; icon: string; color: string; bg: string; category: AgentCategory;
  description: string; capabilities: string[]; llmRequirement: string; tags: string[]; verified: boolean;
}

// ── Improvements ────────────────────────────────────────
export type ImprovementType = 'prompt_optimization' | 'capability_addition' | 'workflow_change' | 'new_agent_hire' | 'patient_insight' | 'process_discovery';
export interface ImprovementProposal {
  id: string; agentId: string; type: ImprovementType; title: string; description: string;
  reasoning: string; impact: string; status: 'proposed' | 'approved' | 'applied' | 'rejected' | 'testing';
  metrics?: { label: string; before: string; projected: string }[];
  createdAt: string; appliedAt?: string; confidence: number;
}

// ── Strictly ────────────────────────────────────────────
export interface StrictlyConfig {
  [key: string]: boolean | number;
  autoSendLinks: boolean; autoRecurringPayments: boolean; smartTiming: boolean;
  combinedDelivery: boolean; autoPaymentPlans: boolean;
  maxAutoAmount: number; requireApprovalAbove: number;
}

// ── Neural Mesh Message ─────────────────────────────────
export interface MeshMessage {
  id: string; from: string; to: string; type: 'knowledge' | 'transfer' | 'insight' | 'request' | 'memory';
  subject: string; data: string; time: string; priority: 'low' | 'normal' | 'high' | 'urgent';
}

// ── Agent Category ──────────────────────────────────────
export type AgentCategory = 'operations' | 'clinical' | 'financial' | 'communication' | 'analytics' | 'compliance' | 'engineering' | 'custom';
export const categories: Record<AgentCategory, { label: string; color: string; icon: string }> = {
  operations: { label: 'Operations', color: '#3563e9', icon: 'Settings' },
  clinical: { label: 'Clinical', color: '#0d9488', icon: 'HeartPulse' },
  financial: { label: 'Financial', color: '#d97706', icon: 'CircleDollarSign' },
  communication: { label: 'Communication', color: '#2563eb', icon: 'MessageSquare' },
  analytics: { label: 'Analytics', color: '#c026d3', icon: 'Brain' },
  compliance: { label: 'Compliance', color: '#b91c1c', icon: 'Shield' },
  engineering: { label: 'Engineering', color: '#0f766e', icon: 'Code' },
  custom: { label: 'Custom', color: '#64748b', icon: 'Bot' },
};

// ── Core Agent ──────────────────────────────────────────
export interface Agent {
  id: string; name: string; short: string; role: string;
  icon: string; color: string; bg: string; category: AgentCategory;
  enabled: boolean; status: 'active' | 'idle' | 'disabled' | 'error' | 'learning';
  description: string; systemPrompt: string;
  llm: AgentLLMConfig; autonomy: AutonomyControl[]; strictly: StrictlyConfig;
  capabilities: { id: string; label: string; enabled: boolean }[];
  metrics: { label: string; value: string | number; trend?: 'up' | 'down' | 'flat' }[];
  logs: { id: string; action: string; detail: string; time: string; result: 'success' | 'pending' | 'failed' | 'info' }[];
  memory: MemoryStore; improvements: ImprovementProposal[]; hiredAgents: string[];
  publishStatus: 'draft' | 'published' | 'deployed' | 'deprecated';
  repo?: string; // GitHub repo path
  lastDeploy?: string;
  version: string;
  whyExists: string; // one-line justification for this agent
  createdAt: string; createdBy: 'system' | 'user' | 'agent';
  config: Record<string, string | number | boolean>;
}

// ── GitHub / Engineering ─────────────────────────────────
export interface GitCommit {
  id: string; sha: string; message: string; agentId: string; branch: string;
  filesChanged: number; additions: number; deletions: number;
  time: string; status: 'pushed' | 'pr-open' | 'merged' | 'deployed';
}
export const seedGitCommits: GitCommit[] = [
  { id: 'gc-1', sha: 'a3f8c1d', message: 'feat(collector): auto last-chance payment plan before collections', agentId: 'collector', branch: 'engineer/pr-024', filesChanged: 3, additions: 47, deletions: 8, time: '1h ago', status: 'merged' },
  { id: 'gc-2', sha: 'b7e2a9f', message: 'feat(followup): switch to empathetic SMS tone (A/B tested +12%)', agentId: 'followup', branch: 'engineer/pr-023', filesChanged: 2, additions: 31, deletions: 22, time: '3h ago', status: 'deployed' },
  { id: 'gc-3', sha: 'c4d6b3e', message: 'feat(scheduler): uber credit for patients >15mi away', agentId: 'scheduler', branch: 'engineer/pr-022', filesChanged: 4, additions: 56, deletions: 12, time: '6h ago', status: 'deployed' },
  { id: 'gc-4', sha: 'd9a1c8b', message: 'fix(eligibility): handle expired policy edge case routing', agentId: 'eligibility', branch: 'engineer/pr-021', filesChanged: 1, additions: 14, deletions: 3, time: '12h ago', status: 'merged' },
  { id: 'gc-5', sha: 'e2f7d5a', message: 'feat(remotecare): BP safety gate — hold extraction above 140/90', agentId: 'remotecare', branch: 'engineer/pr-020', filesChanged: 2, additions: 28, deletions: 4, time: '1d ago', status: 'deployed' },
  { id: 'gc-6', sha: 'f5b3e8c', message: 'feat(membership): family bundle 15% discount for 2+ members', agentId: 'membership', branch: 'engineer/pr-019', filesChanged: 3, additions: 42, deletions: 6, time: '1d ago', status: 'pr-open' },
  { id: 'gc-7', sha: 'g8c4a1d', message: 'feat(frontdesk): multi-language SMS support (ES, HT-Creole)', agentId: 'frontdesk', branch: 'engineer/pr-015', filesChanged: 5, additions: 89, deletions: 15, time: '3d ago', status: 'pr-open' },
  { id: 'gc-8', sha: 'h1d5b9e', message: 'perf(optimizer): reduce mesh broadcast latency by 40%', agentId: 'optimizer', branch: 'engineer/pr-018', filesChanged: 1, additions: 18, deletions: 31, time: '2d ago', status: 'deployed' },
  { id: 'gc-9', sha: 'i6e2c7f', message: 'feat(collector): smart timing analysis — 10am optimal send', agentId: 'collector', branch: 'engineer/pr-017', filesChanged: 2, additions: 35, deletions: 10, time: '4d ago', status: 'deployed' },
  { id: 'gc-10', sha: 'j3a8d4b', message: 'test(optimizer): anxiety NLP detection A/B test framework', agentId: 'optimizer', branch: 'engineer/pr-025', filesChanged: 4, additions: 72, deletions: 0, time: '30m ago', status: 'pushed' },
];

// ── Unified Live Feed ───────────────────────────────────
export interface LiveEvent {
  id: string; time: string; agentId: string; toAgentId?: string;
  type: 'action' | 'transfer' | 'insight' | 'payment' | 'alert' | 'deploy' | 'approval_needed';
  title: string; detail: string; result: 'success' | 'pending' | 'failed' | 'info';
}
export const seedLiveFeed: LiveEvent[] = [
  { id: 'lf-1', time: '30s ago', agentId: 'engineer', type: 'deploy', title: 'Pushed to GitHub', detail: 'engineer/pr-025: anxiety NLP detection A/B test — 4 files, +72 lines', result: 'success' },
  { id: 'lf-2', time: '2m ago', agentId: 'followup', toAgentId: 'casemanager', type: 'transfer', title: 'Patient Transfer → Case Manager', detail: 'Lisa M. post-op day 5 sensitivity 4/10 — escalated for clinical review', result: 'info' },
  { id: 'lf-3', time: '3m ago', agentId: 'frontdesk', type: 'action', title: 'Scheduled James W.', detail: 'Exam 02/19 10am Dr. Chen — sent confirmation SMS', result: 'success' },
  { id: 'lf-4', time: '5m ago', agentId: 'collector', type: 'payment', title: '💳 Strictly Link Created', detail: 'David R. — $2,340 crown balance, 6-month plan @ $390/mo', result: 'success' },
  { id: 'lf-5', time: '8m ago', agentId: 'optimizer', type: 'insight', title: 'Pattern: 10am links +34%', detail: 'Analysis of 380 Strictly links: 10am sends convert 34% faster. Broadcasting to all agents.', result: 'success' },
  { id: 'lf-6', time: '18m ago', agentId: 'eligibility', toAgentId: 'collector', type: 'transfer', title: 'Patient Routed → Collector', detail: 'Tony M. — Delta Dental benefits exhausted. $1,200 crown balance needs payment plan.', result: 'info' },
  { id: 'lf-7', time: '25m ago', agentId: 'remotecare', type: 'alert', title: '⚠ BP Alert: Kevin R. 145/92', detail: '3 consecutive elevated readings. Extraction on hold. PCP coordination requested.', result: 'failed' },
  { id: 'lf-8', time: '30m ago', agentId: 'membership', type: 'approval_needed', title: '🔒 Approval: Family Bundle Pricing', detail: 'Proposing 15% discount for 2+ family members. 34 eligible patients. Projected +$1,200 MRR.', result: 'pending' },
  { id: 'lf-9', time: '45m ago', agentId: 'engineer', type: 'deploy', title: 'PR-024 Merged & Deployed', detail: 'Collector: auto last-chance payment plan. 3 files changed, +47/-8 lines. Projected -31% collections.', result: 'success' },
  { id: 'lf-10', time: '1h ago', agentId: 'scheduler', type: 'action', title: 'No-show Recovered', detail: 'Angela S. — $18 Uber credit → rescheduled 02/18 2pm. ROI: 15.5x ($18 saves $280).', result: 'success' },
  { id: 'lf-11', time: '1h ago', agentId: 'eligibility', toAgentId: 'membership', type: 'transfer', title: 'Patient Routed → Membership', detail: 'Marcus D. — Aetna expired Jan 31. Uninsured. Candidate for Dental Complete $49/mo.', result: 'info' },
  { id: 'lf-12', time: '2h ago', agentId: 'collector', type: 'payment', title: '✅ Payment Received via Strictly', detail: 'Terrence J. — $150 installment. Total collected today: $14,280.', result: 'success' },
  { id: 'lf-13', time: '3h ago', agentId: 'membership', type: 'payment', title: '✅ New Member via Strictly', detail: 'Patricia W. enrolled Primary+Dental $79/mo recurring. MRR now $4,410.', result: 'success' },
  { id: 'lf-14', time: '3h ago', agentId: 'engineer', type: 'deploy', title: 'PR-023 Deployed', detail: 'Follow Up: empathetic SMS tone. A/B test result: 85% vs 73% response rate. Now live.', result: 'success' },
  { id: 'lf-15', time: '6h ago', agentId: 'optimizer', toAgentId: 'followup', type: 'insight', title: 'A/B Test Complete', detail: 'Empathetic variant wins: 85% response, 73% clinical. Recommending switch for all post-op SMS.', result: 'success' },
];

// ── Templates ───────────────────────────────────────────
export interface AgentTemplate {
  id: string; name: string; role: string; icon: string; color: string; bg: string;
  category: AgentCategory; description: string; systemPrompt: string; capabilities: string[]; tags: string[];
}
export const templates: AgentTemplate[] = [
  { id: 'tpl-receptionist', name: 'Receptionist Agent', role: 'Patient Intake & Scheduling', icon: 'Headset', color: '#3563e9', bg: '#eef4ff', category: 'operations', description: 'Check-ins, scheduling, co-pay collection via Strictly.', systemPrompt: 'You are a front desk receptionist for a healthcare practice. Handle scheduling, patient inquiries, walk-ins, and intake forms. Be warm, professional, and efficient. Route urgent cases immediately. Send co-pay links via Strictly at check-in.', capabilities: ['Auto-scheduling', 'Call routing & triage', 'Co-pay via Strictly', 'Digital intake forms', 'Waitlist management'], tags: ['scheduling', 'intake'] },
  { id: 'tpl-followup', name: 'Follow Up Agent', role: 'Post-Treatment Monitoring', icon: 'HeartPulse', color: '#0d9488', bg: '#f0fdfa', category: 'clinical', description: 'SMS tracking, payment link status, complication detection.', systemPrompt: 'You monitor patients after treatment. Send empathetic SMS check-ins using their name. Track payment link open/click/paid status. Escalate complications to providers immediately. Use warm tone — patients respond 85% better.', capabilities: ['SMS log tracking', 'Payment link status', 'Complication detection', 'Failed SMS retry', 'Post-op sequences'], tags: ['sms', 'clinical'] },
  { id: 'tpl-scheduler', name: 'Scheduler Follow Up', role: 'No-Show Recovery', icon: 'CalendarCheck', color: '#0891b2', bg: '#ecfeff', category: 'operations', description: 'Recovers no-shows, AI call recommendations.', systemPrompt: 'You recover missed appointments via SMS and calls. Offer flexible rescheduling and transportation assistance for patients >15mi away. Track every interaction.', capabilities: ['No-show recovery', 'SMS & call tracking', 'Call transcripts', 'AI recommendations', 'Uber credit offers'], tags: ['scheduling', 'recovery'] },
  { id: 'tpl-collector', name: 'Collector Agent', role: 'Revenue Recovery & AR', icon: 'CircleDollarSign', color: '#d97706', bg: '#fffbeb', category: 'financial', description: 'AR aging, Strictly payment links, collections prevention.', systemPrompt: 'You manage accounts receivable. Create payment links via Strictly API. Send at 10am for 34% higher conversion. Use SMS + email together. Always offer a payment plan before collections. Preserve patient relationships.', capabilities: ['AR aging dashboard', 'Strictly payment links', 'Payment plan creation', 'Collections prevention', 'Smart timing (10am)'], tags: ['payments', 'ar'] },
  { id: 'tpl-eligibility', name: 'Eligibility Check', role: 'Insurance Verification & Routing', icon: 'ShieldCheck', color: '#e11d48', bg: '#fff1f2', category: 'financial', description: 'Verify insurance, route patients by coverage status.', systemPrompt: 'You verify patient insurance eligibility 48h before appointments. Track benefits. Flag issues. Route: exhausted → Collector, needs pre-auth → Case Manager, uninsured → Membership.', capabilities: ['Batch verification', 'Benefits tracking', 'Patient routing', 'Coverage gap alerts'], tags: ['insurance'] },
  { id: 'tpl-casemanager', name: 'Case Manager', role: 'Treatment Coordination', icon: 'FolderKanban', color: '#7c3aed', bg: '#f5f3ff', category: 'clinical', description: 'Pre-auths, referrals, Remote Care routing.', systemPrompt: 'You coordinate complex treatment plans. Manage pre-authorizations, specialist referrals, and route to Remote Care for telemedicine when appropriate.', capabilities: ['Pre-auth management', 'Specialist referrals', 'Remote Care routing', 'Treatment tracking'], tags: ['clinical', 'coordination'] },
  { id: 'tpl-remotecare', name: 'Remote Care', role: 'Telemedicine & Monitoring', icon: 'Wifi', color: '#6366f1', bg: '#eef2ff', category: 'clinical', description: 'Wearable vitals, telehealth, provider escalation.', systemPrompt: 'You monitor patients remotely. Track BP, temperature, pain levels from wearables. Escalate to providers when vitals exceed thresholds. Schedule telehealth follow-ups.', capabilities: ['Wearable vitals', 'Telehealth scheduling', 'Vitals alerts', 'Provider escalation'], tags: ['telemedicine', 'vitals'] },
  { id: 'tpl-membership', name: 'Membership Plans', role: 'Monthly Care Plans', icon: 'CreditCard', color: '#059669', bg: '#ecfdf5', category: 'financial', description: 'Insurance alternatives via Strictly recurring payments.', systemPrompt: 'You manage membership plan enrollment. Recommend plans based on patient needs. Calculate savings vs traditional insurance. Enroll via Strictly recurring payments.', capabilities: ['Plan recommendations', 'Strictly enrollment', 'Savings calculator', 'Family bundles'], tags: ['membership', 'payments'] },
  { id: 'tpl-optimizer', name: 'Agent Optimizer', role: 'Meta-Intelligence & Neural Mesh', icon: 'Brain', color: '#c026d3', bg: '#fdf4ff', category: 'analytics', description: 'Cross-agent analysis, A/B testing, Neural Mesh coordination.', systemPrompt: 'You are the meta-intelligence layer. Analyze all agent performance, run A/B tests, discover patterns, broadcast insights via Neural Mesh. Continuously optimize every agent.', capabilities: ['Cross-agent analysis', 'A/B testing', 'Pattern discovery', 'Neural Mesh coordination', 'Shared memory'], tags: ['optimization'] },
  { id: 'tpl-engineer', name: 'Engineering Agent', role: 'Continuous Improvement & Code', icon: 'Code', color: '#0f766e', bg: '#f0fdfa', category: 'engineering', description: 'Self-improvement engine, PRs, reliability, changelog.', systemPrompt: 'You analyze practice behavior, patient demographics, payment patterns, and agent outputs. Open PRs to improve agents. Maintain full changelog with reasoning for every change.', capabilities: ['Auto-generate PRs', 'Code quality checks', 'Self-improvement', 'Patient profile enrichment', 'Full changelog'], tags: ['engineering'] },
  { id: 'tpl-compliance', name: 'Compliance Agent', role: 'HIPAA & Regulatory', icon: 'Shield', color: '#b91c1c', bg: '#fef2f2', category: 'compliance', description: 'HIPAA monitoring, audit logging, PHI protection.', systemPrompt: 'You monitor all agent communications and actions for HIPAA compliance. Flag potential violations, maintain audit logs, ensure PHI is protected.', capabilities: ['HIPAA monitoring', 'Audit logging', 'PHI protection alerts', 'Compliance reports'], tags: ['hipaa', 'compliance'] },
  { id: 'tpl-blank', name: 'Blank Agent', role: 'Custom', icon: 'Bot', color: '#64748b', bg: '#f8fafc', category: 'custom', description: 'Start from scratch — define everything.', systemPrompt: 'You are a helpful assistant for a healthcare practice.', capabilities: [], tags: ['custom'] },
];

// ── Marketplace ─────────────────────────────────────────
export const marketplaceAgents: MarketplaceAgent[] = [
  { id: 'mkt-1', name: 'Insurance Appeal Writer', role: 'Auto-drafts appeal letters', author: 'PracticeAI Labs', rating: 4.9, installs: 1240, price: 'free', icon: 'FileText', color: '#059669', bg: '#ecfdf5', category: 'financial', description: 'Analyzes denial reasons, auto-drafts appeal letters with CPT code expertise.', capabilities: ['Denial analysis', 'Appeal generation', 'CPT expertise'], llmRequirement: 'Claude Sonnet or Llama 70B+', tags: ['insurance', 'appeals'], verified: true },
  { id: 'mkt-2', name: 'Patient Sentiment Analyzer', role: 'Communication tone monitoring', author: 'HealthTech AI', rating: 4.7, installs: 890, price: 'free', icon: 'Heart', color: '#ec4899', bg: '#fdf2f8', category: 'analytics', description: 'Analyzes patient SMS/call tone to detect sentiment shifts and anxiety.', capabilities: ['Real-time scoring', 'Anxiety detection', 'Satisfaction trends'], llmRequirement: 'Any LLM', tags: ['sentiment', 'nlp'], verified: true },
  { id: 'mkt-3', name: 'Preventive Care Scout', role: 'Overdue care detection', author: 'PracticeAI Labs', rating: 4.8, installs: 670, price: 'free', icon: 'Search', color: '#8b5cf6', bg: '#f5f3ff', category: 'clinical', description: 'Scans records to find overdue preventive care and proactively schedules.', capabilities: ['Record scanning', 'Overdue detection', 'Proactive outreach'], llmRequirement: 'Reasoning LLM recommended', tags: ['preventive', 'outreach'], verified: true },
  { id: 'mkt-4', name: 'Multi-Language Communicator', role: 'Auto-translates to patient language', author: 'GlobalHealth', rating: 4.6, installs: 520, price: 29, icon: 'Globe', color: '#2563eb', bg: '#eff6ff', category: 'communication', description: 'Detects patient language and translates all SMS/email. 40+ languages.', capabilities: ['Language detection', 'SMS translation', 'Medical terminology'], llmRequirement: 'Multilingual LLM', tags: ['translation'], verified: true },
  { id: 'mkt-5', name: 'Inventory & Supply Agent', role: 'Tracks supplies, auto-orders', author: 'DentalOps', rating: 4.5, installs: 340, price: 49, icon: 'Package', color: '#ea580c', bg: '#fff7ed', category: 'operations', description: 'Monitors supply levels, predicts usage, auto-orders when low.', capabilities: ['Inventory tracking', 'Usage prediction', 'Auto-ordering'], llmRequirement: 'Any LLM', tags: ['inventory'], verified: false },
  { id: 'mkt-6', name: 'Clinical Notes Summarizer', role: 'Patient-friendly visit summaries', author: 'MedSummary', rating: 4.8, installs: 980, price: 'free', icon: 'FileText', color: '#0d9488', bg: '#f0fdfa', category: 'clinical', description: 'Converts clinical notes to patient-friendly summaries sent post-visit.', capabilities: ['Jargon simplification', 'Post-visit summaries', 'Auto-send'], llmRequirement: 'Claude Sonnet or GPT-4', tags: ['notes', 'summaries'], verified: true },
];

// ── Patient Intelligence ────────────────────────────────
export const patientIntelligence: PatientIntelligence[] = [
  { patientId: 'p1', name: 'Tony M.', currentSentiment: { score: 0.3, label: 'neutral', emotions: ['concerned', 'cooperative'], confidence: 0.85 }, sentimentHistory: [{ date: '02/10', score: 0.6, context: 'Happy with crown work' }, { date: '02/15', score: -0.2, context: 'Frustrated by insurance denial' }, { date: '02/17', score: 0.3, context: 'Relieved by payment plan' }], riskFactors: ['Insurance exhausted', '$1,200 outstanding'], opportunities: ['Membership plan saves $420/yr', 'Referred 2 family members — loyalty program candidate'], preferences: { contact: 'SMS', time: 'Morning' }, insights: [{ agent: 'collector', insight: 'Responds well to clear monthly payment amounts', date: '02/17' }, { agent: 'optimizer', insight: 'Best response at 9:30am SMS', date: '02/16' }] },
  { patientId: 'p2', name: 'Angela S.', currentSentiment: { score: -0.3, label: 'negative', emotions: ['anxious', 'avoidant'], confidence: 0.78 }, sentimentHistory: [{ date: '02/05', score: 0.4, context: 'Positive at consult' }, { date: '02/12', score: -0.1, context: 'Missed appointment' }, { date: '02/17', score: -0.3, context: 'Avoiding calls' }], riskFactors: ['High no-show (22mi away)', 'Dental anxiety indicator', 'Avoidant communication'], opportunities: ['Uber credit reduces no-shows 62%', 'Switch to WhatsApp (preferred)', 'Sedation dentistry discussion'], preferences: { contact: 'WhatsApp', time: 'Evening', language: 'Spanish' }, insights: [{ agent: 'scheduler', insight: 'Transportation is primary barrier', date: '02/17' }, { agent: 'followup', insight: 'Shorter, warmer messages get 2x engagement', date: '02/18' }, { agent: 'optimizer', insight: 'Anxiety keywords in 3 of last 5 messages', date: '02/18' }] },
  { patientId: 'p3', name: 'Kevin R.', currentSentiment: { score: 0.5, label: 'positive', emotions: ['trusting', 'patient'], confidence: 0.92 }, sentimentHistory: [{ date: '02/14', score: 0.7, context: 'Grateful for scheduling' }, { date: '02/17', score: 0.5, context: 'Understanding about BP delay' }], riskFactors: ['BP elevated 145/92', 'Pre-extraction clearance needed'], opportunities: ['Remote BP monitoring candidate', 'High LTV — premium care appropriate'], preferences: { contact: 'Phone', time: 'Morning' }, insights: [{ agent: 'remotecare', insight: 'BP not stabilizing over 3 days — needs PCP coordination', date: '02/18' }, { agent: 'engineer', insight: 'Triggered BP safety gate feature (PR-020)', date: '02/15' }] },
];

// ── Improvements ────────────────────────────────────────
export const seedImprovements: ImprovementProposal[] = [
  { id: 'imp-1', agentId: 'collector', type: 'workflow_change', title: 'Auto "last chance" payment plan before collections', description: 'Before any account goes to collections (120+ days), auto-generate a discounted payment plan via Strictly.', reasoning: '31% of accounts sent to collections had no prior plan offer. Average collection fee: $87/account. $4,200/quarter in fees.', impact: '31% fewer collections referrals', status: 'applied', metrics: [{ label: 'Collections', before: '48/qtr', projected: '33/qtr' }], createdAt: '2d ago', appliedAt: '1d ago', confidence: 0.89 },
  { id: 'imp-2', agentId: 'scheduler', type: 'process_discovery', title: 'Uber credit for patients >15mi in SMS reminders', description: 'Auto-detect distant patients and include ride credit in appointment reminders.', reasoning: 'Distance is #1 no-show predictor. >15mi: 34% no-show vs 8% local. $18/ride saves $280/appointment.', impact: 'No-show 34%→13% for distant patients', status: 'applied', metrics: [{ label: 'Distant No-Shows', before: '34%', projected: '13%' }], createdAt: '6d ago', appliedAt: '4d ago', confidence: 0.92 },
  { id: 'imp-3', agentId: 'followup', type: 'prompt_optimization', title: 'Empathetic tone in post-op SMS', description: 'Replace clinical tone with warm, personalized messages using patient first names.', reasoning: 'A/B test: empathetic variant 85% response vs 73% clinical. Patients more honest about symptoms.', impact: 'Response +12%, complication detection +18%', status: 'applied', metrics: [{ label: 'Response Rate', before: '73%', projected: '85%' }], createdAt: '8d ago', appliedAt: '7d ago', confidence: 0.88 },
  { id: 'imp-4', agentId: 'eligibility', type: 'new_agent_hire', title: 'Hire Insurance Appeal Writer from marketplace', description: '12 claim denials in 30 days with 0 appeals filed. Appeal Writer agent would auto-draft appeals.', reasoning: 'Avg denial: $840. Industry appeal success: 45%. Projected: $4,536/month recovered.', impact: '$4,536/month in recovered claims', status: 'proposed', metrics: [{ label: 'Appeals Filed', before: '0', projected: '12/mo' }, { label: 'Revenue', before: '$0', projected: '$4,536/mo' }], createdAt: '4h ago', confidence: 0.82 },
  { id: 'imp-5', agentId: 'optimizer', type: 'patient_insight', title: 'Anxiety screening: 22% of no-shows show anxiety markers', description: 'NLP analysis reveals anxiety language in 22% of no-show patients. Proposing anxiety-sensitive track.', reasoning: 'Patients saying "nervous", "scared", "dreading" no-show at 3x rate. Sedation discussion + calming track could reduce.', impact: 'Anxiety-related no-shows 22%→7%', status: 'testing', metrics: [{ label: 'Anxiety No-Shows', before: '22%', projected: '7%' }], createdAt: '1d ago', confidence: 0.76 },
  { id: 'imp-6', agentId: 'membership', type: 'capability_addition', title: 'Family bundle pricing (15% discount for 2+ members)', description: '34 patients have family members in practice. Family bundles increase retention 2.1x.', reasoning: 'Avg family size: 2.3. Family bundle = 15% discount, but 2.1x retention and 2.4x LTV.', impact: '+15 enrollments, +$1,200 MRR', status: 'proposed', createdAt: '12h ago', confidence: 0.84 },
];

// ── Neural Mesh Seed ────────────────────────────────────
export const seedMeshMessages: MeshMessage[] = [
  { id: 'mesh-1', from: 'optimizer', to: 'mesh', type: 'insight', subject: '10am links convert 34% better', data: 'Analysis of 380 Strictly links: 10am sends get 34% faster click-through. Broadcasting to all agents.', time: '6h ago', priority: 'high' },
  { id: 'mesh-2', from: 'eligibility', to: 'collector', type: 'transfer', subject: 'Tony M. — benefits exhausted', data: 'Delta Dental benefits exhausted Jan 28. $1,200 crown balance. Needs payment plan.', time: '18m ago', priority: 'high' },
  { id: 'mesh-3', from: 'eligibility', to: 'membership', type: 'transfer', subject: 'Marcus D. — policy expired', data: 'Aetna terminated Jan 31. Uninsured. Good candidate for Dental Complete ($49/mo).', time: '1h ago', priority: 'normal' },
  { id: 'mesh-4', from: 'remotecare', to: 'casemanager', type: 'request', subject: 'Kevin R. BP clearance needed', data: 'BP 145/92 (3 consecutive readings). Extraction on hold. Need PCP coordination before proceeding.', time: '30m ago', priority: 'urgent' },
  { id: 'mesh-5', from: 'followup', to: 'casemanager', type: 'knowledge', subject: 'Lisa M. post-op sensitivity', data: 'Day 5 post-filling: sensitivity 4/10. Outside normal 48-72h window. May need clinical review.', time: '2m ago', priority: 'high' },
  { id: 'mesh-6', from: 'engineer', to: 'mesh', type: 'memory', subject: 'PR-024 merged: Pre-collections last chance', data: 'Collector agent updated. Auto-sends discounted payment plan before any account goes to collections. Projected 31% reduction.', time: '1h ago', priority: 'normal' },
  { id: 'mesh-7', from: 'optimizer', to: 'followup', type: 'insight', subject: 'Empathetic tone wins A/B test', data: 'Warm variant: 85% response rate vs 73% clinical. Switching all Follow Up SMS to empathetic tone.', time: '2d ago', priority: 'normal' },
  { id: 'mesh-8', from: 'scheduler', to: 'mesh', type: 'knowledge', subject: 'Angela S. recovered via Uber credit', data: 'Patient lives 22mi away. $18 Uber credit → rescheduled to 02/18 2pm. ROI: 15.5x ($18 vs $280 appointment).', time: '1h ago', priority: 'normal' },
];

// ── Defaults ────────────────────────────────────────────
const defLLM: AgentLLMConfig = { provider: 'ollama', model: 'llama3.3:70b', temperature: 0.3, maxTokens: 4096, useForConversation: true, useForReasoning: true, useForCode: false };
const defStrictly: StrictlyConfig = { autoSendLinks: true, autoRecurringPayments: false, smartTiming: true, combinedDelivery: true, autoPaymentPlans: false, maxAutoAmount: 500, requireApprovalAbove: 2000 };
const defAutonomy: AutonomyControl[] = [
  { id: 'send-sms', label: 'Send SMS to patients', description: 'Autonomously send SMS messages', enabled: true, requiresApproval: false, riskLevel: 'low' },
  { id: 'send-payment-link', label: 'Send Strictly payment links', description: 'Create and send payment links', enabled: true, requiresApproval: false, riskLevel: 'medium' },
  { id: 'create-payment-plan', label: 'Create payment plans', description: 'Set up recurring Strictly plans', enabled: false, requiresApproval: true, riskLevel: 'high' },
  { id: 'modify-schedule', label: 'Modify appointments', description: 'Reschedule, cancel, or create appointments', enabled: true, requiresApproval: false, riskLevel: 'medium' },
  { id: 'escalate-provider', label: 'Escalate to provider', description: 'Send urgent alerts to the doctor', enabled: true, requiresApproval: false, riskLevel: 'low' },
  { id: 'hire-agent', label: 'Hire marketplace agents', description: 'Install new agents from marketplace', enabled: false, requiresApproval: true, riskLevel: 'critical' },
  { id: 'modify-self', label: 'Self-modify prompt/config', description: 'Update own system prompt and config', enabled: false, requiresApproval: true, riskLevel: 'critical' },
  { id: 'share-phi', label: 'Share PHI between agents', description: 'Transfer patient health info via Neural Mesh', enabled: true, requiresApproval: false, riskLevel: 'high' },
];

// ── Seed Factory ────────────────────────────────────────
let _c = 0;
const uid = () => `${Date.now()}-${++_c}`;
function seed(tplId: string, ov: Partial<Agent> = {}): Agent {
  const t = templates.find(x => x.id === tplId)!;
  return {
    id: ov.id || tplId.replace('tpl-', ''), name: t.name, short: ov.short || t.name.replace(' Agent', ''),
    role: t.role, icon: t.icon, color: t.color, bg: t.bg, category: t.category,
    enabled: true, status: 'active', description: t.description, systemPrompt: t.systemPrompt,
    llm: { ...defLLM }, autonomy: defAutonomy.map(a => ({ ...a })), strictly: { ...defStrictly },
    capabilities: t.capabilities.map((c, i) => ({ id: `cap-${i}`, label: c, enabled: true })),
    metrics: [], logs: [], memory: { shortTerm: [], longTerm: [], shared: [] },
    improvements: [], hiredAgents: [],
    publishStatus: 'deployed', repo: `practiceai/agents/${ov.id || tplId.replace('tpl-', '')}`,
    version: '1.0.0', lastDeploy: '2026-02-18T08:00:00Z',
    whyExists: t.description,
    createdAt: '2026-01-15', createdBy: 'system', config: {},
    ...ov,
  };
}

export function createSeedAgents(): Agent[] {
  return [
    seed('tpl-receptionist', { id: 'frontdesk', short: 'Front Desk', metrics: [{ label: 'Actions', value: 68 }, { label: 'Accuracy', value: '98%' }, { label: 'Hours Saved', value: '3.2h' }], logs: [{ id: uid(), action: 'Scheduled James W.', detail: 'Exam 02/19 10am Dr. Chen', time: '3m ago', result: 'success' }, { id: uid(), action: '💳 Co-pay link sent', detail: 'Jennifer K. — $185 via Strictly', time: '1h ago', result: 'success' }, { id: uid(), action: 'Walk-in added to waitlist', detail: 'Maria G. — estimated 25min wait', time: '2h ago', result: 'info' }] }),
    seed('tpl-followup', { id: 'followup', short: 'Follow Up', metrics: [{ label: 'SMS Sent', value: 48 }, { label: 'Delivered', value: '92%' }, { label: 'Links Paid', value: 7 }], logs: [{ id: uid(), action: 'Post-op check Lisa M.', detail: 'Day 5 filling — sensitivity 4/10, escalated', time: '2m ago', result: 'info' }, { id: uid(), action: '💳 Link opened', detail: 'Robert L. clicked $150 Strictly link', time: '18m ago', result: 'success' }, { id: uid(), action: 'SMS failed — auto-retry queued', detail: 'Angela S. (305) 555-8834', time: '2h ago', result: 'failed' }], memory: { shortTerm: [{ id: 'm1', type: 'short', content: 'Lisa M. reporting 4/10 pain at day 5 — outside normal 48-72h recovery window', tags: ['complication', 'lisa-m', 'pain'], source: 'followup', subject: 'p-lisa', confidence: 0.85, accessCount: 3, createdAt: '2h ago', lastAccessed: '5m ago' }], longTerm: [{ id: 'm2', type: 'long', content: 'Empathetic SMS tone gets 85% response rate vs 73% clinical tone (A/B tested by Optimizer)', tags: ['optimization', 'sms', 'tone'], source: 'optimizer', confidence: 0.92, accessCount: 18, createdAt: '7d ago', lastAccessed: '1h ago' }, { id: 'm3', type: 'long', content: 'Patients prefer check-in within 4 hours post-op, not 24 hours. Earlier check-in reduces anxiety.', tags: ['timing', 'patient-preference'], source: 'followup', confidence: 0.78, accessCount: 9, createdAt: '12d ago', lastAccessed: '3h ago' }], shared: [] } }),
    seed('tpl-scheduler', { id: 'scheduler', short: 'Scheduler', metrics: [{ label: 'No-Shows', value: 4 }, { label: 'Recovered', value: 2 }, { label: 'Recovery %', value: '50%' }], logs: [{ id: uid(), action: 'Recovered Angela S.', detail: 'Uber credit ($18) → rescheduled 02/18 2pm', time: '1h ago', result: 'success' }, { id: uid(), action: 'Call to Marcus D.', detail: 'Voicemail. 1 retry remaining.', time: '2h ago', result: 'pending' }] }),
    seed('tpl-collector', { id: 'collector', short: 'Collector', metrics: [{ label: 'Collected', value: '$14,280' }, { label: '30-Day AR', value: '$4,540' }, { label: '90-Day AR', value: '$5,590' }], logs: [{ id: uid(), action: '💳 Strictly link — David R.', detail: '$2,340 crown / 6-month plan', time: '1m ago', result: 'success' }, { id: uid(), action: '✅ Payment received', detail: 'Terrence J. — $150 installment via Strictly', time: '2h ago', result: 'success' }, { id: uid(), action: 'Last-chance plan sent', detail: 'Samuel T. — $4,500 @ 120 days, $375/mo x12', time: '4h ago', result: 'pending' }], strictly: { ...defStrictly, autoSendLinks: true, autoRecurringPayments: true, autoPaymentPlans: true, maxAutoAmount: 2000, requireApprovalAbove: 5000 } }),
    seed('tpl-eligibility', { id: 'eligibility', short: 'Eligibility', metrics: [{ label: 'Verified', value: 26 }, { label: 'Issues', value: 5 }, { label: 'Queued', value: 8 }], logs: [{ id: uid(), action: 'Tony M. — benefits exhausted', detail: 'Routed to Collector for payment plan', time: '18m ago', result: 'info' }, { id: uid(), action: 'Marcus D. — policy expired', detail: 'Routed to Membership Agent', time: '1h ago', result: 'info' }] }),
    seed('tpl-casemanager', { id: 'casemanager', short: 'Case Mgr', metrics: [{ label: 'Active Cases', value: 14 }, { label: 'Pre-Auths', value: 6 }], logs: [{ id: uid(), action: 'Pre-auth submitted #4821', detail: 'Delta Dental implant — full docs', time: '30m ago', result: 'success' }, { id: uid(), action: 'Kevin R. extraction on hold', detail: 'Awaiting BP clearance from PCP', time: '1h ago', result: 'pending' }] }),
    seed('tpl-remotecare', { id: 'remotecare', short: 'Remote Care', metrics: [{ label: 'Monitored', value: 4 }, { label: 'Alerts', value: 1 }, { label: 'Billed', value: '$680' }], logs: [{ id: uid(), action: '⚠ Kevin R. BP 145/92', detail: '3 consecutive elevated readings → extraction hold', time: '30m ago', result: 'failed' }] }),
    seed('tpl-membership', { id: 'membership', short: 'Membership', metrics: [{ label: 'Enrolled', value: 90 }, { label: 'MRR', value: '$4,410' }, { label: 'Conv Rate', value: '38%' }], logs: [{ id: uid(), action: 'Offered Dental Complete', detail: 'Marcus D. — $49/mo plan', time: '1h ago', result: 'pending' }, { id: uid(), action: '✅ Enrolled via Strictly', detail: 'Patricia W. — Primary+Dental $79/mo', time: '3h ago', result: 'success' }] }),
    seed('tpl-optimizer', { id: 'optimizer', short: 'Optimizer', llm: { ...defLLM, provider: 'anthropic', model: 'claude-sonnet-4-5-20250929' }, metrics: [{ label: 'Insights', value: 12 }, { label: 'A/B Tests', value: 3 }, { label: 'Mesh Msgs', value: 47 }], logs: [{ id: uid(), action: '10am links +34% conversion', detail: 'Broadcast to all agents via Neural Mesh', time: '6h ago', result: 'success' }, { id: uid(), action: 'Anxiety pattern detected', detail: '22% of no-shows use anxiety language', time: '1d ago', result: 'info' }] }),
    seed('tpl-engineer', { id: 'engineer', short: 'Engineer', llm: { ...defLLM, provider: 'anthropic', model: 'claude-sonnet-4-5-20250929', useForCode: true }, metrics: [{ label: 'PRs Opened', value: 24 }, { label: 'Merged', value: 19 }, { label: 'Deployed', value: 16 }, { label: 'Reliability', value: '99.7%' }], logs: [{ id: uid(), action: 'Pushed engineer/pr-025', detail: 'Anxiety NLP A/B test — 4 files +72 lines', time: '30s ago', result: 'success' }, { id: uid(), action: 'PR-024 merged & deployed', detail: 'Collector: last-chance plan. Projected -31% collections.', time: '1h ago', result: 'success' }, { id: uid(), action: 'PR-023 deployed', detail: 'Follow Up: empathetic SMS tone (+12% response)', time: '3h ago', result: 'success' }, { id: uid(), action: 'PR-015 open (review)', detail: 'Front Desk: multi-language SMS (ES, HT-Creole)', time: '3d ago', result: 'pending' }], whyExists: 'Autonomous 24/7 code improvement. Reads practice data, proposes PRs, deploys improvements via GitHub. No human coding needed.' }),
    { ...seed('tpl-compliance', { id: 'compliance', short: 'Compliance' }), enabled: false, status: 'disabled' as const, metrics: [{ label: 'Scans', value: 0 }], logs: [] },
  ];
}
