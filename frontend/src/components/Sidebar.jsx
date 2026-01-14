import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  CalendarPlus, 
  CalendarDays, 
  Table as TableIcon,
  Users,
  Settings
} from 'lucide-react';
import { clsx } from 'clsx';

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();

  const menuItems = user?.role === 'admin' ? [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Reservations', path: '/admin/reservations', icon: CalendarDays },
    { name: 'Tables', path: '/admin/tables', icon: TableIcon },
  ] : [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Book Table', path: '/reservations/new', icon: CalendarPlus },
    { name: 'My Bookings', path: '/reservations/my', icon: CalendarDays },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-100 flex flex-col h-[calc(100vh-64px)] overflow-y-auto">
      <div className="p-6 space-y-1">
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-4 mb-4">
          Main Menu
        </p>
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={clsx(
              "flex items-center gap-3 px-4 py-3 rounded-xl transition-all group",
              location.pathname === item.path
                ? "bg-primary-50 text-primary-600"
                : "text-gray-500 hover:bg-gray-50 hover:text-primary-500"
            )}
          >
            <item.icon size={20} className={clsx(
              "transition-colors",
              location.pathname === item.path ? "text-primary-600" : "text-gray-400 group-hover:text-primary-500"
            )} />
            <span className="font-medium">{item.name}</span>
          </Link>
        ))}
      </div>

      <div className="mt-auto p-6 border-t border-gray-100">
        <Link
          to="/settings"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-gray-50 transition-all"
        >
          <Settings size={20} className="text-gray-400" />
          <span className="font-medium">Settings</span>
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
