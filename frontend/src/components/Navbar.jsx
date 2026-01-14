import { useAuth } from '../context/AuthContext';
import { LogOut, User as UserIcon, ChefHat } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="h-16 bg-white border-b border-gray-100 px-8 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary-500/30">
          <ChefHat size={24} />
        </div>
        <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">
          Reserva
        </span>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3 px-4 py-1.5 bg-gray-50 rounded-full">
          <div className="w-7 h-7 bg-white rounded-full flex items-center justify-center border border-gray-100">
            <UserIcon size={14} className="text-primary-500" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-none">{user?.name}</span>
            <span className="text-[10px] uppercase tracking-wider font-bold text-primary-500 leading-none mt-1">
              {user?.role}
            </span>
          </div>
        </div>
        <button 
          onClick={logout}
          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all rounded-lg"
          title="Logout"
        >
          <LogOut size={20} />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
