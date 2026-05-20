import { useState } from 'react'
import {
  getKnowledgeEntries,
  addKnowledgeEntry,
  updateKnowledgeEntry,
  deleteKnowledgeEntry,
} from '../../store'
import type { KnowledgeEntry } from '../../types'

const categories = ['公司介绍', '价格', '开发流程', '售后', '案例', '联系', '其他']

export default function KnowledgePage() {
  const [entries, setEntries] = useState<KnowledgeEntry[]>(() => getKnowledgeEntries())
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<KnowledgeEntry | null>(null)
  const [form, setForm] = useState({
    question: '',
    answer: '',
    category: '其他',
    keywords: '',
  })
  const [deleting, setDeleting] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const filtered = search
    ? entries.filter(
        (e) =>
          e.question.toLowerCase().includes(search.toLowerCase()) ||
          e.answer.toLowerCase().includes(search.toLowerCase()) ||
          e.keywords.some((k) => k.includes(search.toLowerCase()))
      )
    : entries

  const resetForm = () => {
    setForm({ question: '', answer: '', category: '其他', keywords: '' })
    setEditing(null)
    setShowForm(false)
  }

  const handleEdit = (entry: KnowledgeEntry) => {
    setForm({
      question: entry.question,
      answer: entry.answer,
      category: entry.category,
      keywords: entry.keywords.join(', '),
    })
    setEditing(entry)
    setShowForm(true)
  }

  const handleSubmit = () => {
    if (!form.question.trim() || !form.answer.trim()) {
      showToast('请填写问题和答案')
      return
    }
    const keywords = form.keywords
      ? form.keywords.split(/[,，、\s]+/).filter(Boolean)
      : []

    if (editing) {
      updateKnowledgeEntry(editing.id, {
        question: form.question.trim(),
        answer: form.answer.trim(),
        category: form.category,
        keywords,
      })
      showToast('已更新')
    } else {
      addKnowledgeEntry({
        question: form.question.trim(),
        answer: form.answer.trim(),
        category: form.category,
        keywords,
      })
      showToast('已添加')
    }
    setEntries(getKnowledgeEntries())
    resetForm()
  }

  const handleDelete = (id: string) => {
    deleteKnowledgeEntry(id)
    setEntries(getKnowledgeEntries())
    setDeleting(null)
    showToast('已删除')
  }

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg text-sm animate-fade-in">
          {toast}
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">知识库管理</h1>
          <p className="text-sm text-gray-500 mt-1">
            管理 AI 客服的回答内容 · 共 {entries.length} 条
          </p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          + 新增条目
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            {editing ? '编辑知识条目' : '新增知识条目'}
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">问题</label>
              <input
                type="text"
                value={form.question}
                onChange={(e) => setForm({ ...form, question: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="访客可能会问什么问题？"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">答案</label>
              <textarea
                value={form.answer}
                onChange={(e) => setForm({ ...form, answer: e.target.value })}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
                placeholder="AI 应该如何回答？支持换行"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  关键词 <span className="text-gray-400 font-normal">(用逗号分隔)</span>
                </label>
                <input
                  type="text"
                  value={form.keywords}
                  onChange={(e) => setForm({ ...form, keywords: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="价格, 费用, 多少钱"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSubmit}
                className="px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                {editing ? '保存修改' : '添加'}
              </button>
              <button
                onClick={resetForm}
                className="px-5 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索知识库..."
          className="w-full md:w-80 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* List */}
      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        {filtered.length === 0 && (
          <div className="px-6 py-12 text-center">
            <p className="text-3xl mb-3">📚</p>
            <p className="text-sm text-gray-500">
              {entries.length === 0 ? '知识库为空，点击上方按钮添加第一条知识条目' : '未找到匹配的知识条目'}
            </p>
          </div>
        )}
        {filtered.map((entry) => (
          <div key={entry.id} className="px-6 py-4 hover:bg-gray-50">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-full font-medium">
                    {entry.category}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(entry.updatedAt).toLocaleDateString('zh-CN')}
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-900 mb-1">{entry.question}</p>
                <p className="text-sm text-gray-500 line-clamp-2">{entry.answer}</p>
                {entry.keywords.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {entry.keywords.map((kw, i) => (
                      <span key={i} className="px-1.5 py-0.5 bg-gray-100 text-gray-500 text-xs rounded">
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => handleEdit(entry)}
                  className="px-3 py-1 text-xs text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                >
                  编辑
                </button>
                <button
                  onClick={() => setDeleting(entry.id)}
                  className="px-3 py-1 text-xs text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                >
                  删除
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Delete confirmation */}
      {deleting && (
        <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">确认删除</h3>
            <p className="text-sm text-gray-500 mb-6">删除后无法恢复，确定要删除这条知识条目吗？</p>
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
