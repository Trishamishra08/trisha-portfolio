import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router'
import { AuthProvider, useAuth } from './controllers/useAuth.jsx'
import { MediaProvider } from './controllers/useMedia.jsx'
import { ToastProvider } from './controllers/useToast.jsx'
import AdminLayout from './views/layouts/AdminLayout.jsx'
import Toasts from './views/components/Toasts.jsx'
import { Spinner } from './views/components/ui.jsx'
import LoginPage from './views/pages/LoginPage.jsx'
import DashboardPage from './views/pages/DashboardPage.jsx'
import SettingsPage from './views/pages/SettingsPage.jsx'
import SectionsPage from './views/pages/SectionsPage.jsx'
import SectionEditPage from './views/pages/SectionEditPage.jsx'
import CollectionPage from './views/pages/CollectionPage.jsx'
import CollectionEditPage from './views/pages/CollectionEditPage.jsx'
import MediaPage from './views/pages/MediaPage.jsx'
import MessagesPage from './views/pages/MessagesPage.jsx'
import RevisionsPage from './views/pages/RevisionsPage.jsx'
import NotFoundPage from './views/pages/NotFoundPage.jsx'

/** Only signed-in admins get past this point; the media library loads once for all pages. */
function RequireAuth() {
  const { status } = useAuth()
  if (status === 'checking') return <div className="grid min-h-screen place-items-center"><Spinner label="Checking your session…" /></div>
  if (status === 'signed-out') return <Navigate to="/login" replace />
  return (
    <MediaProvider>
      <Outlet />
    </MediaProvider>
  )
}

export default function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter basename={basename}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<RequireAuth />}>
              <Route element={<AdminLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="sections" element={<SectionsPage />} />
                <Route path="sections/:key" element={<SectionEditPage />} />
                <Route path="collections/:name" element={<CollectionPage />} />
                <Route path="collections/:name/:id" element={<CollectionEditPage />} />
                <Route path="media" element={<MediaPage />} />
                <Route path="messages" element={<MessagesPage />} />
                <Route path="revisions" element={<RevisionsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
        <Toasts />
      </AuthProvider>
    </ToastProvider>
  )
}
