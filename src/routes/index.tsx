import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { FinanceDashboard } from '../modules/finance/pages/FinanceDashboard';
import Login from '../components/Login';

// Placeholder components for other routes
const OperationsDashboard = () => <div className="p-8"><h1 className="text-2xl font-bold">Tổng quan Vận hành</h1></div>;
const TrucksManager = () => <div className="p-8"><h1 className="text-2xl font-bold">Quản lý Xe</h1></div>;
const FuelManager = () => <div className="p-8"><h1 className="text-2xl font-bold">Quản lý Nhiên liệu</h1></div>;
const ARManager = () => <div className="p-8"><h1 className="text-2xl font-bold">Quản lý Công nợ (AR)</h1></div>;
const AdvancesManager = () => <div className="p-8"><h1 className="text-2xl font-bold">Tạm ứng & Hoàn ứng</h1></div>;

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <MainLayout />,
        children: [
          {
            index: true,
            element: <OperationsDashboard />,
          },
          {
            path: 'operations',
            children: [
              {
                path: 'trucks',
                element: <TrucksManager />,
              },
              {
                path: 'fuel',
                element: <FuelManager />,
              },
            ],
          },
          {
            path: 'finance',
            children: [
              {
                index: true,
                element: <FinanceDashboard />,
              },
              {
                path: 'ar',
                element: <ARManager />,
              },
              {
                path: 'advances',
                element: <AdvancesManager />,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
