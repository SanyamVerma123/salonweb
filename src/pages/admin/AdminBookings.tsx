import { useState, useEffect } from 'react';
import { Search, Eye, Trash2, IndianRupee, X, CheckCircle } from 'lucide-react';
import { getBookings, updateBooking, deleteBooking, Booking } from '../../data/store';
import { DataTable, DataTableColumn, getStatusVariant, Badge } from '../../components/ui/data-table';
import { cn } from '../../utils/cn';

export default function AdminBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<'all' | Booking['status']>('all');
  const [search, setSearch] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [paymentPromptId, setPaymentPromptId] = useState<string | null>(null);

  useEffect(() => { loadBookings(); }, []);

  const loadBookings = () => { setBookings(getBookings()); };

  const filteredBookings = bookings
    .filter(b => filter === 'all' || b.status === filter)
    .filter(b => b.name.toLowerCase().includes(search.toLowerCase()) || b.serviceName.toLowerCase().includes(search.toLowerCase()) || b.phone.includes(search))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleStatusChange = (id: string, status: Booking['status']) => {
    updateBooking(id, { status });
    if (status === 'completed') {
      const b = bookings.find(x => x.id === id);
      if (b && !b.paid) setPaymentPromptId(id);
    }
    loadBookings();
  };

  const handlePaymentToggle = (id: string, paid: boolean) => {
    updateBooking(id, { paid });
    loadBookings();
    setPaymentPromptId(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this booking?')) { deleteBooking(id); loadBookings(); setSelectedBooking(null); }
  };

  const columns: DataTableColumn<Booking>[] = [
    { key: 'customer', label: 'Customer', render: (b) => <div><p className="font-medium text-text-heading text-sm">{b.name}</p><p className="text-xs text-text-muted">{b.phone}</p></div> },
    { key: 'service', label: 'Service', render: (b) => <div><p className="text-text-body text-sm">{b.serviceName}</p><p className="text-xs text-text-muted">{b.stylistName}</p></div> },
    { key: 'date', label: 'Date', headerClassName: 'whitespace-nowrap', render: (b) => <span className="text-text-heading text-sm whitespace-nowrap">{b.date}</span> },
    { key: 'time', label: 'Time', headerClassName: 'whitespace-nowrap', render: (b) => <span className="text-accent font-medium text-sm whitespace-nowrap">{b.time}</span> },
    {
      key: 'status', label: 'Status', render: (b) => (
        <select value={b.status} onChange={(e) => handleStatusChange(b.id, e.target.value as Booking['status'])}
          className={cn('px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all bg-transparent',
            b.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-200' :
            b.status === 'confirmed' ? 'bg-green-50 text-green-700 border-green-200' :
            b.status === 'completed' ? 'bg-blue-50 text-blue-700 border-blue-200' :
            'bg-red-50 text-red-700 border-red-200')}>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      ),
    },
    {
      key: 'payment', label: 'Payment', render: (b) => (
        (b.status === 'completed' || b.status === 'confirmed') ? (
          <button onClick={() => handlePaymentToggle(b.id, !b.paid)}
            className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all', b.paid ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700 hover:bg-red-100')}>
            <IndianRupee className="w-3 h-3" />{b.paid ? 'Paid' : 'Mark Paid'}
          </button>
        ) : <span className="text-xs text-text-muted">{b.status === 'cancelled' ? '—' : 'Pending'}</span>
      ),
    },
    {
      key: 'actions', label: 'Actions', headerClassName: 'text-right', cellClassName: 'text-right',
      render: (b) => (
        <div className="flex items-center justify-end gap-1.5">
          <button onClick={() => setSelectedBooking(b)} className="p-2 text-text-muted hover:text-accent hover:bg-accent/10 rounded-lg transition-all"><Eye className="w-4 h-4" /></button>
          <button onClick={() => handleDelete(b.id)} className="p-2 text-text-muted hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"><Trash2 className="w-4 h-4" /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div><h1 className="text-2xl sm:text-3xl font-serif font-semibold text-text-heading">Bookings</h1><p className="text-text-muted mt-1">{bookings.length} total bookings</p></div>
      </div>
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-grid/10 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" /><input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-grid/20 text-text-heading placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-accent/20 text-sm" /></div>
          <div className="flex gap-2 overflow-x-auto">
            {(['all','pending','confirmed','completed','cancelled'] as const).map(s => (
              <button key={s} onClick={() => setFilter(s)} className={cn('px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all', filter===s?'bg-accent text-white':'bg-gray-100 text-text-body hover:bg-gray-200')}>{s.charAt(0).toUpperCase()+s.slice(1)}</button>
            ))}
          </div>
        </div>
      </div>

      <DataTable items={filteredBookings} columns={columns} keyField="id" emptyMessage="No bookings found" />

      {/* Payment Prompt Modal */}
      {paymentPromptId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-blue-50 flex items-center justify-center mb-4"><CheckCircle className="w-8 h-8 text-blue-600" /></div>
            <h3 className="text-lg font-semibold text-text-heading mb-2">Service Completed!</h3>
            <p className="text-text-muted text-sm mb-6">Has the customer paid?</p>
            <div className="flex gap-3">
              <button onClick={() => setPaymentPromptId(null)} className="flex-1 py-3 border border-grid/20 text-text-body font-semibold rounded-xl hover:bg-gray-50">Not Yet</button>
              <button onClick={() => handlePaymentToggle(paymentPromptId, true)} className="flex-1 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 flex items-center justify-center gap-2"><IndianRupee className="w-4 h-4" />Mark as Paid</button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-grid/10 flex items-center justify-between"><h2 className="text-xl font-serif font-semibold text-text-heading">Booking Details</h2><button onClick={() => setSelectedBooking(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button></div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-sm text-text-muted">Customer</p><p className="font-medium text-text-heading">{selectedBooking.name}</p></div>
                <div><p className="text-sm text-text-muted">Phone</p><p className="font-medium text-text-heading">{selectedBooking.phone}</p></div>
                <div className="col-span-2"><p className="text-sm text-text-muted">Email</p><p className="font-medium text-text-heading break-all">{selectedBooking.email}</p></div>
                <div><p className="text-sm text-text-muted">Service</p><p className="font-medium text-text-heading">{selectedBooking.serviceName}</p></div>
                <div><p className="text-sm text-text-muted">Stylist</p><p className="font-medium text-text-heading">{selectedBooking.stylistName||'Any Available'}</p></div>
                <div><p className="text-sm text-text-muted">Date</p><p className="font-medium text-text-heading">{selectedBooking.date}</p></div>
                <div><p className="text-sm text-text-muted">Time</p><p className="font-medium text-accent">{selectedBooking.time}</p></div>
                <div><p className="text-sm text-text-muted">Amount</p><p className="font-medium text-text-heading">₹{selectedBooking.price.toLocaleString('en-IN')}</p></div>
                <div><p className="text-sm text-text-muted">Status</p><Badge variant={getStatusVariant(selectedBooking.status)}>{selectedBooking.status}</Badge></div>
              </div>
              <div className="pt-4 flex gap-3">
                <button onClick={() => handleDelete(selectedBooking.id)} className="flex-1 py-3 border border-red-200 text-red-600 font-semibold rounded-xl hover:bg-red-50 text-sm">Delete</button>
                <button onClick={() => setSelectedBooking(null)} className="flex-1 py-3 bg-accent text-white font-semibold rounded-xl hover:bg-accent-dark text-sm">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
