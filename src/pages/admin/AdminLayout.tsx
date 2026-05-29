import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Calendar, Scissors, Users, Image, UserCircle, Settings, Menu, X, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getSettings } from '../../data/settings';
import { cn } from '../../utils/cn';

const navItems = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { path: '/admin/bookings', label: 'Bookings', icon: Calendar },
  { path: '/admin/services', label: 'Services', icon: Scissors },
  { path: '/admin/team', label: 'Team', icon: Users },
  { path: '/admin/gallery', label: 'Gallery', icon: Image },
  { path: '/admin/customers', label: 'Customers', icon: UserCircle },
  { path: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [siteName, setSiteName] = useState(getSettings().siteName);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    const update = () => setSiteName(getSettings().siteName);
    window.addEventListener('lumiere_settings_changed', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('lumiere_settings_changed', update);
      window.removeEventListener('storage', update);
    };
  }, []);

  const isActive = (path: string, exact?: boolean) => exact ? location.pathname === path : location.pathname.startsWith(path);
  const handleLogout = () => { logout(); navigate('/admin/login'); };

  // Show first word or first 10 chars of site name in tight spaces
  const shortName = siteName.split(' ')[0] || siteName;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <header className="lg:hidden bg-[#2c1810] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-50 shadow-md">
        <button onClick={() => setSidebarOpen(true)} className="p-2 hover:bg-white/10 rounded-lg"><Menu className="w-5 h-5" /></button>
        <div className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-[#d4b87a]" /><span className="font-serif text-lg font-semibold">{shortName}</span></div>
        <button onClick={handleLogout} className="p-2 hover:bg-white/10 rounded-lg"><LogOut className="w-5 h-5" /></button>
      </header>

      {sidebarOpen && <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={cn('fixed top-0 left-0 bottom-0 w-64 bg-[#2c1810] text-white z-50 flex flex-col transform transition-transform duration-300 lg:translate-x-0', sidebarOpen ? 'translate-x-0' : '-translate-x-full')}>
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center flex-shrink-0">
              <span className="text-white font-serif text-lg font-bold">{siteName.charAt(0)}</span>
            </div>
            <div className="min-w-0">
              <h1 className="font-serif text-base font-semibold leading-tight truncate">{siteName}</h1>
              <p className="text-[#d4b87a] text-xs">Admin Panel</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 hover:bg-white/10 rounded flex-shrink-0"><X className="w-5 h-5" /></button>
        </div>
        <nav className="p-4 space-y-1 flex-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = isActive(item.path, item.exact);
            return <Link key={item.path} to={item.path} onClick={() => setSidebarOpen(false)} className={cn('flex items-center gap-3 px-4 py-3 rounded-xl transition-all', active ? 'bg-accent text-white' : 'text-white/60 hover:bg-white/10 hover:text-white')}><Icon className="w-5 h-5" /><span className="font-medium">{item.label}</span></Link>;
          })}
        </nav>
        <div className="flex-shrink-0 p-4 border-t border-white/10 space-y-2">
          <a href="/" target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="flex items-center gap-3 px-4 py-3 text-white/60 hover:bg-white/10 hover:text-white rounded-xl transition-all"><Sparkles className="w-5 h-5" /><span className="font-medium">View Website ↗</span></a>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all"><LogOut className="w-5 h-5" /><span className="font-medium">Logout</span></button>
        </div>
      </aside>

      <main className="lg:ml-64 min-h-screen bg-gray-50"><Outlet /></main>
    </div>
  );
}
