import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Calendar, 
  Clock, 
  Users as UsersIcon, 
  CheckCircle2, 
  XCircle, 
  TrendingUp,
  ArrowRight,
  ChefHat
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    active: 0,
    history: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await axios.get('/api/reservations/my');
        setStats({
          active: data.filter(r => r.status === 'active').length,
          history: data.length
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
    { title: 'Upcoming Bookings', value: stats.active, icon: Calendar, color: 'text-primary-500', bg: 'bg-primary-50' },
    { title: 'Total Reservations', value: stats.history, icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' },
    { title: 'Reward Points', value: stats.history * 10, icon: TrendingUp, color: 'text-orange-500', bg: 'bg-orange-50' },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900">Hello, {user?.name}! 👋</h1>
        <p className="text-gray-500 mt-1">Manage your dining schedule and track your bookings.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 ${card.bg} rounded-2xl flex items-center justify-center ${card.color} mb-4`}>
              <card.icon size={24} />
            </div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{card.title}</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{loading ? '...' : card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <h2 className="text-xl font-bold mb-6">Quick Actions</h2>
          <div className="space-y-4">
            <Link 
              to="/reservations/new" 
              className="flex items-center justify-between p-4 rounded-2xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center text-white">
                  <Calendar size={20} />
                </div>
                <div>
                  <p className="font-bold text-gray-900">Book a New Table</p>
                  <p className="text-sm text-gray-500">Pick your favorite slot</p>
                </div>
              </div>
              <ArrowRight size={20} className="text-gray-300 group-hover:text-primary-500 transition-colors" />
            </Link>

            <Link 
              to="/reservations/my" 
              className="flex items-center justify-between p-4 rounded-2xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white">
                  <Clock size={20} />
                </div>
                <div>
                  <p className="font-bold text-gray-900">View History</p>
                  <p className="text-sm text-gray-500">Check past dining</p>
                </div>
              </div>
              <ArrowRight size={20} className="text-gray-300 group-hover:text-indigo-500 transition-colors" />
            </Link>
          </div>
        </div>

        <div className="bg-gradient-to-br from-primary-600 to-indigo-700 p-8 rounded-3xl text-white relative overflow-hidden shadow-xl shadow-primary-500/20">
          <div className="relative z-10">
            <h2 className="text-2xl font-bold mb-2">Member Special Offer!</h2>
            <p className="text-primary-100 mb-6">Get 20% off on your next dinner reservation using code:</p>
            <div className="inline-block px-6 py-3 bg-white/20 backdrop-blur-md rounded-xl border border-white/30 text-2xl font-black tracking-widest">
              RESERVA20
            </div>
          </div>
          <ChefHat size={160} className="absolute -bottom-10 -right-10 text-white/10 rotate-12" />
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
