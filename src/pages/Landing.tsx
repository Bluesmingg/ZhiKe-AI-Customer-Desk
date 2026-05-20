import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getKnowledgeEntries,
  getConversations,
  addConversation,
  addMessageToConversation,
  addLead,
  getSettings,
} from '../store'
import { handleChatTurn, generateFollowUp } from '../ai/engine'
import type { Conversation } from '../types'

export default function Landing() {
  const navigate = useNavigate()
  const [chatOpen, setChatOpen] = useState(false)
  const [conversation, setConversation] = useState<Conversation | null>(null)
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const [showLeadForm, setShowLeadForm] = useState(false)
  const [leadForm, setLeadForm] = useState({ name: '', email: '', phone: '' })
  const [leadSubmitted, setLeadSubmitted] = useState(false)
  const [leadIntent, setLeadIntent] = useState<'low' | 'medium' | 'high'>('low')
  const [typingDots, setTypingDots] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const settings = getSettings()
  const knowledgeEntries = getKnowledgeEntries()

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [conversation?.messages.length, thinking])

  // Typing dots animation
  useEffect(() => {
    if (!thinking) return
    const interval = setInterval(() => {
      setTypingDots((prev) => (prev.length >= 3 ? '' : prev + '.'))
    }, 400)
    return () => {
      clearInterval(interval)
      setTypingDots('')
    }
  }, [thinking])

  const openChat = () => {
    setChatOpen(true)
    if (!conversation) {
      const conv = addConversation('访客')
      // Add welcome message
      const updated = addMessageToConversation(conv.id, {
        role: 'assistant',
        content: settings.welcomeMessage,
      })
      setConversation(updated || conv)
    }
  }

  const handleSend = () => {
    const text = input.trim()
    if (!text || !conversation || thinking) return

    setInput('')

    // Add user message
    const updated = addMessageToConversation(conversation.id, {
      role: 'user',
      content: text,
    })
    if (!updated) return
    setConversation(updated)

    // Simulate AI thinking
    setThinking(true)

    setTimeout(() => {
      // Process with AI engine
      const result = handleChatTurn(
        text,
        updated.messages,
        knowledgeEntries,
        settings
      )

      setLeadIntent(result.intent)

      // Add AI response
      const withReply = addMessageToConversation(conversation.id, {
        role: 'assistant',
        content: result.answer,
      })
      if (withReply) setConversation(withReply)

      setThinking(false)

      if (
        result.shouldCollectLead &&
        !leadSubmitted
      ) {
        setShowLeadForm(true)
      }
    }, 600 + Math.random() * 400)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleLeadSubmit = () => {
    if (!leadForm.name.trim() || !leadForm.email.trim()) return
    if (!conversation) return

    // Update visitor name
    const conv = getConversations().find((c) => c.id === conversation.id)
    if (conv) {
      conv.visitorName = leadForm.name.trim()
      // Save back
      const allConvs = getConversations()
      const idx = allConvs.findIndex((c) => c.id === conversation.id)
      if (idx !== -1) {
        allConvs[idx] = conv
        localStorage.setItem('kbdemo_conversations', JSON.stringify(allConvs))
      }
    }

    // Generate follow-up suggestion
    const suggestion = generateFollowUp({
      id: '',
      name: leadForm.name.trim(),
      email: leadForm.email.trim(),
      phone: leadForm.phone.trim(),
      intent: leadIntent,
      status: 'new',
      source: '网站客服',
      notes: '',
      followUpSuggestion: '',
      createdAt: 0,
      updatedAt: 0,
    })

    // Create lead
    addLead({
      name: leadForm.name.trim(),
      email: leadForm.email.trim(),
      phone: leadForm.phone.trim(),
      intent: leadIntent,
      status: 'new',
      source: '网站客服',
      notes: `对话来源: 网站客服\n对话ID: ${conversation.id}`,
      followUpSuggestion: suggestion,
    })

    // Add thank you message
    const updated = addMessageToConversation(conversation.id, {
      role: 'assistant',
      content:
        `感谢您，${leadForm.name.trim()}！我们已经收到您的联系方式。我们的销售顾问会尽快与您联系。\n\n` +
        `您也可以直接拨打我们的电话：0771-8888-8888\n或访问：南宁市西乡塘区高新区智云科技大厦`,
    })
    if (updated) setConversation(updated)

    setShowLeadForm(false)
    setLeadSubmitted(true)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Admin entry */}
      <div className="fixed top-4 right-4 z-40">
        <button
          onClick={() => navigate('/admin')}
          className="px-4 py-2 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-white hover:shadow-sm transition-all"
        >
          管理后台 →
        </button>
      </div>

      {/* Hero */}
      <div className="max-w-4xl mx-auto px-4 pt-20 pb-16 md:pt-32 md:pb-24">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-6">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            AI 在线客服 · 7×24小时
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            AI 智能客服
            <br />
            <span className="text-blue-600">知识库驱动</span>的客户服务
          </h1>
          <p className="text-lg md:text-xl text-gray-500 mb-8 max-w-2xl mx-auto">
            基于知识库的智能问答系统，自动识别客户意向，记录对话线索。
            帮助中小企业轻松搭建专业的在线客服体系。
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={openChat}
              className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all flex items-center gap-2"
            >
              💬 开始咨询
            </button>
            <button
              onClick={() => navigate('/admin')}
              className="px-8 py-3 bg-white text-gray-700 font-semibold rounded-xl border border-gray-200 hover:shadow-sm transition-all"
            >
              📊 管理后台
            </button>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <p className="text-3xl mb-3">📚</p>
            <h3 className="text-base font-semibold text-gray-900 mb-2">自定义知识库</h3>
            <p className="text-sm text-gray-500">
              自由管理问答内容，AI 自动匹配最相关答案。支持分类和关键词匹配。
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <p className="text-3xl mb-3">🎯</p>
            <h3 className="text-base font-semibold text-gray-900 mb-2">意向识别</h3>
            <p className="text-sm text-gray-500">
              自动检测访客购买意向（高/中/低），智能生成跟进建议，不错过任何商机。
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
            <p className="text-3xl mb-3">📋</p>
            <h3 className="text-base font-semibold text-gray-900 mb-2">线索追踪</h3>
            <p className="text-sm text-gray-500">
              自动收集潜在客户信息，提供线索管理面板。跟进状态一目了然。
            </p>
          </div>
        </div>

        {/* Demo stats */}
        <div className="mt-16 bg-white rounded-2xl border border-gray-100 p-8 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-6 text-center">
            系统功能一览
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { icon: '📚', label: '知识库管理', desc: '增删改查问答' },
              { icon: '💬', label: '对话记录', desc: '查看完整对话' },
              { icon: '🎯', label: '线索管理', desc: '跟进客户状态' },
              { icon: '⚙️', label: '系统配置', desc: 'AI接口/话术设置' },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-2xl mb-1">{item.icon}</p>
                <p className="text-sm font-medium text-gray-900">{item.label}</p>
                <p className="text-xs text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-20 text-center text-xs text-gray-400">
          <p>南宁智云科技 · AI 智能客服演示系统</p>
          <p className="mt-1">© {new Date().getFullYear()} 演示版本 · 数据仅存储在本地浏览器</p>
        </footer>
      </div>

      {/* Chat widget */}
      {/* Floating button */}
      {!chatOpen && (
        <button
          onClick={openChat}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all flex items-center justify-center text-2xl hover:scale-105 active:scale-95"
        >
          💬
        </button>
      )}

      {/* Chat panel */}
      {chatOpen && (
        <div className="fixed bottom-0 right-0 md:bottom-6 md:right-6 z-40 w-full md:w-96 h-[100dvh] md:h-[600px] bg-white md:rounded-2xl md:shadow-2xl flex flex-col border border-gray-200">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-blue-600 to-blue-700 md:rounded-t-2xl text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <span className="text-lg">🤖</span>
              </div>
              <div>
                <p className="text-sm font-semibold">AI 智能客服</p>
                <p className="text-xs text-blue-200">在线 · 随时为您服务</p>
              </div>
            </div>
            <button
              onClick={() => setChatOpen(false)}
              className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <span className="text-xl leading-none">×</span>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {conversation?.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
              >
                <div
                  className={`max-w-[85%] px-4 py-3 rounded-xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-md'
                      : 'bg-white text-gray-900 rounded-bl-md shadow-sm border border-gray-100'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  <p
                    className={`text-xs mt-1 ${
                      msg.role === 'user' ? 'text-blue-200' : 'text-gray-400'
                    }`}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString('zh-CN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {thinking && (
              <div className="flex justify-start animate-fade-in">
                <div className="bg-white rounded-xl rounded-bl-md px-5 py-3 shadow-sm border border-gray-100">
                  <p className="text-sm text-gray-400">
                    AI 正在输入{typingDots}
                  </p>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Lead form */}
          {showLeadForm && !leadSubmitted && (
            <div className="px-4 py-3 border-t border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
              <p className="text-sm font-medium text-gray-900 mb-2">
                📋 留下联系方式，我们的顾问将为您提供详细方案
              </p>
              <div className="space-y-2">
                <input
                  type="text"
                  value={leadForm.name}
                  onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                  placeholder="您的姓名 *"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="email"
                  value={leadForm.email}
                  onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                  placeholder="邮箱 *"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="tel"
                  value={leadForm.phone}
                  onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                  placeholder="手机号"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleLeadSubmit}
                  disabled={!leadForm.name.trim() || !leadForm.email.trim()}
                  className="w-full py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  提交信息
                </button>
              </div>
            </div>
          )}

          {leadSubmitted && (
            <div className="px-4 py-3 border-t border-gray-100 bg-green-50">
              <p className="text-sm text-green-800">
                ✅ 信息已提交！我们的顾问会在工作时间内与您联系。
              </p>
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t border-gray-100 bg-white md:rounded-b-2xl">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="输入您的问题..."
                disabled={thinking}
                className="flex-1 px-4 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || thinking}
                className="px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
              >
                发送
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
