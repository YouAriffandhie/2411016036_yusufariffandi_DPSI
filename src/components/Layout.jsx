import { useState, useEffect, useCallback } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { ShoppingCart, Package, CalendarDays, TrendingUp, LogOut, Menu, ChevronLeft, User, ChevronDown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const NAV_ITEMS = [
  { to: '/transaksi', icon: ShoppingCart, label: 'Transaksi' },
  { to: '/stok', icon: Package, label: 'Kelola Stok' },
  { to: '/laporan/harian', icon: CalendarDays, label: 'Laporan Harian' },
  { to: '/laporan/bulanan', icon: TrendingUp, label: 'Laporan Bulanan' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(() => sessionStorage.getItem('sidebar_collapsed') === 'true');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const handler = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) setMobileOpen(false);
    };
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const toggleCollapse = useCallback(() => {
    setCollapsed(c => {
      const next = !c;
      sessionStorage.setItem('sidebar_collapsed', next);
      return next;
    });
  }, []);

  const handleLogout = useCallback(() => {
    logout();
    navigate('/login');
  }, [logout, navigate]);

  const sidebarWidth = collapsed ? 'w-20' : 'w-[260px]';

  const sidebarContent = (
    <>
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-200 shrink-0">
        <h1 className={`font-bold text-primary flex items-center gap-2.5 overflow-hidden whitespace-nowrap ${collapsed ? 'justify-center' : ''}`}>
          <span className="w-8 h-8 bg-primary text-white rounded-lg flex items-center justify-center text-base shrink-0">K</span>
          {!collapsed && <span className="brand-text">Kasir Toko</span>}
        </h1>
        {!collapsed && (
          <button onClick={toggleCollapse} className="w-7 h-7 flex items-center justify-center border border-slate-200 rounded-md text-slate-400 hover:bg-primary-light hover:text-primary shrink-0">
            <ChevronLeft size={16} />
          </button>
        )}
      </div>
      <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/transaksi'}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-5 py-3 text-sm font-medium transition-colors whitespace-nowrap overflow-hidden
              ${collapsed ? 'justify-center px-0' : ''}
              ${isActive ? 'bg-primary-light text-primary font-semibold' : 'text-slate-400 hover:bg-primary-light hover:text-primary'}`
            }
          >
            <item.icon size={20} className="shrink-0" />
            {!collapsed && <span className="overflow-hidden text-ellipsis">{item.label}</span>}
          </NavLink>
        ))}
      </nav>
    </>
  );

  return (
    <div className="min-h-screen flex">
      {/* Sidebar - desktop */}
      <aside
        className={`fixed top-0 left-0 bottom-0 bg-white border-r border-slate-200 z-[38] flex flex-col shadow-md transition-all duration-250
          ${isMobile ? 'hidden' : sidebarWidth}`}
      >
        {sidebarContent}
      </aside>

      {/* Sidebar - mobile overlay */}
      {isMobile && mobileOpen && (
        <div className="fixed inset-0 z-40">
          <div className="fixed inset-0 bg-slate-900/30" onClick={() => setMobileOpen(false)} />
          <aside className="fixed top-0 left-0 bottom-0 w-[260px] bg-white border-r border-slate-200 z-[38] flex flex-col shadow-md">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Topbar */}
      <header className={`fixed top-0 right-0 h-14 bg-white border-b border-slate-200 z-[39] flex items-center justify-between px-4 shadow-sm
        ${isMobile ? 'left-0' : collapsed ? 'left-20' : 'left-[260px]'}`}>
        <div className="flex items-center gap-3">
          {isMobile && (
            <button onClick={() => setMobileOpen(true)} className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-400 hover:bg-primary-light hover:text-primary">
              <Menu size={20} />
            </button>
          )}
        </div>
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(d => !d)}
            onBlur={() => setTimeout(() => setDropdownOpen(false), 150)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-primary-light transition-colors"
          >
            <span className="w-8 h-8 rounded-full bg-primary-light text-primary flex items-center justify-center font-bold text-xs">
              {(user?.full_name || 'K').charAt(0).toUpperCase()}
            </span>
            <span className="text-sm font-semibold text-slate-900 max-lg:hidden">{user?.full_name || 'Kasir'}</span>
            <ChevronDown size={16} className={`text-slate-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          {dropdownOpen && (
            <div className="absolute top-full right-0 mt-1 min-w-[180px] bg-white border border-slate-200 rounded-lg shadow-lg z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200">
                <div className="flex items-center gap-2.5 mb-1.5">
                  <User size={20} className="text-primary" />
                  <div className="text-sm font-semibold text-slate-900">{user?.full_name || 'Kasir'}</div>
                </div>
                <div className="text-xs text-slate-400 ml-[30px]">Kasir</div>
              </div>
              <button onClick={handleLogout} className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors">
                <LogOut size={16} />
                Keluar
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Content */}
      <main className={`flex-1 pt-14 min-h-screen transition-all duration-250
        ${isMobile ? 'ml-0' : collapsed ? 'ml-20' : 'ml-[260px]'}`}>
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
