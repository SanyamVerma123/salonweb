import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, IndianRupee, Users, Scissors, Clock, CheckCircle, LogOut, Sparkles, Edit2, Save, X, TrendingUp, Phone, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getStylistById, getServices, getStylistAnalytics, updateStylist, Stylist, Service } from '../../data/store';
import { getSettings } from '../../data/settings';
import { DataTable, getStatusVariant, Badge } from '../../components/ui/data-table';
import { cn } from '../../utils/cn';

export default function MemberDashboard() {
  const { memberId, memberName, logout } = useAuth();
  const navigate = useNavigate();
  const [stylist, setStylist] = useState<Stylist | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [analytics, setAnalytics] = useState<ReturnType<typeof getStylistAnalytics> | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'bookings' | 'clients' | 'profile'>('dashboard');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ bio: '', specialty: '', experience: '', availability: '', phone: '', email: '', instagram: '' });
  const [siteName, setSiteName] = useState(getSettings().siteName);

  const refreshData = useCallback(() => {
    if (!memberId) return;
    const s = getStylistById(memberId);
    if (s) setStylist(s);
    setServices(getServices());
    setAnalytics(getStylistAnalytics(memberId));
    setSiteName(getSettings().siteName);
  }, [memberId]);

  useEffect(() => {
    if (!memberId) { navigate('/admin/login'); return; }
    const s = getStylistById(memberId);
    if (s) {
      setStylist(s);
      setProfileForm({ bio: s.bio, specialty: s.specialty, experience: s.experience, availability: s.availability, phone: s.phone || '', email: s.email || '', instagram: s.instagram });
    }
    setServices(getServices());
    setAnalytics(getStylistAnalytics(memberId));

    // Refresh whenever admin changes bookings or settings (storage event fires cross-tab)
    const handleStorage = () => refreshData();
    window.addEventListener('storage', handleStorage);
    window.addEventListener('lumiere_settings_changed', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('lumiere_settings_changed', handleStorage);
    };
  }, [memberId, navigate, refreshData]);

  const handleSaveProfile = () => {
    if (!memberId) return;
    updateStylist(memberId, profileForm);
    setStylist(prev => prev ? { ...prev, ...profileForm } : null);
    setIsEditingProfile(false);
  };

  const handleLogout = () => { logout(); navigate('/admin/login'); };

  if (!stylist || !analytics) return <div className="min-h-screen bg-cream flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full" /></div>;

  const myServices = services.filter(s => stylist.serviceIds?.includes(s.id));

  const tabs = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: Sparkles },
    { id: 'bookings' as const, label: 'My Bookings', icon: Calendar },
    { id: 'clients' as const, label: 'My Clients', icon: Users },
    { id: 'profile' as const, label: 'My Profile', icon: Edit2 },
  ];

  const inputCls = "w-full px-4 py-2.5 rounded-xl bg-white border border-champagne-dark/20 text-text-heading placeholder:text-text-light focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all text-sm";

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-[#2c1810] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={stylist.image} alt={stylist.name} className="w-10 h-10 rounded-full object-cover border-2 border-accent" />
            <div>
              <p className="text-[#d4b87a] text-xs font-medium">{siteName}</p>
              <h1 className="font-serif text-lg font-semibold leading-tight">{memberName}'s Dashboard</h1>
              <p className="text-white/60 text-xs">{stylist.role}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" className="text-white/60 hover:text-white text-sm hidden sm:block">View Website</Link>
            <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition-all">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-champagne-dark/10 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 overflow-x-auto py-2">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={cn('flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all',
                    activeTab === tab.id ? 'bg-accent text-white' : 'text-text-body hover:bg-champagne-light'
                  )}>
                  <Icon className="w-4 h-4" /> {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ============ DASHBOARD TAB ============ */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Bookings', value: analytics.totalBookings, icon: Calendar, color: 'bg-blue-500' },
                { label: 'Revenue Earned', value: `₹${analytics.totalRevenue.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'bg-green-500' },
                { label: 'Completed', value: analytics.completedBookings, icon: CheckCircle, color: 'bg-purple-500' },
                { label: 'Pending', value: analytics.pendingBookings, icon: Clock, color: 'bg-amber-500' },
              ].map(stat => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="bg-white rounded-2xl p-5 shadow-sm border border-champagne-dark/10">
                    <div className={cn('p-2.5 rounded-xl w-fit', stat.color)}><Icon className="w-5 h-5 text-white" /></div>
                    <p className="text-2xl font-bold text-text-heading mt-3">{stat.value}</p>
                    <p className="text-sm text-text-muted">{stat.label}</p>
                  </div>
                );
              })}
            </div>

            {/* Services I Offer */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-champagne-dark/10">
              <h2 className="text-lg font-semibold text-text-heading mb-4 flex items-center gap-2"><Scissors className="w-5 h-5 text-accent" /> My Services</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {myServices.map(svc => (
                  <div key={svc.id} className="flex items-center gap-3 p-3 bg-champagne-light rounded-xl">
                    <img src={svc.image} alt={svc.title} className="w-12 h-12 rounded-lg object-cover" />
                    <div><p className="font-medium text-text-heading text-sm">{svc.title}</p><p className="text-xs text-accent">{svc.price}</p></div>
                  </div>
                ))}
                {myServices.length === 0 && <p className="text-text-muted text-sm">No services assigned yet</p>}
              </div>
            </div>

            {/* Service Breakdown */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-champagne-dark/10">
              <h2 className="text-lg font-semibold text-text-heading mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-accent" /> Service Performance</h2>
              {analytics.serviceBreakdown.length > 0 ? (
                <div className="space-y-3">
                  {analytics.serviceBreakdown.map(s => (
                    <div key={s.name} className="flex items-center justify-between p-3 bg-cream rounded-xl">
                      <span className="text-text-heading text-sm font-medium">{s.name}</span>
                      <div className="text-right">
                        <span className="text-accent font-semibold text-sm">{s.count} bookings</span>
                        <span className="text-text-muted text-xs block">₹{s.revenue.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-text-muted text-sm">No bookings yet</p>}
            </div>

            {/* Today's Appointments */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-champagne-dark/10">
              <h2 className="text-lg font-semibold text-text-heading mb-4">Today's Appointments ({analytics.todayBookings.length})</h2>
              {analytics.todayBookings.length > 0 ? (
                <div className="space-y-3">{analytics.todayBookings.map(b => (
                  <div key={b.id} className="flex items-center justify-between p-3 bg-cream rounded-xl">
                    <div><p className="font-medium text-text-heading text-sm">{b.name}</p><p className="text-xs text-text-muted">{b.serviceName} • {b.time}</p></div>
                    <span className={cn('text-xs px-2 py-1 rounded-full font-medium', b.status === 'confirmed' ? 'bg-green-50 text-green-700' : b.status === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700')}>{b.status}</span>
                  </div>
                ))}</div>
              ) : <p className="text-text-muted text-sm">No appointments today</p>}
            </div>
          </div>
        )}

        {/* ============ BOOKINGS TAB ============ */}
        {activeTab === 'bookings' && (
          <div>
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-text-heading">All My Bookings ({analytics.recentBookings.length})</h2>
            </div>
            <DataTable
              items={analytics.recentBookings}
              columns={[
                { key: 'customer', label: 'Customer', render: (b) => <div><p className="font-medium text-text-heading text-sm">{b.name}</p><p className="text-xs text-text-muted">{b.phone}</p></div> },
                { key: 'service', label: 'Service', render: (b) => <span className="text-text-body text-sm">{b.serviceName}</span> },
                { key: 'date', label: 'Date', render: (b) => <span className="text-text-heading text-sm whitespace-nowrap">{b.date}</span> },
                { key: 'time', label: 'Time', render: (b) => <span className="text-accent font-medium text-sm whitespace-nowrap">{b.time}</span> },
                { key: 'status', label: 'Status', render: (b) => <Badge variant={getStatusVariant(b.status)}>{b.status}</Badge> },
                { key: 'amount', label: 'Amount', render: (b) => <div className="text-right"><span className={cn('font-semibold text-sm', b.paid ? 'text-green-600' : 'text-text-heading')}>₹{b.price.toLocaleString('en-IN')}</span>{!b.paid && <span className="text-xs text-text-muted block">Unpaid</span>}</div>, headerClassName: 'text-right', cellClassName: 'text-right' },
              ]}
              keyField="id"
              emptyMessage="No bookings yet"
            />
          </div>
        )}

        {/* ============ CLIENTS TAB ============ */}
        {activeTab === 'clients' && (
          <div>
            <div className="mb-4"><h2 className="text-lg font-semibold text-text-heading">My Clients ({analytics.clients.length})</h2></div>
            <DataTable
              items={analytics.clients}
              columns={[
                { key: 'name', label: 'Client', render: (c: Record<string, unknown>) => <div className="flex items-center gap-3"><div className="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center text-accent font-semibold text-sm">{(c.name as string)?.charAt(0)}</div><span className="font-medium text-text-heading text-sm">{c.name as string}</span></div> },
                { key: 'contact', label: 'Contact', render: (c: Record<string, unknown>) => <div className="text-sm"><div className="flex items-center gap-1 text-text-body"><Phone className="w-3 h-3" />{c.phone as string}</div><div className="flex items-center gap-1 text-text-muted text-xs mt-0.5"><Mail className="w-3 h-3" />{c.email as string}</div></div> },
                { key: 'visits', label: 'Visits', render: (c: Record<string, unknown>) => <span className="font-semibold text-text-heading text-sm">{c.visits as number}</span> },
                { key: 'spent', label: 'Total Spent', render: (c: Record<string, unknown>) => <span className="font-semibold text-green-600 text-sm">₹{(c.totalSpent as number)?.toLocaleString('en-IN')}</span>, headerClassName: 'text-right', cellClassName: 'text-right' },
              ]}
              emptyMessage="No clients yet"
            />
          </div>
        )}

        {/* ============ PROFILE TAB ============ */}
        {activeTab === 'profile' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-champagne-dark/10 text-center">
              <img src={stylist.image} alt={stylist.name} className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-4 border-champagne" />
              <h2 className="font-serif text-2xl font-semibold text-text-heading">{stylist.name}</h2>
              <p className="text-accent">{stylist.role}</p>
              <div className="flex flex-wrap justify-center gap-2 mt-3">
                {stylist.skills.map(s => <span key={s} className="px-3 py-1 bg-champagne-light text-text-body rounded-full text-xs">{s}</span>)}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-champagne-dark/10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-text-heading">Profile Details</h3>
                {!isEditingProfile ? (
                  <button onClick={() => setIsEditingProfile(true)} className="flex items-center gap-2 px-4 py-2 text-sm text-accent hover:bg-accent/10 rounded-lg transition-all"><Edit2 className="w-4 h-4" />Edit</button>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => setIsEditingProfile(false)} className="flex items-center gap-1 px-3 py-2 text-sm text-text-muted hover:bg-cream rounded-lg"><X className="w-4 h-4" />Cancel</button>
                    <button onClick={handleSaveProfile} className="flex items-center gap-1 px-4 py-2 text-sm text-white bg-accent hover:bg-accent-dark rounded-lg"><Save className="w-4 h-4" />Save</button>
                  </div>
                )}
              </div>
              <div className="space-y-4">
                {[
                  { label: 'Bio', key: 'bio' as const, type: 'textarea' },
                  { label: 'Specialty', key: 'specialty' as const, type: 'text' },
                  { label: 'Experience', key: 'experience' as const, type: 'text' },
                  { label: 'Availability', key: 'availability' as const, type: 'text' },
                  { label: 'Phone', key: 'phone' as const, type: 'tel' },
                  { label: 'Email', key: 'email' as const, type: 'email' },
                  { label: 'Instagram', key: 'instagram' as const, type: 'url' },
                ].map(field => (
                  <div key={field.key}>
                    <label className="block text-sm font-medium text-text-heading mb-1.5">{field.label}</label>
                    {isEditingProfile ? (
                      field.type === 'textarea' ? (
                        <textarea value={profileForm[field.key]} onChange={e => setProfileForm({ ...profileForm, [field.key]: e.target.value })} rows={3} className={inputCls + " resize-none"} />
                      ) : (
                        <input type={field.type} value={profileForm[field.key]} onChange={e => setProfileForm({ ...profileForm, [field.key]: e.target.value })} className={inputCls} />
                      )
                    ) : (
                      <p className="text-text-body text-sm py-2.5 px-4 bg-cream rounded-xl">{String((stylist as unknown as Record<string, string>)[field.key] || '—')}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-champagne-light rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-text-heading mb-2">My Services</h3>
              <p className="text-text-muted text-sm mb-4">Services assigned to you by the admin.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {myServices.map(svc => (
                  <div key={svc.id} className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm">
                    <img src={svc.image} alt={svc.title} className="w-14 h-14 rounded-lg object-cover" />
                    <div><p className="font-medium text-text-heading text-sm">{svc.title}</p><p className="text-xs text-accent">{svc.price} • {svc.duration}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
