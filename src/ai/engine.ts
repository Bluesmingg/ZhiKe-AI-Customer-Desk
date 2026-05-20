/**
 * AI Engine for Customer Service Knowledge Base.
 *
 * This module provides a mock AI implementation that can be easily
 * replaced with real OpenAI or DeepSeek API calls.
 *
 * To replace with a real provider:
 * 1. Create a new file (e.g., openai-engine.ts) that implements the same interface
 * 2. Update the settings to use your API key
 * 3. Swap the import in the chat widget
 */

import type { KnowledgeEntry, Lead, Message, AppSettings, LeadIntent } from '../types'

export interface AIEngineResult {
  answer: string
  matched: boolean
  score: number
  matchedEntry?: KnowledgeEntry
}

/**
 * Search knowledge base for the best match to a user query.
 *
 * Scans keywords and question text for matches. Returns the highest-scoring entry.
 */
export function searchKnowledge(query: string, entries: KnowledgeEntry[]): AIEngineResult {
  const normalized = query.toLowerCase().trim()
  if (!normalized) {
    return { answer: '', matched: false, score: 0 }
  }

  const scored = entries.map((entry) => {
    let score = 0

    // Check keywords
    for (const kw of entry.keywords) {
      if (normalized.includes(kw.toLowerCase())) {
        score += 0.3
      }
    }

    // Check question text
    const questionWords = entry.question.toLowerCase().split(/[\s,，。！？、]+/)
    for (const word of questionWords) {
      if (word.length > 1 && normalized.includes(word)) {
        score += 0.15
      }
    }

    // Check answer text for matching terms
    const answerWords = entry.answer.toLowerCase().slice(0, 50).split(/[\s,，。！？、]+/)
    for (const word of answerWords) {
      if (word.length > 1 && normalized.includes(word)) {
        score += 0.05
      }
    }

    // Boost for longer queries that match more
    const overlap = questionWords.filter((w) => w.length > 1 && normalized.includes(w)).length
    if (overlap >= 2) {
      score += 0.2
    }

    return { entry, score }
  })

  scored.sort((a, b) => b.score - a.score)
  const best = scored[0]

  if (best && best.score >= 0.3) {
    return {
      answer: best.entry.answer,
      matched: true,
      score: best.score,
      matchedEntry: best.entry,
    }
  }

  return { answer: '', matched: false, score: 0 }
}

/**
 * Detect lead intent level from conversation messages.
 */
export function detectLeadIntent(messages: Message[]): LeadIntent {
  const lastMessages = messages.slice(-3).map((m) => m.content.toLowerCase())

  // High intent signals
  const highSignals = [
    '价格', '多少钱', '报价', '购买', '下单', '合作',
    '预算', '方案', '演示', '上门', '联系方式', '电话',
    '什么时候', '怎么收费', '立即', '需要',
  ]

  // Medium intent signals
  const mediumSignals = [
    '了解', '咨询', '感兴趣', '看看', '考虑', '对比',
    '功能', '区别', '特点', '案例', '效果',
  ]

  let highCount = 0
  let mediumCount = 0

  for (const text of lastMessages) {
    for (const signal of highSignals) {
      if (text.includes(signal)) highCount++
    }
    for (const signal of mediumSignals) {
      if (text.includes(signal)) mediumCount++
    }
  }

  // Also check if they asked about pricing or left contact info
  const fullText = lastMessages.join(' ')
  const hasPhone = /\d{7,}/.test(fullText)
  const hasEmail = /[\w.-]+@[\w.-]+\.\w+/.test(fullText)

  if (hasPhone || hasEmail) highCount += 2

  if (highCount >= 2) return 'high'
  if (highCount >= 1 || mediumCount >= 2) return 'medium'
  return 'low'
}

/**
 * Generate a follow-up suggestion for a lead based on context.
 */
export function generateFollowUp(lead: Lead): string {
  const now = new Date()
  const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const tomorrow = new Date(now)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const dayName = dayNames[tomorrow.getDay()]

  const name = lead.name

  switch (lead.intent) {
    case 'high':
      return `${dayName}上午优先联系${name}，了解具体需求并安排产品演示，趁热打铁推进合作。`
    case 'medium':
      return `${dayName}给${name}发送详细资料，2天后跟进确认意向。`
    case 'low':
      return `将${name}加入培育列表，每周发送行业资讯保持触达，一个月后再次跟进。`
  }
}

/**
 * Handle a full chat turn: search KB, generate fallback or matched answer.
 */
export function handleChatTurn(
  userMessage: string,
  conversationMessages: Message[],
  knowledgeEntries: KnowledgeEntry[],
  settings: AppSettings
): {
  answer: string
  matched: boolean
  intent: LeadIntent
  shouldCollectLead: boolean
} {
  // Search knowledge base
  const result = searchKnowledge(userMessage, knowledgeEntries)

  const answer = result.matched
    ? result.answer
    : settings.fallbackMessage

  // Detect intent
  const allMessages: Message[] = [
    ...conversationMessages,
    { id: 'temp', role: 'user', content: userMessage, timestamp: Date.now() },
  ]
  const intent = detectLeadIntent(allMessages)

  // Decide if we should collect lead info
  const userMsgCount = allMessages.filter((m) => m.role === 'user').length
  const shouldCollectLead =
    userMsgCount >= settings.collectLeadAfterMessages

  return { answer, matched: result.matched, intent, shouldCollectLead }
}
