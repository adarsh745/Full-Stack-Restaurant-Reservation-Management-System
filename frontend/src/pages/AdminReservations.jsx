import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Search, Filter, Calendar, Users as UsersIcon, XCircle, CheckCircle2, ChevronRight, MoreVertical } from 'lucide-react';
import { clsx } from 'clsx';

const AdminReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const url = filterDate ? `/api/reservations?date=${filterDate}` : '/api/reservations';
      const { data } = await axios.get(url);
      setReservations(data);
    } catch (err) {
      toast.error('Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, [filterDate]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await axios.put(`/api/reservations/${id}`, { status });
      toast.success(`Reservation ${status}`);
      fetchReservations();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    try {
      await axios.delete(`/api/reservations/${id}`);
      toast.success('Reservation cancelled');
      fetchReservations();
    } catch (err) {
      toast.error('Failed to cancel');
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">All Reservations</h1>
          <p className="text-gray-500 mt-1">Manage and monitor all restaurant bookings.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary-500 transition-colors">
              <Calendar size={18} />
            </div>
            <input
              type="date"
              className="px-4 py-2.5 pl-11 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-medium text-sm"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setFilterDate('')}
            className="p-2.5 text-gray-400 hover:text-primary-500 hover:bg-primary-50 rounded-xl transition-all"
            title="Clear Filter"
          >
            <Filter size={20} />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Customer</th>
                <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Date & Time</th>
                <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Table & Party</th>
                <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center">
                    <div className="inline-block w-8 h-8 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
                  </td>
                </tr>
              ) : reservations.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-20 text-center text-gray-500">
                    No reservations found for the selected criteria.
                  </td>
                </tr>
              ) : (
                reservations.map((res) => (
                  <tr key={res._id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600 font-bold text-sm">
                          {res.userId?.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{res.userId?.name}</p>
                          <p className="text-xs text-gray-400">{res.userId?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <p className="font-semibold text-gray-900">{res.reservationDate}</p>
                      <p className="text-xs text-gray-500">{res.startTime} - {res.endTime}</p>
                    </td>
                    <td className="px-6 py-5">
                      <p className="font-semibold text-gray-900">Table #{res.tableId?.tableNumber}</p>
                      <p className="text-xs text-gray-500">{res.numberOfGuests} Guests</p>
                    </td>
                    <td className="px-6 py-5">
                      <div className={clsx(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border",
                        res.status === 'active' 
                          ? "bg-green-50 text-green-600 border-green-100" 
                          : "bg-red-50 text-red-500 border-red-100"
                      )}>
                        <div className={clsx("w-1.5 h-1.5 rounded-full", res.status === 'active' ? "bg-green-500" : "bg-red-500")} />
                        {res.status}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {res.status === 'active' && (
                          <button
                            onClick={() => handleCancel(res._id)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                            title="Cancel Reservation"
                          >
                            <XCircle size={18} />
                          </button>
                        )}
                        <button className="p-2 text-gray-400 hover:text-primary-500 hover:bg-gray-100 rounded-lg transition-all">
                          <MoreVertical size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminReservations;
