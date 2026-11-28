import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import PublicLayout from './layouts/PublicLayout';
import BatchesPage from './pages/admin/BatchesPage';
import BatchDetailPage from './pages/admin/BatchDetailPage';
import ChangePasswordPage from './pages/admin/ChangePasswordPage';
import DashboardPage from './pages/admin/DashboardPage';
import FileManagerPage from './pages/admin/FileManagerPage';
import LoginPage from './pages/admin/LoginPage';
import ModuleDetailPage from './pages/admin/ModuleDetailPage';
import ModulesPage from './pages/admin/ModulesPage';
import ResourceFormPage from './pages/admin/ResourceFormPage';
import ResourcesPage from './pages/admin/ResourcesPage';
import SettingsPage from './pages/admin/SettingsPage';
import TextResourcesPage from './pages/admin/TextResourcesPage';
import BatchPage from './pages/public/BatchPage';
import HomePage from './pages/public/HomePage';
import ModulePage from './pages/public/ModulePage';
import ResourcePage from './pages/public/ResourcePage';
import AboutPage from './pages/public/AboutPage';
import ExplorePage from './pages/public/ExplorePage';
import LinksPage from './pages/public/LinksPage';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/links" element={<LinksPage />} />
        <Route path="/batches/:batchId" element={<BatchPage />} />
        <Route path="/modules/:moduleId" element={<ModulePage />} />
        <Route path="/resources/:resourceId" element={<ResourcePage />} />
      </Route>

      <Route path="/admin/login" element={<LoginPage />} />
      <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="change-password" element={<ChangePasswordPage />} />
        <Route path="batches" element={<BatchesPage />} />
        <Route path="batches/:batchId" element={<BatchDetailPage />} />
        <Route path="modules" element={<ModulesPage />} />
        <Route path="modules/:moduleId" element={<ModuleDetailPage />} />
        <Route path="resources" element={<ResourcesPage />} />
        <Route path="resources/new" element={<ResourceFormPage />} />
        <Route path="resources/:resourceId/edit" element={<ResourceFormPage />} />
        <Route path="files" element={<FileManagerPage />} />
        <Route path="text-resources" element={<TextResourcesPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
