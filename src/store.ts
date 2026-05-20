import type { KnowledgeEntry, Conversation, Lead, AppSettings, Message, LeadStatus } from './types'

const STORAGE_KEYS = {
  KNOWLEDGE: 'kbdemo_knowledge',
  CONVERSATIONS: 'kbdemo_conversations',
  LEADS: 'kbdemo_leads',
  SETTINGS: 'kbdemo_settings',
} as const

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function saveJSON<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data))
}

// --- Knowledge ---
export function getKnowledgeEntries(): KnowledgeEntry[] {
  return loadJSON<KnowledgeEntry[]>(STORAGE_KEYS.KNOWLEDGE, [])
}

export function addKnowledgeEntry(
  entry: Omit<KnowledgeEntry, 'id' | 'createdAt' | 'updatedAt'>
): KnowledgeEntry {
  const list = getKnowledgeEntries()
  const now = Date.now()
  const newEntry: KnowledgeEntry = { ...entry, id: generateId(), createdAt: now, updatedAt: now }
  list.push(newEntry)
  saveJSON(STORAGE_KEYS.KNOWLEDGE, list)
  return newEntry
}

export function updateKnowledgeEntry(
  id: string,
  data: Partial<Omit<KnowledgeEntry, 'id' | 'createdAt'>>
): KnowledgeEntry | null {
  const list = getKnowledgeEntries()
  const idx = list.findIndex((e) => e.id === id)
  if (idx === -1) return null
  list[idx] = { ...list[idx], ...data, updatedAt: Date.now() }
  saveJSON(STORAGE_KEYS.KNOWLEDGE, list)
  return list[idx]
}

export function deleteKnowledgeEntry(id: string): boolean {
  const list = getKnowledgeEntries().filter((e) => e.id !== id)
  saveJSON(STORAGE_KEYS.KNOWLEDGE, list)
  return true
}

// --- Conversations ---
export function getConversations(): Conversation[] {
  return loadJSON<Conversation[]>(STORAGE_KEYS.CONVERSATIONS, [])
}

export function addConversation(name: string): Conversation {
  const list = getConversations()
  const now = Date.now()
  const conv: Conversation = {
    id: generateId(),
    visitorName: name,
    messages: [],
    createdAt: now,
    updatedAt: now,
    resolved: false,
  }
  list.push(conv)
  saveJSON(STORAGE_KEYS.CONVERSATIONS, list)
  return conv
}

export function addMessageToConversation(convId: string, msg: Omit<Message, 'id' | 'timestamp'>): Conversation | null {
  const list = getConversations()
  const conv = list.find((c) => c.id === convId)
  if (!conv) return null
  const message: Message = { ...msg, id: generateId(), timestamp: Date.now() }
  conv.messages.push(message)
  conv.updatedAt = Date.now()
  saveJSON(STORAGE_KEYS.CONVERSATIONS, list)
  return conv
}

export function resolveConversation(convId: string): Conversation | null {
  const list = getConversations()
  const conv = list.find((c) => c.id === convId)
  if (!conv) return null
  conv.resolved = true
  conv.updatedAt = Date.now()
  saveJSON(STORAGE_KEYS.CONVERSATIONS, list)
  return conv
}

export function deleteConversation(convId: string): boolean {
  const list = getConversations().filter((c) => c.id !== convId)
  saveJSON(STORAGE_KEYS.CONVERSATIONS, list)
  return true
}

// --- Leads ---
export function getLeads(): Lead[] {
  return loadJSON<Lead[]>(STORAGE_KEYS.LEADS, [])
}

export function addLead(lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>): Lead {
  const list = getLeads()
  const now = Date.now()
  const newLead: Lead = { ...lead, id: generateId(), createdAt: now, updatedAt: now }
  list.unshift(newLead)
  saveJSON(STORAGE_KEYS.LEADS, list)
  return newLead
}

export function updateLeadStatus(id: string, status: LeadStatus, notes?: string): Lead | null {
  const list = getLeads()
  const lead = list.find((l) => l.id === id)
  if (!lead) return null
  lead.status = status
  if (notes !== undefined) lead.notes = notes
  lead.updatedAt = Date.now()
  saveJSON(STORAGE_KEYS.LEADS, list)
  return lead
}

export function deleteLead(id: string): boolean {
  const list = getLeads().filter((l) => l.id !== id)
  saveJSON(STORAGE_KEYS.LEADS, list)
  return true
}

export function updateLead(id: string, data: Partial<Omit<Lead, 'id' | 'createdAt'>>): Lead | null {
  const list = getLeads()
  const lead = list.find((l) => l.id === id)
  if (!lead) return null
  Object.assign(lead, data, { updatedAt: Date.now() })
  saveJSON(STORAGE_KEYS.LEADS, list)
  return lead
}

// --- Settings ---
const DEFAULT_SETTINGS: AppSettings = {
  businessName: '南宁智云科技',
  businessDescription: '一家专注于中小企业数字化转型的科技服务公司，提供网站建设、小程序开发、AI客服等解决方案。',
  apiProvider: 'mock',
  apiKey: '',
  apiBaseUrl: '',
  welcomeMessage: '您好！我是智云科技的AI客服助手，很高兴为您服务。请问有什么可以帮您的？',
  fallbackMessage: '感谢您的咨询！这个问题我需要转接给人工客服处理。请留下您的联系方式，我们会尽快与您联系。',
  collectLeadAfterMessages: 3,
}

export function getSettings(): AppSettings {
  return loadJSON<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS)
}

export function updateSettings(data: Partial<AppSettings>): AppSettings {
  const current = getSettings()
  const updated = { ...current, ...data }
  saveJSON(STORAGE_KEYS.SETTINGS, updated)
  return updated
}

// --- Seed Data ---
const SEED_KNOWLEDGE: Array<Omit<KnowledgeEntry, 'id' | 'createdAt' | 'updatedAt'>> = [
  {
    question: '你们公司主要做什么业务？',
    answer: '南宁智云科技专注于中小企业数字化转型，核心业务包括：网站建设与优化、微信小程序开发、AI智能客服系统、企业品牌数字化营销方案。我们已服务超过50家本地企业。',
    category: '公司介绍',
    keywords: ['业务', '公司', '做什么', '服务', '介绍'],
  },
  {
    question: '网站建设需要多少钱？',
    answer: '我们的网站建设方案分为三档：\n1. 基础版（¥2,800起）：企业展示型网站，5个页面，适配移动端。\n2. 标准版（¥6,800起）：营销型网站，10个页面，SEO优化，在线表单。\n3. 定制版（¥12,800起）：功能定制，多语言，后台管理系统。\n具体价格需根据您的需求评估，欢迎留下联系方式获取详细报价。',
    category: '价格',
    keywords: ['价格', '费用', '多少钱', '报价', '收费', '网站建设'],
  },
  {
    question: '小程序开发周期是多久？',
    answer: '小程序开发周期取决于功能复杂度：\n- 简单展示型小程序：7-14天\n- 电商/预约类小程序：20-30天\n- 功能复杂型小程序：30-60天\n我们采用敏捷开发模式，每周同步进度，确保按时交付。',
    category: '开发流程',
    keywords: ['小程序', '开发周期', '多久', '时间', '工期'],
  },
  {
    question: '你们支持售后吗？',
    answer: '当然！我们提供完善的售后服务：\n1. 项目交付后免费维护30天\n2. 7×12小时在线技术支持\n3. 系统更新与安全维护\n4. 可按需购买年度维护套餐（¥1,800/年起）',
    category: '售后',
    keywords: ['售后', '维护', '支持', '保修', '服务'],
  },
  {
    question: 'AI客服系统怎么收费？',
    answer: 'AI客服系统采用订阅制：\n- 入门版：¥99/月（1000次AI对话/月）\n- 专业版：¥299/月（10000次AI对话/月，知识库管理）\n- 企业版：¥699/月（不限对话，全功能，专属部署）\n首月免费试用，无需绑定支付方式。',
    category: '价格',
    keywords: ['AI客服', '收费', '订阅', '月费', '价格'],
  },
  {
    question: '可以上门沟通吗？',
    answer: '当然可以！我们的办公室位于南宁市西乡塘区高新区。您也可以预约我们的顾问上门拜访。工作日9:00-18:00均可安排。您留下联系方式后，我们会在2小时内与您联系确认时间。',
    category: '联系',
    keywords: ['上门', '拜访', '见面', '地址', '位置'],
  },
  {
    question: '你们有哪些客户案例？',
    answer: '我们为多个行业的企业提供过数字化服务，包括：\n- 广西某连锁餐饮品牌：线上点餐小程序，月订单量提升300%\n- 南宁某教育机构：官网+报名系统，获客转化率提升45%\n- 本地某制造业工厂：MES系统对接+企业官网\n如果您感兴趣，我们可以安排案例分享会。',
    category: '案例',
    keywords: ['案例', '客户', '合作', '项目', '效果'],
  },
]

const SEED_LEAD_NAMES = ['张明', '李芳', '王磊', '陈静', '刘洋', '赵敏']
const SEED_LEAD_PHONES = ['138****5678', '159****2341', '186****7890', '137****4567', '188****1234', '136****8901']
const SEED_LEAD_EMAILS = ['zhangming@email.com', 'lifang@email.com', 'wanglei@email.com', 'chenjing@email.com', 'liuyang@email.com', 'zhaomin@email.com']
const SEED_INTENTS: Array<'high' | 'medium' | 'low'> = ['high', 'medium', 'high', 'low', 'medium', 'high']
const SEED_NOTES = [
  '对AI客服系统感兴趣，希望下周安排演示',
  '咨询小程序开发，已发送报价单',
  '网站改版需求，预算1万左右',
  '简单咨询，不需要深度跟进',
  '对多个产品感兴趣，需要综合方案',
  '企业级需求，需要本地部署方案',
]

export function seedData(): void {
  const existingKB = getKnowledgeEntries()
  if (existingKB.length === 0) {
    SEED_KNOWLEDGE.forEach((e) => addKnowledgeEntry(e))
    // also seed some conversations and leads with the same visitor names
    const now = Date.now()
    const convos: Conversation[] = SEED_LEAD_NAMES.map((name, i) => {
      const conv: Conversation = {
        id: generateId(),
        visitorName: name,
        messages: [
          { id: generateId(), role: 'user' as const, content: SEED_KNOWLEDGE[i % SEED_KNOWLEDGE.length].question, timestamp: now - 86400000 * (SEED_LEAD_NAMES.length - i) },
          { id: generateId(), role: 'assistant' as const, content: SEED_KNOWLEDGE[i % SEED_KNOWLEDGE.length].answer, timestamp: now - 86400000 * (SEED_LEAD_NAMES.length - i) + 3000 },
          { id: generateId(), role: 'user' as const, content: '价格方面能再优惠吗？', timestamp: now - 86400000 * (SEED_LEAD_NAMES.length - i) + 15000 },
          { id: generateId(), role: 'assistant' as const, content: '我们目前有首年8折优惠活动，如果您今天留下联系方式，我们的销售顾问会为您申请额外折扣。', timestamp: now - 86400000 * (SEED_LEAD_NAMES.length - i) + 18000 },
        ],
        createdAt: now - 86400000 * (SEED_LEAD_NAMES.length - i),
        updatedAt: now - 86400000 * (SEED_LEAD_NAMES.length - i) + 20000,
        resolved: i < 3 ? false : true,
      }
      return conv
    })
    saveJSON(STORAGE_KEYS.CONVERSATIONS, convos)

    const leads: Lead[] = SEED_LEAD_NAMES.map((name, i) => {
      const statuses: LeadStatus[] = ['new', 'contacted', 'qualified', 'lost', 'new', 'contacted']
      return {
        id: generateId(),
        name,
        email: SEED_LEAD_EMAILS[i],
        phone: SEED_LEAD_PHONES[i],
        intent: SEED_INTENTS[i],
        status: statuses[i],
        source: '网站客服',
        notes: SEED_NOTES[i],
        followUpSuggestion: '',
        createdAt: now - 86400000 * (SEED_LEAD_NAMES.length - i),
        updatedAt: now - 86400000 * (SEED_LEAD_NAMES.length - i),
      }
    })
    // generate follow-ups for leads
    leads.forEach((l) => {
      const suggestions: Record<string, string> = {
        '张明': '建议明早10点电话联系，了解具体功能需求',
        '李芳': '已发邮件，周三跟进确认意向',
        '王磊': '整理两个方案供选择，安排本周五演示',
        '陈静': '已存入公海，一个月后再次触达',
        '刘洋': '周四下午安排线上演示，准备综合方案书',
        '赵敏': '优先处理，明天上午安排技术对接会议',
      }
      l.followUpSuggestion = suggestions[l.name] || '定期跟进，了解最新需求'
    })
    saveJSON(STORAGE_KEYS.LEADS, leads)
  }
}

export function generateIdForStore(): string {
  return generateId()
}
