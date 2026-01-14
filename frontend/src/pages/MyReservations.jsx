import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Calendar, Clock, Users as UsersIcon, XCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';

const MyReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReservations = async () => {
    try {
      const { data } = await axios.get('/api/reservations/my');
      setReservations(data);
    } catch (err) {
      toast.error('Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    
    try {
      await axios.delete(`/api/reservations/${id}`);
      toast.success('Reservation cancelled');
      fetchReservations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="w-10 h-10 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-gray-500 mt-1">View and manage your upcoming dining experiences.</p>
        </div>
      </div>

      {reservations.length === 0 ? (
        <div className="bg-white p-20 rounded-3xl border border-dashed border-gray-200 text-center">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
            <Calendar size={40} />
          </div>
          <h3 className="text-xl font-bold text-gray-900">No Reservations Found</h3>
          <p className="text-gray-500 mt-2">You haven't booked any tables yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {reservations.map((res) => (
            <div key={res._id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-all group">
              <div className={clsx(
                "h-2",
                res.status === 'active' ? "bg-primary-500" : "bg-gray-300"
              )} />
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <div className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-gray-50 text-gray-500 border border-gray-100 flex items-center gap-1.5">
                    {res.status === 'active' ? (
                      <><CheckCircle2 size={12} className="text-green-500" /> Confirmed</>
                    ) : (
                      <><XCircle size={12} className="text-red-500" /> Cancelled</>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-gray-400">ID: ...{res._id.slice(-6).toUpperCase()}</span>
                </div>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                      <Calendar size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">Date</p>
                      <p className="font-bold text-gray-900">{res.reservationDate}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                      <Clock size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">Time Slot</p>
                      <p className="font-bold text-gray-900">{res.startTime} - {res.endTime}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                      <UsersIcon size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">Party Size</p>
                      <p className="font-bold text-gray-900">{res.numberOfGuests} Guests</p>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
                  <div className="text-xs font-medium text-gray-400">
                    Table <span className="text-gray-900 font-bold">#{res.tableId?.tableNumber}</span>
                  </div>
                  {res.status === 'active' && (
                    <button
                      onClick={() => handleCancel(res._id)}
                      className="text-xs font-bold text-red-500 hover:text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyReservations;
