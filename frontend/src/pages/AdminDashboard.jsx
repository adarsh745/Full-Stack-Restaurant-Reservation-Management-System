import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BarChart3, 
  CalendarCheck, 
  Table as TableIcon, 
  Users, 
  ArrowUpRight, 
  ArrowDownRight,
  UtensilsCrossed
} from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalReservations: 0,
    activeReservations: 0,
    totalTables: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [resRes, tableRes] = await Promise.all([
          axios.get('/api/reservations'),
          axios.get('/api/tables')
        ]);
        setStats({
          totalReservations: resRes.data.length,
          activeReservations: resRes.data.filter(r => r.status === 'active').length,
          totalTables: tableRes.data.length
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    { title: 'Today\'s Bookings', value: stats.activeReservations, icon: CalendarCheck, trend: '+12%', up: true, color: 'text-primary-500', bg: 'bg-primary-50' },
    { title: 'Available Tables', value: stats.totalTables, icon: TableIcon, trend: '80%', up: true, color: 'text-emerald-500', bg: 'bg-emerald-50' },
    { title: 'Active Guests', value: stats.activeReservations * 3, icon: Users, trend: '-5%', up: false, color: 'text-orange-500', bg: 'bg-orange-50' },
    { title: 'Total Revenue', value: '$2.4k', icon: BarChart3, trend: '+18%', up: true, color: 'text-indigo-500', bg: 'bg-indigo-50' },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Overview</h1>
          <p className="text-gray-500 mt-1">Real-time restaurant performance metrics.</p>
        </div>
        <div className="flex gap-4">
          <Link to="/admin/reservations" className="btn btn-secondary shadow-sm">View All Orders</Link>
          <Link to="/admin/tables" className="btn btn-primary">Manage Floor Plan</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 ${card.bg} rounded-2xl flex items-center justify-center ${card.color}`}>
                <card.icon size={24} />
              </div>
              <div className={`flex items-center gap-1 text-xs font-bold ${card.up ? 'text-green-500' : 'text-red-500'}`}>
                {card.up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {card.trend}
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest">{card.title}</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{loading ? '...' : card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold">Occupancy Rate</h2>
            <select className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium outline-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-64 flex items-end justify-between gap-4">
            {[45, 60, 85, 40, 75, 90, 65].map((height, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-3">
                <div className="w-full bg-primary-100 rounded-t-xl relative group transition-all" style={{ height: `${height}%` }}>
                  <div className="absolute inset-x-0 bottom-0 bg-primary-500 rounded-t-xl h-0 group-hover:h-full transition-all duration-300" />
                </div>
                <span className="text-xs font-bold text-gray-400">Day {i + 1}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <h2 className="text-xl font-bold mb-6">Kitchen Status</h2>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-sm font-semibold">Active Orders</span>
              </div>
              <span className="text-sm font-bold">12</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-orange-500" />
                <span className="text-sm font-semibold">Ready for Pickup</span>
              </div>
              <span className="text-sm font-bold">08</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-red-400" />
                <span className="text-sm font-semibold">Delayed</span>
              </div>
              <span className="text-sm font-bold">02</span>
            </div>
            
            <div className="pt-6 border-t border-gray-100">
              <div className="bg-gray-50 p-4 rounded-2xl flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-primary-500 border border-gray-100">
                  <UtensilsCrossed size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase">Chef on Duty</p>
                  <p className="text-sm font-bold text-gray-900">Gordon Ramsay</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
