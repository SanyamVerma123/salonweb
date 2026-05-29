import { useState, useEffect } from 'react';
import { Search, Users, IndianRupee, Phone, Mail, X } from 'lucide-react';
import { getBookings, Booking } from '../../data/store';
import { DataTable, DataTableColumn } from '../../components/ui/data-table';
import { cn } from '../../utils/cn';

interface Customer {
  name: string;
  email: string;
  phone: string;
  totalBookings: number;
  totalSpent: number;
  lastVisit: string;
  bookings: Booking[];
}

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Customer | null>(null);

  useEffect(() => { load(); }, []);

  const load = () => {
    const bookings = getBookings();
    const map = new Map<string, Customer>();
    bookings.forEach(b => {
      const key = b.phone || b.email;
      const existing = map.get(key);
      if (existing) {
        existing.totalBookings++;
        existing.totalSpent += b.paid ? b.price : 0;
        if (new Date(b.date) > new Date(existing.lastVisit)) existing.lastVisit = b.date;
        existing.bookings.push(b);
      } else {
        map.set(key, { name: b.name, email: b.email, phone: b.phone, totalBookings: 1, totalSpent: b.paid ? b.price : 0, lastVisit: b.date, bookings: [b] });
      }
    });
    setCustomers(Array.from(map.values()).sort((a, b) => b.totalBookings - a.totalBookings));
  };

  const filtered = customers.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search) || c.email.toLowerCase().includes(search.toLowerCase()));

  const columns: DataTableColumn<Customer>[] = [
    { key: 'name', label: 'Customer', render: (c) => <div className="flex items-center gap-3"><div className="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center text-accent font-semibold text-sm">{c.name.charAt(0)}</div><span className="font-medium text-text-heading text-sm">{c.name}</span></div> },
    { key: 'contact', label: 'Contact', render: (c) => <div className="text-sm"><div className="flex items-center gap-2 text-text-body"><Phone className="w-3 h-3 shrink-0" /><span className="truncate">{c.phone}</span></div><div className="flex items-center gap-2 text-text-muted text-xs mt-0.5"><Mail className="w-3 h-3 shrink-0" /><span className="truncate">{c.email}</span></div></div> },
    { key: 'bookings', label: 'Bookings', render: (c) => <span className="font-semibold text-text-heading text-sm">{c.totalBookings}</span> },
    { key: 'spent', label: 'Total Spent', render: (c) => <span className="font-semibold text-green-600 text-sm">₹{c.totalSpent.toLocaleString('en-IN')}</span> },
    { key: 'lastVisit', label: 'Last Visit', render: (c) => <span className="text-sm text-text-muted">{c.lastVisit}</span> },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-text-heading">Customers</h1>
        <p className="text-text-muted mt-1">{customers.length} total customers</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[{ l:'Total Customers', v:customers.length, i:Users, c:'bg-blue-500' },
          { l:'Total Revenue', v:`₹${customers.reduce((s,c)=>s+c.totalSpent,0).toLocaleString('en-IN')}`, i:IndianRupee, c:'bg-green-500' },
          { l:'Avg Bookings', v:Math.round(customers.reduce((s,c)=>s+c.totalBookings,0)/(customers.length||1)), i:Users, c:'bg-purple-500' },
        ].map(s => { const I = s.i; return <div key={s.l} className="bg-white rounded-2xl p-5 shadow-sm border border-grid/10"><div className={cn('p-2.5 rounded-xl w-fit', s.c)}><I className="w-5 h-5 text-white" /></div><p className="text-2xl font-bold text-text-heading mt-3">{s.v}</p><p className="text-sm text-text-muted">{s.l}</p></div>; })}
      </div>
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-grid/10 mb-6">
        <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" /><input type="text" placeholder="Search customers..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-grid/20 text-text-heading focus:border-accent focus:ring-2 focus:ring-accent/20 text-sm" /></div>
      </div>
      <DataTable items={filtered} columns={columns} keyField="phone" emptyMessage="No customers found" />

      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-grid/10 flex items-center justify-between"><div className="flex items-center gap-3"><div className="w-11 h-11 rounded-full bg-accent flex items-center justify-center text-white font-semibold text-lg">{selected.name.charAt(0)}</div><div><h2 className="text-xl font-serif font-semibold text-text-heading">{selected.name}</h2></div></div><button onClick={() => setSelected(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button></div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-champagne-light rounded-xl p-4"><p className="text-sm text-text-muted">Total Bookings</p><p className="text-2xl font-bold text-text-heading">{selected.totalBookings}</p></div>
                <div className="bg-green-50 rounded-xl p-4"><p className="text-sm text-text-muted">Total Spent</p><p className="text-2xl font-bold text-green-600">₹{selected.totalSpent.toLocaleString('en-IN')}</p></div>
              </div>
              <h3 className="font-semibold text-text-heading mb-3">Contact</h3>
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-3 text-sm"><Phone className="w-4 h-4 text-accent shrink-0" /><span>{selected.phone}</span></div>
                <div className="flex items-center gap-3 text-sm"><Mail className="w-4 h-4 text-accent shrink-0" /><span className="break-all">{selected.email}</span></div>
              </div>
              <h3 className="font-semibold text-text-heading mb-3">Booking History</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {selected.bookings.map(b => (
                  <div key={b.id} className="p-3 bg-gray-50 rounded-xl flex justify-between items-start"><div><p className="font-medium text-text-heading text-sm">{b.serviceName}</p><p className="text-xs text-text-muted">{b.date} • {b.time}</p></div><span className="font-semibold text-accent text-sm">₹{b.price.toLocaleString('en-IN')}</span></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
