import { useState } from 'react'
import { getConversations, resolveConversation, deleteConversation } from '../../store'
import type { Conversation } from '../../types'

export default function ConversationsPage() {
  const [conversations, setConversations] = useState<Conversation[]>(() => getConversations())
  const [selected, setSelected] = useState<Conversation | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const handleResolve = (id: string) => {
    resolveConversation(id)
    setConversations(getConversations())
    if (selected?.id === id) {
      setSelected({ ...selected, resolved: true })
    }
    showToast('已标记为已处理')
  }

  const handleDelete = (id: string) => {
    deleteConversation(id)
    setConversations(getConversations())
    if (selected?.id === id) setSelected(null)
    setDeleting(null)
    showToast('已删除')
  }

  const sorted = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt)

  return (
    <div>
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg text-sm animate-fade-in">
          {toast}
        </div>
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">对话记录</h1>
        <p className="text-sm text-gray-500 mt-1">
          查看访客与 AI 客服的对话 · 共 {conversations.length} 条
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* List */}
        <div className="lg:col-span-1 bg-white rounded-xl border border-gray-200 divide-y divide-gray-100 overflow-hidden max-h-[70vh] overflow-y-auto">
          {sorted.length === 0 && (
            <div className="p-6 text-center text-sm text-gray-400">暂无对话记录</div>
          )}
          {sorted.map((conv) => (
            <button
              key={conv.id}
              onClick={() => setSelected(conv)}
              className={`w-full text-left px-4 py-4 hover:bg-gray-50 transition-colors ${
                selected?.id === conv.id ? 'bg-blue-50 border-l-2 border-blue-500' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-900">{conv.visitorName}</span>
                {!conv.resolved && (
                  <span className="px-1.5 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full">
                    待处理
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 truncate">
                {conv.messages.length > 0
                  ? conv.messages[conv.messages.length - 1].content.slice(0, 40) + '...'
                  : '暂无消息'}
              </p>
              <p className="text-xs text-gray-300 mt-1">
                {new Date(conv.createdAt).toLocaleDateString('zh-CN')} · {conv.messages.length} 条消息
              </p>
            </button>
          ))}
        </div>

        {/* Detail */}
        <div className="lg:col-span-2">
          {selected ? (
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-gray-900">{selected.visitorName}</h2>
                  <p className="text-xs text-gray-400">
                    {new Date(selected.createdAt).toLocaleString('zh-CN')}
                    {selected.resolved && ' · 已处理'}
                  </p>
                </div>
                <div className="flex gap-2">
                  {!selected.resolved && (
                    <button
                      onClick={() => handleResolve(selected.id)}
                      className="px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                    >
                      标记已处理
                    </button>
                  )}
                  <button
                    onClick={() => setDeleting(selected.id)}
                    className="px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    删除
                  </button>
                </div>
              </div>

              <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4">
                {selected.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] px-4 py-3 rounded-xl text-sm ${
                        msg.role === 'user'
                          ? 'bg-blue-600 text-white rounded-br-md'
                          : 'bg-gray-100 text-gray-900 rounded-bl-md'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      <p
                        className={`text-xs mt-1 ${
                          msg.role === 'user' ? 'text-blue-200' : 'text-gray-400'
                        }`}
                      >
                        {new Date(msg.timestamp).toLocaleTimeString('zh-CN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <p className="text-4xl mb-3">💬</p>
              <p className="text-sm text-gray-400">请选择左侧的对话记录查看详情</p>
            </div>
          )}
        </div>
      </div>

      {/* Delete confirmation */}
      {deleting && (
        <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">确认删除</h3>
            <p className="text-sm text-gray-500 mb-6">删除后无法恢复，确定要删除这条对话吗？</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleting(null)}
                className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => handleDelete(deleting)}
                className="px-4 py-2 text-sm text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
