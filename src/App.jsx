import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './components/Login';
import ProtectedRoute from './components/ProtectedRoute';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import DashboardLayout from './components/dashboard/DashboardLayout';
import DashboardHome from './components/dashboard/DashboardHome';
import ProductsPage from './components/dashboard/ProductsPage';
import ProductForm from './components/dashboard/ProductForm';
import CategoriesPage from './components/dashboard/CategoriesPage';
import CategoryForm from './components/dashboard/CategoryForm';
import OrdersPage from './components/dashboard/OrdersPage';
import OrderDetailPage from './components/dashboard/OrderDetailPage';
import UsersPage from './components/dashboard/UsersPage';
import UserDetailPage from './components/dashboard/UserDetailPage';
import CreateUserPage from './components/dashboard/CreateUserPage';
import ShopsPage from './components/dashboard/ShopsPage';
import ShopDetailPage from './components/dashboard/ShopDetailPage';
import ShopForm from './components/dashboard/ShopForm';
import InventoryPage from './components/dashboard/InventoryPage';
import StockMovementHistory from './components/dashboard/StockMovementHistory';
import IntegrationsPage from './components/dashboard/IntegrationsPage';
import ReturnsPage from './components/dashboard/ReturnsPage';
import ReturnDetailPage from './components/dashboard/ReturnDetailPage';
import ReportsPage from './components/dashboard/ReportsPage';
import PromotionsPage from './components/dashboard/PromotionsPage';
import PromotionForm from './components/dashboard/PromotionForm';
import PromotionDetailPage from './components/dashboard/PromotionDetailPage';
import MediaLibrary from './components/dashboard/MediaLibrary';
import ImageMigrationTool from './components/dashboard/ImageMigrationTool';
import DeliveriesPage from './components/dashboard/DeliveriesPage';
import PaymentsPage from './components/dashboard/PaymentsPage';

const App = () => {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHome />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/edit/:id" element={<ProductForm />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="categories/new" element={<CategoryForm />} />
          <Route path="categories/edit/:id" element={<CategoryForm />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:id" element={<OrderDetailPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="users/create" element={<CreateUserPage />} />
          <Route path="users/:userId" element={<UserDetailPage />} />
          <Route path="shops" element={<ShopsPage />} />
          <Route path="shops/new" element={<ShopForm />} />
          <Route path="shops/edit/:id" element={<ShopForm />} />
          <Route path="shops/:id" element={<ShopDetailPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="inventory/:id/movements" element={<StockMovementHistory />} />
          <Route path="deliveries" element={<DeliveriesPage />} />
          <Route path="integrations" element={<IntegrationsPage />} />
          <Route path="returns" element={<ReturnsPage />} />
          <Route path="returns/:returnId" element={<ReturnDetailPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="promotions" element={<PromotionsPage />} />
          <Route path="promotions/new" element={<PromotionForm />} />
          <Route path="promotions/edit/:id" element={<PromotionForm />} />
          <Route path="promotions/:id" element={<PromotionDetailPage />} />
          <Route path="media" element={<MediaLibrary />} />
          <Route path="image-migration" element={<ImageMigrationTool />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </>
  );
};

export default App;
