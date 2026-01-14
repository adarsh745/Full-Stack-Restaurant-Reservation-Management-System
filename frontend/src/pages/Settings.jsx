import { useState } from 'react';
import { Settings as SettingsIcon, User, Bell, Shield, Moon, Check, X, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Settings = () => {
  const { user, updatePreferences, updatePassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({ current: '', new: '', confirm: '' });

  const handlePreferenceToggle = async (key, currentValue) => {
    setLoading(true);
    try {
      await updatePreferences({ [key]: !currentValue });
      toast.success('Preference updated');
    } catch (err) {
      // toast handled in context
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.new !== passwordData.confirm) {
      return toast.error('Passwords do not match');
    }
    setLoading(true);
    try {
      await updatePassword(passwordData.current, passwordData.new);
      setShowPasswordModal(false);
      setPasswordData({ current: '', new: '', confirm: '' });
    } catch (err) {
      // toast handled in context
    } finally {
      setLoading(false);
    }
  };

  const sections = [
    {
      title: 'Profile Settings',
      icon: User,
      description: 'Manage your public profile and personal information.',
      items: [
        { label: 'Full Name', value: user?.name },
        { label: 'Email Address', value: user?.email },
        { label: 'Role', value: user?.role, badge: true },
      ]
    },
    {
      title: 'Preferences',
      icon: Bell,
      description: 'Control your notification and theme settings.',
      items: [
        { 
          label: 'Email Notifications', 
          toggle: true, 
          active: user?.preferences?.notifications ?? true,
          onToggle: () => handlePreferenceToggle('notifications', user?.preferences?.notifications ?? true)
        }
      ]
    },
    {
      title: 'Security',
      icon: Shield,
      description: 'Manage your password and security settings.',
      items: [
        { 
          label: 'Account Password', 
          action: 'Change Password',
          onAction: () => setShowPasswordModal(true)
        },
        { 
          label: 'Two-Factor Auth', 
          action: 'Coming Soon',
          disabled: true
        }
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your account settings and preferences.</p>
      </div>

      <div className="space-y-8">
        {sections.map((section, idx) => (
          <div key={idx} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden transition-colors">
            <div className="p-8 border-b border-gray-50 bg-gray-50/30">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-primary-500 border border-gray-100">
                  <section.icon size={20} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">{section.title}</h2>
              </div>
              <p className="text-sm text-gray-500 ml-14">{section.description}</p>
            </div>
            
            <div className="p-8 space-y-6">
              {section.items.map((item, itemIdx) => (
                <div key={itemIdx} className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-600 uppercase tracking-wider">{item.label}</span>
                  <div className="flex items-center gap-4">
                    {item.value && (
                      <span className={`text-sm font-bold ${item.badge ? 'px-3 py-1 bg-primary-50 text-primary-600 rounded-full uppercase text-[10px]' : 'text-gray-900'}`}>
                        {item.value}
                      </span>
                    )}
                    {item.toggle !== undefined && (
                      <button 
                        onClick={item.onToggle}
                        disabled={loading}
                        className={`w-11 h-6 rounded-full transition-colors relative ${item.active ? 'bg-primary-500' : 'bg-gray-200'} ${loading ? 'opacity-50' : ''}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${item.active ? 'left-6' : 'left-1'}`} />
                      </button>
                    )}
                    {item.action && (
                      <button 
                        onClick={item.onAction}
                        disabled={item.disabled || loading}
                        className={`text-xs font-bold uppercase tracking-widest ${item.disabled ? 'text-gray-300' : 'text-primary-500 hover:text-primary-600'}`}
                      >
                        {item.action}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-white/10">
            <div className="p-8 border-b border-gray-50 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">Update Password</h3>
              <button 
                onClick={() => setShowPasswordModal(false)}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-50"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handlePasswordSubmit} className="p-8 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Current Password</label>
                <input
                  type="password"
                  required
                  className="input-field"
                  value={passwordData.current}
                  onChange={(e) => setPasswordData({...passwordData, current: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
                <input
                  type="password"
                  required
                  className="input-field"
                  minlength="6"
                  value={passwordData.new}
                  onChange={(e) => setPasswordData({...passwordData, new: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm New Password</label>
                <input
                  type="password"
                  required
                  className="input-field"
                  value={passwordData.confirm}
                  onChange={(e) => setPasswordData({...passwordData, confirm: e.target.value})}
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="btn btn-primary flex-1 py-3"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : 'Update Password'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowPasswordModal(false)}
                  className="btn btn-secondary flex-1 py-3"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
