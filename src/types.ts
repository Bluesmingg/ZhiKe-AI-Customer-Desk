export interface KnowledgeEntry {
  id: string
  question: string
  answer: string
  category: string
  keywords: string[]
  createdAt: number
  updatedAt: number
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

export interface Conversation {
  id: string
  visitorName: string
  messages: Message[]
  createdAt: number
  updatedAt: number
  resolved: boolean
}

export type LeadIntent = 'low' | 'medium' | 'high'
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'lost'

export interface Lead {
  id: string
  name: string
  email: string
  phone: string
  intent: LeadIntent
  status: LeadStatus
  source: string
  notes: string
  followUpSuggestion: string
  createdAt: number
  updatedAt: number
}

export interface AppSettings {
  businessName: string
  businessDescription: string
  apiProvider: 'openai' | 'deepseek' | 'mock'
  apiKey: string
  apiBaseUrl: string
  welcomeMessage: string
  fallbackMessage: string
  collectLeadAfterMessages: number
}

export type PageTab = 'dashboard' | 'knowledge' | 'conversations' | 'leads' | 'settings'
