import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, IndianRupee, Users, Scissors, TrendingUp, AlertCircle } from 'lucide-react';
import { getAnalytics } from '../../data/store';
import { DataTable, getStatusVariant, Badge } from '../../components/ui/data-table';
import { cn } from '../../utils/cn';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<ReturnType<typeof getAnalytics> | null>(null);
  useEffect(() => { setAnalytics(getAnalytics()); }, []);
  if (!analytics) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full" /></div>;

  const statCards = [
    { label: 'Total Bookings', value: analytics.totalBookings, icon: Calendar, color: 'bg-blue-500', change: '+12%' },
    { label: 'Revenue', value: `₹${analytics.totalRevenue.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'bg-green-500', change: '+8%' },
    { label: 'Services', value: analytics.totalServices, icon: Scissors, color: 'bg-purple-500' },
    { label: 'Team Members', value: analytics.totalStylists, icon: Users, color: 'bg-orange-500' },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8"><h1 className="text-2xl sm:text-3xl font-serif font-semibold text-text-heading">Dashboard</h1><p className="text-text-muted mt-1">Welcome back! Here's your salon overview.</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {statCards.map(stat => { const Icon = stat.icon; return (
          <div key={stat.label} className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-5 shadow-sm border border-grid/10">
            <div className="flex items-start justify-between"><div className={cn('p-2 sm:p-2.5 rounded-lg sm:rounded-xl', stat.color)}><Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" /></div>{stat.change && <span className="hidden sm:flex text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full items-center gap-1"><TrendingUp className="w-3 h-3" />{stat.change}</span>}</div>
            <p className="text-lg sm:text-2xl font-bold text-text-heading mt-2 sm:mt-4 truncate">{stat.value}</p><p className="text-xs sm:text-sm text-text-muted leading-tight mt-0.5">{stat.label}</p>
          </div>
        );})}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-grid/10">
          <h2 className="text-lg font-semibold text-text-heading mb-4">Booking Status</h2>
          <div className="space-y-4">
            {[{ label: 'Pending', value: analytics.pendingBookings, color: 'bg-amber-500' },{ label: 'Confirmed', value: analytics.confirmedBookings, color: 'bg-green-500' },{ label: 'Completed', value: analytics.completedBookings, color: 'bg-blue-500' },{ label: 'Cancelled', value: analytics.cancelledBookings, color: 'bg-red-500' }].map(item => (
              <div key={item.label} className="flex items-center justify-between"><div className="flex items-center gap-3"><div className={cn('w-3 h-3 rounded-full', item.color)} /><span className="text-text-body">{item.label}</span></div><span className="font-semibold text-text-heading">{item.value}</span></div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-grid/10">
          <h2 className="text-lg font-semibold text-text-heading mb-4">Popular Services</h2>
          <div className="space-y-3">{analytics.servicePopularity.slice(0,5).map((svc,i) => (
            <div key={svc.name} className="flex items-center justify-between"><div className="flex items-center gap-3"><span className="w-6 h-6 rounded-full bg-champagne-light text-text-heading text-sm flex items-center justify-center font-semibold">{i+1}</span><span className="text-text-body text-sm">{svc.name}</span></div><span className="text-sm font-semibold text-accent">{svc.count} bookings</span></div>
          ))}</div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-grid/10">
          <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold text-text-heading">Today's Appointments</h2><span className="text-sm text-accent font-semibold">{analytics.todayBookings.length}</span></div>
          <div className="space-y-3">{analytics.todayBookings.length>0?analytics.todayBookings.slice(0,4).map(b=><div key={b.id} className="flex items-center gap-3 p-3 bg-cream rounded-xl"><div className="flex-1 min-w-0"><p className="font-medium text-text-heading truncate text-sm">{b.name}</p><p className="text-xs text-text-muted">{b.serviceName} • {b.time}</p></div><Badge variant={getStatusVariant(b.status)}>{b.status}</Badge></div>):<div className="text-center py-4"><AlertCircle className="w-10 h-10 text-text-light mx-auto mb-2" /><p className="text-text-muted text-sm">No appointments today</p></div>}</div>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-2xl p-6 shadow-sm border border-grid/10">
        <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold text-text-heading">Recent Bookings</h2><Link to="/admin/bookings" className="text-sm text-accent hover:underline">View All</Link></div>
        <DataTable
          items={analytics.recentBookings}
          columns={[
            { key: 'customer', label: 'Customer', render: (b: Record<string, unknown>) => <div><p className="font-medium text-text-heading text-sm">{b.name as string}</p><p className="text-xs text-text-muted">{b.phone as string}</p></div> },
            { key: 'service', label: 'Service', render: (b: Record<string, unknown>) => <span className="text-text-body text-sm">{b.serviceName as string}</span> },
            { key: 'date', label: 'Date', render: (b: Record<string, unknown>) => <span className="text-text-muted text-sm whitespace-nowrap">{b.date as string} • {b.time as string}</span> },
            { key: 'status', label: 'Status', render: (b: Record<string, unknown>) => <Badge variant={getStatusVariant(b.status as string)}>{b.status as string}</Badge> },
            { key: 'amount', label: 'Amount', render: (b: Record<string, unknown>) => <div className="text-right"><span className={cn('font-semibold text-sm', b.paid?'text-green-600':'text-text-heading')}>₹{(b.price as number)?.toLocaleString('en-IN')}</span>{!b.paid&&<span className="text-xs text-text-muted block">Unpaid</span>}</div>, headerClassName: 'text-right', cellClassName: 'text-right' },
          ]}
          keyField="id"
          emptyMessage="No bookings yet"
          className="border-0 shadow-none"
        />
      </div>

      <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[{l:'Manage Bookings',h:'/admin/bookings',i:Calendar},{l:'Edit Services',h:'/admin/services',i:Scissors},{l:'Manage Team',h:'/admin/team',i:Users},{l:'Settings',h:'/admin/settings',i:Scissors}].map(a=>{const I=a.i;return <Link key={a.l} to={a.h} className="p-4 bg-white rounded-xl border border-grid/10 hover:border-accent hover:shadow-md transition-all text-center"><I className="w-8 h-8 text-accent mx-auto mb-2" /><span className="text-sm font-medium text-text-heading">{a.l}</span></Link>;})}
      </div>
    </div>
  );
}
