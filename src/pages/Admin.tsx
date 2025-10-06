import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '@/contexts/AppContext';
import { useSocket } from '@/hooks/useSocket';
import { restaurantAPI } from '@/utils/api';
import { toast } from 'sonner';
import Header from '@/components/Header';
import QueueManagement from '@/components/admin/QueueManagement';
import MenuManagement from '@/components/admin/MenuManagement';
import TableManagement from '@/components/admin/TableManagement';
import { Lock } from 'lucide-react';

type AdminTab = 'queue' | 'menu' | 'tables';

const Admin = () => {
  const navigate = useNavigate();
  const { adminToken, setAdminToken, resetApp } = useAppContext();
  const [currentTab, setCurrentTab] = useState<AdminTab>('queue');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await restaurantAPI.admin.login(username, password);
      if (response.success && response.data) {
        setAdminToken(response.data.token);
        toast.success('Login successful!');
      } else {
        // Offline mode - accept admin/admin123
        if (username === 'admin' && password === 'admin123') {
          setAdminToken('offline-token');
          toast.success('Login successful (offline mode)');
        } else {
          toast.error('Invalid credentials');
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      // Offline mode - accept admin/admin123
      if (username === 'admin' && password === 'admin123') {
        setAdminToken('offline-token');
        toast.success('Login successful (offline mode)');
      } else {
        toast.error('Invalid credentials');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    resetApp();
    navigate('/');
  };

  if (!adminToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#667eea] to-[#764ba2] p-5">
        <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-[#667eea] to-[#764ba2] rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-[#2d3748]">Admin Login</h2>
            <p className="text-[#718096] mt-2">Enter your credentials to continue</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-username" className="block text-sm font-semibold text-[#2d3748] mb-2">Username</label>
              <input
                id="admin-username"
                type="text"
                placeholder="admin"
                title="Enter admin username"
                className="w-full px-4 py-3 border-2 border-[#e2e8f0] rounded-xl focus:outline-none focus:border-[#667eea]"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-semibold text-[#2d3748] mb-2">Password</label>
              <input
                id="admin-password"
                type="password"
                placeholder="••••••••"
                title="Enter admin password"
                className="w-full px-4 py-3 border-2 border-[#e2e8f0] rounded-xl focus:outline-none focus:border-[#667eea]"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white font-bold rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 p-4 bg-[#f7fafc] rounded-lg">
            <p className="text-xs text-[#718096] text-center mb-2">Test Credentials:</p>
            <p className="text-xs text-center">
              <strong>Username:</strong> admin <br />
              <strong>Password:</strong> admin123
            </p>
          </div>

          <button
            onClick={() => navigate('/')}
            className="w-full mt-4 py-2 text-[#718096] hover:text-[#2d3748] transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7fafc]">
      <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white py-5 sticky top-0 z-50 shadow-lg">
        <div className="max-w-[1400px] mx-auto px-5 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <button
            onClick={handleLogout}
            className="px-6 py-2 bg-white/20 hover:bg-white/30 rounded-lg font-semibold transition-all"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-5 py-8">
        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="text-4xl mb-2">📦</div>
            <div className="text-[#718096] text-sm">Today's Orders</div>
            <div className="text-3xl font-bold text-[#2d3748] mt-2">0</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="text-4xl mb-2">💰</div>
            <div className="text-[#718096] text-sm">Today's Revenue</div>
            <div className="text-3xl font-bold text-[#2d3748] mt-2">฿0</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="text-4xl mb-2">🍽️</div>
            <div className="text-[#718096] text-sm">Occupied Tables</div>
            <div className="text-3xl font-bold text-[#2d3748] mt-2">0/12</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="text-4xl mb-2">⏱️</div>
            <div className="text-[#718096] text-sm">Avg Wait Time</div>
            <div className="text-3xl font-bold text-[#2d3748] mt-2">0m</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-white p-2 rounded-2xl shadow-lg">
          <button
            onClick={() => setCurrentTab('queue')}
            className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-all ${
              currentTab === 'queue'
                ? 'bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white shadow-lg'
                : 'text-[#718096] hover:bg-[#f7fafc]'
            }`}
          >
            Queue Management
          </button>
          <button
            onClick={() => setCurrentTab('menu')}
            className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-all ${
              currentTab === 'menu'
                ? 'bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white shadow-lg'
                : 'text-[#718096] hover:bg-[#f7fafc]'
            }`}
          >
            Menu Management
          </button>
          <button
            onClick={() => setCurrentTab('tables')}
            className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-all ${
              currentTab === 'tables'
                ? 'bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white shadow-lg'
                : 'text-[#718096] hover:bg-[#f7fafc]'
            }`}
          >
            Table Management
          </button>
        </div>

        {/* Tab Content */}
        {currentTab === 'queue' && <QueueManagement />}
        {currentTab === 'menu' && <MenuManagement />}
        {currentTab === 'tables' && <TableManagement />}
      </div>
    </div>
  );
};

export default Admin;
