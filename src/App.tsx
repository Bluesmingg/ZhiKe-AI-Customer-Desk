import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import AdminDashboard from './pages/admin/Dashboard'
import KnowledgePage from './pages/admin/Knowledge'
import ConversationsPage from './pages/admin/Conversations'
import LeadsPage from './pages/admin/Leads'
import SettingsPage from './pages/admin/Settings'
import AdminLayout from './components/AdminLayout'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route
          path="/admin"
          element={
            <AdminLayout>
              <AdminDashboard />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/knowledge"
          element={
            <AdminLayout>
              <KnowledgePage />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/conversations"
          element={
            <AdminLayout>
              <ConversationsPage />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/leads"
          element={
            <AdminLayout>
              <LeadsPage />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <AdminLayout>
              <SettingsPage />
            </AdminLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
