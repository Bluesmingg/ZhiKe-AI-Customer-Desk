import { useNavigate, useLocation } from 'react-router-dom'
import type { PageTab } from '../types'

const navItems: { tab: PageTab; label: string; icon: string; path: string }[] = [
  { tab: 'dashboard', label: '工作台', icon: '📊', path: '/admin' },
  { tab: 'knowledge', label: '知识库', icon: '📚', path: '/admin/knowledge' },
  { tab: 'conversations', label: '对话记录', icon: '💬', path: '/admin/conversations' },
  { tab: 'leads', label: '线索管理', icon: '🎯', path: '/admin/leads' },
  { tab: 'settings', label: '系统设置', icon: '⚙️', path: '/admin/settings' },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="hidden md:flex md:flex-col w-64 bg-white border-r border-gray-200">
        <div className="flex items-center gap-2 px-6 py-5 border-b border-gray-100">
          <span className="text-2xl">🤖</span>
          <div>
            <h1 className="text-base font-bold text-gray-900">AI客服管理</h1>
            <p className="text-xs text-gray-400">智能客户服务系统</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const active = location.pathname === item.path
            return (
              <button
                key={item.tab}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="px-4 py-4 border-t border-gray-100">
          <button
            onClick={() => navigate('/')}
            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <span>←</span>
            返回演示页面
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-30 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">🤖</span>
          <span className="font-bold text-sm">AI客服管理</span>
        </div>
        <div className="flex gap-1">
          {navItems.map((item) => {
            const active = location.pathname === item.path
            return (
              <button
                key={item.tab}
                onClick={() => navigate(item.path)}
                className={`px-2 py-1 rounded text-xs ${
                  active ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-500'
                }`}
              >
                {item.icon}
              </button>
            )
          })}
          <button
            onClick={() => navigate('/')}
            className="px-2 py-1 rounded text-xs text-gray-400 hover:text-gray-600"
          >
            ←
          </button>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto md:pt-0 pt-14">
        <div className="p-4 md:p-6 lg:p-8 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
