import { useState } from 'react'
import { getLeads, updateLeadStatus, updateLead, deleteLead } from '../../store'
import { generateFollowUp } from '../../ai/engine'
import type { Lead, LeadStatus, LeadIntent } from '../../types'

const statusLabels: Record<LeadStatus, string> = {
  new: '新线索',
  contacted: '已联系',
  qualified: '已转化',
  lost: '已流失',
}

const statusColors: Record<LeadStatus, string> = {
  new: 'bg-blue-100 text-blue-800',
  contacted: 'bg-yellow-100 text-yellow-800',
  qualified: 'bg-green-100 text-green-800',
  lost: 'bg-gray-100 text-gray-500',
}

const intentConfig: Record<LeadIntent, { label: string; color: string }> = {
  high: { label: '高意向', color: 'bg-red-100 text-red-700' },
  medium: { label: '中意向', color: 'bg-yellow-100 text-yellow-700' },
  low: { label: '低意向', color: 'bg-gray-100 text-gray-500' },
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>(() => getLeads())
  const [selected, setSelected] = useState<Lead | null>(null)
  const [filter, setFilter] = useState<LeadStatus | 'all'>('all')
  const [deleting, setDeleting] = useState<string | null>(null)
  const [editingNotes, setEditingNotes] = useState(false)
  const [notesValue, setNotesValue] = useState('')
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const filtered =
    filter === 'all' ? leads : leads.filter((l) => l.status === filter)

  const sorted = [...filtered].sort((a, b) => b.updatedAt - a.updatedAt)

  const handleStatusChange = (id: string, status: LeadStatus) => {
    updateLeadStatus(id, status)
    setLeads(getLeads())
    if (selected?.id === id) {
      const updated = getLeads().find((l) => l.id === id)
      if (updated) setSelected(updated)
    }
    showToast(`状态已更新为「${statusLabels[status]}」`)
  }

  const handleRegenerateSuggestion = (lead: Lead) => {
    if (selected) {
      const suggestion = generateFollowUp(lead)
      updateLead(lead.id, { followUpSuggestion: suggestion })
      const updated = getLeads().find((l) => l.id === lead.id)
      if (updated) setSelected(updated)
      setLeads(getLeads())
      showToast('已生成新的跟进建议')
    }
  }

  const handleSaveNotes = () => {
    if (!selected) return
    updateLead(selected.id, { notes: notesValue })
    const updated = getLeads().find((l) => l.id === selected.id)
    if (updated) setSelected(updated)
    setLeads(getLeads())
    setEditingNotes(false)
    showToast('备注已保存')
  }

  const handleDelete = (id: string) => {
    deleteLead(id)
    setLeads(getLeads())
    if (selected?.id === id) setSelected(null)
    setDeleting(null)
    showToast('已删除')
  }

  const handleSelect = (lead: Lead) => {
    setSelected(lead)
    setNotesValue(lead.notes)
    setEditingNotes(false)
  }

  return (
    <div>
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg text-sm animate-fade-in">
          {toast}
        </div>
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">线索管理</h1>
        <p className="text-sm text-gray-500 mt-1">
          跟进和转化潜在客户 · 共 {leads.length} 条线索
        </p>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-4 overflow-x-auto">
        {(['all', 'new', 'contacted', 'qualified', 'lost'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-sm rounded-lg whitespace-nowrap font-medium transition-colors ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {f === 'all' ? '全部' : statusLabels[f]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* List */}
        <div className="lg:col-span-1 bg-white rounded-xl border border-gray-200 divide-y divide-gray-100 overflow-hidden max-h-[70vh] overflow-y-auto">
          {sorted.length === 0 && (
            <div className="p-6 text-center text-sm text-gray-400">暂无线索</div>
          )}
          {sorted.map((lead) => (
            <button
              key={lead.id}
              onClick={() => handleSelect(lead)}
              className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${
                selected?.id === lead.id ? 'bg-blue-50 border-l-2 border-blue-500' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-900">{lead.name}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${statusColors[lead.status]}`}
                >
                  {statusLabels[lead.status]}
                </span>
              </div>
              <p className="text-xs text-gray-400">{lead.phone}</p>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={`px-1.5 py-0.5 rounded text-xs font-medium ${intentConfig[lead.intent].color}`}
                >
                  {intentConfig[lead.intent].label}
                </span>
                <span className="text-xs text-gray-300">
                  {new Date(lead.createdAt).toLocaleDateString('zh-CN')}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Detail */}
        <div className="lg:col-span-2">
          {selected ? (
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-lg font-semibold text-gray-900">{selected.name}</h2>
                  <button
                    onClick={() => setDeleting(selected.id)}
                    className="text-xs text-red-500 hover:text-red-700"
                  >
                    删除
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[selected.status]}`}
                  >
                    {statusLabels[selected.status]}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${intentConfig[selected.intent].color}`}
                  >
                    {intentConfig[selected.intent].label}
                  </span>
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded-full">
                    来源: {selected.source}
                  </span>
                </div>
              </div>

              <div className="px-6 py-4 space-y-4">
                {/* Contact info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-400 mb-1">邮箱</p>
                    <p className="text-sm text-gray-900">{selected.email || '未提供'}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-400 mb-1">电话</p>
                    <p className="text-sm text-gray-900">{selected.phone || '未提供'}</p>
                  </div>
                </div>

                {/* Status update */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">更新状态</p>
                  <div className="flex gap-2 flex-wrap">
                    {(['new', 'contacted', 'qualified', 'lost'] as LeadStatus[]).map((s) => (
                      <button
                        key={s}
                        onClick={() => handleStatusChange(selected.id, s)}
                        disabled={selected.status === s}
                        className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                          selected.status === s
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {s === 'new'
                          ? '标记为新'
                          : s === 'contacted'
                            ? '标记已联系'
                            : s === 'qualified'
                              ? '标记已转化'
                              : '标记已流失'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Follow-up suggestion */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-gray-700">跟进建议</p>
                    <button
                      onClick={() => handleRegenerateSuggestion(selected)}
                      className="text-xs text-blue-600 hover:text-blue-700"
                    >
                      重新生成
                    </button>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-900">{selected.followUpSuggestion}</p>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">跟进备注</p>
                  {editingNotes ? (
                    <div className="space-y-2">
                      <textarea
                        value={notesValue}
                        onChange={(e) => setNotesValue(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                        placeholder="记录跟进情况..."
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={handleSaveNotes}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                        >
                          保存
                        </button>
                        <button
                          onClick={() => {
                            setEditingNotes(false)
                            setNotesValue(selected.notes)
                          }}
                          className="px-3 py-1.5 text-xs text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                        >
                          取消
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => setEditingNotes(true)}
                      className="p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-gray-300 transition-colors min-h-[60px]"
                    >
                      {selected.notes ? (
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">{selected.notes}</p>
                      ) : (
                        <p className="text-sm text-gray-400">点击添加备注...</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Timeline */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">时间线</p>
                  <div className="space-y-2 text-xs text-gray-400">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                      创建: {new Date(selected.createdAt).toLocaleString('zh-CN')}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-gray-300" />
                      最近更新: {new Date(selected.updatedAt).toLocaleString('zh-CN')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <p className="text-4xl mb-3">🎯</p>
              <p className="text-sm text-gray-400">请选择左侧的线索查看详情</p>
            </div>
          )}
        </div>
      </div>

      {/* Delete confirmation */}
      {deleting && (
        <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">确认删除</h3>
            <p className="text-sm text-gray-500 mb-6">删除后无法恢复，确定要删除这条线索吗？</p>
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
