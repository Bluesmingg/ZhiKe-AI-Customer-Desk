import { useState } from 'react'
import { getSettings, updateSettings } from '../../store'
import type { AppSettings } from '../../types'

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(() => getSettings())
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const handleSave = () => {
    setSaving(true)
    const safeSettings = { ...settings, apiKey: '' }
    updateSettings(safeSettings)
    setSettings(safeSettings)
    setSaving(false)
    showToast('设置已保存，真实 API Key 不会存入浏览器')
  }

  const handleChange = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div>
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg text-sm animate-fade-in">
          {toast}
        </div>
      )}

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">系统设置</h1>
        <p className="text-sm text-gray-500 mt-1">配置 AI 客服的基础信息和演示行为</p>
      </div>

      <div className="space-y-6 max-w-2xl">
        <section className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">企业信息</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">企业名称</label>
              <input
                type="text"
                value={settings.businessName}
                onChange={(e) => handleChange('businessName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">企业描述</label>
              <textarea
                value={settings.businessDescription}
                onChange={(e) => handleChange('businessDescription', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              />
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">AI 行为配置</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">欢迎语</label>
              <input
                type="text"
                value={settings.welcomeMessage}
                onChange={(e) => handleChange('welcomeMessage', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">未匹配回答</label>
              <textarea
                value={settings.fallbackMessage}
                onChange={(e) => handleChange('fallbackMessage', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">收集线索的对话轮次</label>
              <input
                type="number"
                min={1}
                max={10}
                value={settings.collectLeadAfterMessages}
                onChange={(e) =>
                  handleChange('collectLeadAfterMessages', Math.max(1, parseInt(e.target.value) || 3))
                }
                className="w-32 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-400 mt-1">访客发送多少条消息后开始收集联系方式</p>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">AI 接口配置</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">API 提供商</label>
              <select
                value={settings.apiProvider}
                onChange={(e) =>
                  handleChange('apiProvider', e.target.value as AppSettings['apiProvider'])
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="mock">模拟引擎（内置，无需 API Key）</option>
                <option value="openai">OpenAI（演示占位）</option>
                <option value="deepseek">DeepSeek（演示占位）</option>
              </select>
            </div>
            {settings.apiProvider !== 'mock' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">API Key（演示占位）</label>
                  <input
                    type="password"
                    value={settings.apiKey}
                    onChange={(e) => handleChange('apiKey', e.target.value)}
                    placeholder="不要输入真实生产 Key"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-400 mt-1">保存设置时会清空此字段，不会持久化真实密钥。</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">API Base URL</label>
                  <input
                    type="text"
                    value={settings.apiBaseUrl}
                    onChange={(e) => handleChange('apiBaseUrl', e.target.value)}
                    placeholder="https://api.openai.com/v1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-400 mt-1">仅用于展示未来集成位置，当前 Demo 仍使用本地模拟 AI。</p>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg text-xs text-yellow-800">
                  ⚠️ 请勿输入真实生产 API Key。当前 Demo 默认使用本地模拟 AI；生产环境应通过后端代理保存密钥并调用模型服务。
                </div>
              </>
            )}
          </div>
        </section>

        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {saving ? '保存中...' : '保存设置'}
          </button>
        </div>
      </div>
    </div>
  )
}
