import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { ProtectedRoute, PublicOnlyRoute } from '@/components/RouteGuards';

import LoginPage from '@/pages/LoginPage';
import SignupPage from '@/pages/SignupPage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';
import DashboardPage from '@/pages/DashboardPage';
import OrdersPage from '@/pages/OrdersPage';
import QuailsPage from '@/pages/QuailsPage';
import FeedsPage from '@/pages/FeedsPage';
import ExpensesPage from '@/pages/ExpensesPage';
import UsersPage from './pages/UsersPage';
import OAuthAuthorizePage from '@/pages/OAuthAuthorizePage';
import McpConnectPage from '@/pages/McpConnectPage';
import LabelsPage from '@/pages/LabelsPage';
import LabelCreatePage from '@/pages/LabelCreatePage';
import LabelEditorPage from '@/pages/LabelEditorPage';
import ProductsPage from '@/pages/ProductsPage';
import ProductDetailPage from '@/pages/ProductDetailPage';
import EntityDetailPage from '@/pages/EntityDetailPage';
import BrandsPage from '@/pages/BrandsPage';
import TemplatesPage from '@/pages/TemplatesPage';
import SettingsPage from '@/pages/SettingsPage';
import AdminPage from '@/pages/AdminPage';

export default function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="poongodi-farm-products-theme">
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Authenticated Admin only routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/quails" element={<QuailsPage />} />
              <Route path="/quails/:id" element={<EntityDetailPage kind="quails" />} />
              <Route path="/quails/:id/edit" element={<EntityDetailPage kind="quails" />} />
              <Route path="/feeds" element={<FeedsPage />} />
              <Route path="/feeds/:id" element={<EntityDetailPage kind="feeds" />} />
              <Route path="/feeds/:id/edit" element={<EntityDetailPage kind="feeds" />} />
              <Route path="/expenses" element={<ExpensesPage />} />
              <Route path="/expenses/:id" element={<EntityDetailPage kind="expenses" />} />
              <Route path="/expenses/:id/edit" element={<EntityDetailPage kind="expenses" />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/orders/:id" element={<EntityDetailPage kind="orders" />} />
              <Route path="/orders/:id/edit" element={<EntityDetailPage kind="orders" />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/mcp-connect" element={<McpConnectPage />} />
              <Route path="/labels" element={<LabelsPage />} />
              <Route path="/labels/new" element={<LabelCreatePage />} />
              <Route path="/labels/:id/edit" element={<LabelEditorPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/new" element={<ProductDetailPage />} />
              <Route path="/products/:id" element={<ProductDetailPage />} />
              <Route path="/products/:id/edit" element={<ProductDetailPage />} />
              <Route path="/brands" element={<BrandsPage />} />
              <Route path="/templates" element={<TemplatesPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Route>

            {/* Unauthenticated / Guest only */}
            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
            </Route>

            {/* OAuth Consent Route (for Claude, ChatGPT, Gemini MCP) */}
            <Route path="/oauth/authorize" element={<OAuthAuthorizePage />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
