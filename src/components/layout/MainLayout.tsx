import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Truck, 
  Fuel, 
  DollarSign, 
  Wallet, 
  FileText, 
  LogOut,
  LayoutDashboard,
  Menu,
  X
} from 'lucide-react';

export const MainLayout: React.FC = () => {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const navItems = [
    {
      module: 'Vận hành',
      items: [
        { name: 'Tổng quan', path: '/', icon: <LayoutDashboard className="w-5 h-5" /> },
        { name: 'Quản lý Xe', path: '/operations/trucks', icon: <Truck className="w-5 h-5" /> },
        { name: 'Nhiên liệu', path: '/operations/fuel', icon: <Fuel className="w-5 h-5" /> },
      ]
    },
    {
      module: 'Tài chính',
      items: [
        { name: 'Tổng quan Tài chính', path: '/finance', icon: <DollarSign className="w-5 h-5" /> },
        { name: 'Công nợ (AR)', path: '/finance/ar', icon: <FileText className="w-5 h-5" /> },
        { name: 'Tạm ứng & Hoàn ứng', path: '/finance/advances', icon: <Wallet className="w-5 h-5" /> },
      ]
    }
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-md bg-white shadow-sm border border-slate-200 text-slate-600"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-40
        w-64 bg-white border-r border-slate-200 shadow-sm
        transform transition-transform duration-300 ease-in-out
        flex flex-col
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b border-slate-200">
          <h1 className="text-xl font-bold text-indigo-600 flex items-center">
            <Truck className="w-6 h-6 mr-2" />
            SaaS Logistics
          </h1>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          {navItems.map((group, idx) => (
            <div key={idx} className="mb-6 px-4">
              <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-2">
                {group.module}
              </h2>
              <ul className="space-y-1">
                {group.items.map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={({ isActive }) => `
                        flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors
                        ${isActive 
                          ? 'bg-indigo-50 text-indigo-700' 
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }
                      `}
                    >
                      <span className="mr-3">{item.icon}</span>
                      {item.name}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center justify-between px-2 mb-4">
            <div className="text-sm truncate">
              <p className="font-medium text-slate-900 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          <Outlet />
        </div>
      </main>

      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};
