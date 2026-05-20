import { getKnowledgeEntries, getConversations, getLeads, getSettings } from '../../store'
import { useNavigate } from 'react-router-dom'

const statusColors: Record<string, string> = {
  new: 'bg-blue-100 text-blue-800',
  contacted: 'bg-yellow-100 text-yellow-800',
  qualified: 'bg-green-100 text-green-800',
  lost: 'bg-gray-100 text-gray-500',
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const knowledge = getKnowledgeEntries()
  const conversations = getConversations()
  const leads = getLeads()
  const settings = getSettings()

  const unresolved = conversations.filter((c) => !c.resolved).length
  const newLeads = leads.filter((l) => l.status === 'new').length
  const highIntent = leads.filter((l) => l.intent === 'high').length

  const today = new Date()
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  const todayConversations = conversations.filter((c) => c.createdAt >= todayStart).length
  const todayLeads = leads.filter((l) => l.createdAt >= todayStart).length

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">工作台</h1>
          <p className="text-sm text-gray-500 mt-1">
            {settings.businessName} · 实时运营概览
          </p>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="知识库条目"
          value={knowledge.length}
          icon="📚"
          color="bg-blue-500"
          onClick={() => navigate('/admin/knowledge')}
        />
        <StatCard
          label="未解决对话"
          value={unresolved}
          icon="💬"
          color="bg-yellow-500"
          onClick={() => navigate('/admin/conversations')}
        />
        <StatCard
          label="新线索"
          value={newLeads}
          icon="🎯"
          color="bg-green-500"
          onClick={() => navigate('/admin/leads')}
        />
        <StatCard
          label="高意向客户"
          value={highIntent}
          icon="🔥"
          color="bg-red-500"
          onClick={() => navigate('/admin/leads')}
        />
      </div>

      {/* Today stats */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <h2 className="text-base font-semibold text-gray-900 mb-3">今日概览</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <span className="text-2xl">💬</span>
            <div>
              <p className="text-gray-500">今日对话</p>
              <p className="text-xl font-bold text-gray-900">{todayConversations}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <span className="text-2xl">📋</span>
            <div>
              <p className="text-gray-500">今日新增线索</p>
              <p className="text-xl font-bold text-gray-900">{todayLeads}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent leads */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">最新线索</h2>
          <button
            onClick={() => navigate('/admin/leads')}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            查看全部 →
          </button>
        </div>
        <div className="divide-y divide-gray-100">
          {leads.slice(0, 5).map((lead) => (
            <div key={lead.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm font-medium text-blue-700">
                  {lead.name.slice(0, 1)}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{lead.name}</p>
                  <p className="text-xs text-gray-400">{lead.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <IntentBadge intent={lead.intent} />
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[lead.status] || ''}`}>
                  {statusLabels[lead.status]}
                </span>
              </div>
            </div>
          ))}
          {leads.length === 0 && (
            <div className="px-6 py-8 text-center text-sm text-gray-400">
              暂无线索数据
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  icon,
  color,
  onClick,
}: {
  label: string
  value: number
  icon: string
  color: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 text-left hover:shadow-sm transition-shadow"
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        <div className={`w-2 h-2 rounded-full ${color}`} />
      </div>
      <p className="text-2xl md:text-3xl font-bold text-gray-900">{value}</p>
      <p className="text-xs md:text-sm text-gray-500 mt-1">{label}</p>
    </button>
  )
}

const statusLabels: Record<string, string> = {
  new: '新线索',
  contacted: '已联系',
  qualified: '已转化',
  lost: '已流失',
}

function IntentBadge({ intent }: { intent: string }) {
  const config: Record<string, { label: string; color: string }> = {
    high: { label: '高意向', color: 'bg-red-100 text-red-700' },
    medium: { label: '中意向', color: 'bg-yellow-100 text-yellow-700' },
    low: { label: '低意向', color: 'bg-gray-100 text-gray-500' },
  }
  const c = config[intent] || config.low
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c.color}`}>
      {c.label}
    </span>
  )
}
