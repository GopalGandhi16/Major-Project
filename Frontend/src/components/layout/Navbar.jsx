import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  User,
  Settings,
  LogOut,
  ChevronDown,
  Loader2,
  Wifi,
  WifiOff
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import { cn } from '../../utils/helpers';

export const Navbar = ({ onOpenMobileSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Backend Connectivity Indicator State
  const [backendStatus, setBackendStatus] = useState({
    status: 'checking', // 'checking' | 'connected' | 'disconnected'
    dbStatus: null,
  });

  const checkConnectivity = async () => {
    setBackendStatus((prev) => ({ ...prev, status: 'checking' }));
    try {
      const data = await apiService.checkHealth();
      if (data?.status === 'ok') {
        setBackendStatus({
          status: 'connected',
          dbStatus: data.database?.status || 'connected',
        });
      } else {
        setBackendStatus({ status: 'disconnected', dbStatus: null });
      }
    } catch (err) {
      setBackendStatus({ status: 'disconnected', dbStatus: null });
    }
  };

  useEffect(() => {
    checkConnectivity();
  }, []);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const notifications = [
    {
      id: 'n1',
      title: 'OA Reminder: Juspay Drive in 4 days',
      desc: 'Review Tree of Space locking algorithm notes.',
      time: '10m ago',
      type: 'warning',
      read: false
    },
    {
      id: 'n2',
      title: 'Resume Analyzed Successfully',
      desc: 'ATS score: 85%. 3 optimization tips available.',
      time: '2h ago',
      type: 'success',
      read: true
    },
    {
      id: 'n3',
      title: 'Prep Streak Maintained!',
      desc: '12-day streak achieved. Keep up the momentum!',
      time: '1d ago',
      type: 'info',
      read: true
    }
  ];

  // Close popups on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const q = searchQuery.toLowerCase();
    if (q.includes('juspay') || q.includes('company')) {
      navigate('/app/companies/juspay');
    } else if (q.includes('resume')) {
      navigate('/app/resume');
    } else if (q.includes('prep') || q.includes('plan')) {
      navigate('/app/preparation');
    } else if (q.includes('interview')) {
      navigate('/app/interview');
    } else if (q.includes('gap') || q.includes('skill')) {
      navigate('/app/skill-gap');
    } else {
      navigate('/app/dashboard');
    }
    setSearchQuery('');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: Mobile Menu Trigger + Search */}
        <div className="flex items-center gap-3 flex-1 max-w-lg">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Quick Search */}
          <form onSubmit={handleSearchSubmit} className="relative w-full max-w-sm hidden sm:block">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search companies, prep plans, skills... (e.g. Juspay)"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-1.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-colors"
            />
          </form>
        </div>

        {/* Right Action Icons & User Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Backend Connectivity Indicator */}
          <button
            type="button"
            onClick={checkConnectivity}
            title={
              backendStatus.status === 'connected'
                ? `Backend: Online (MongoDB: ${backendStatus.dbStatus || 'connected'}). Click to recheck.`
                : backendStatus.status === 'checking'
                ? 'Checking backend API health...'
                : 'Backend API offline (http://localhost:5000/api/health). Click to retry.'
            }
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all border shadow-2xs select-none cursor-pointer',
              backendStatus.status === 'connected'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/60'
                : backendStatus.status === 'checking'
                ? 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/60'
            )}
          >
            {backendStatus.status === 'checking' ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin text-slate-400" />
                <span className="hidden sm:inline">Checking API</span>
              </>
            ) : backendStatus.status === 'connected' ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="hidden sm:inline font-semibold">API Online</span>
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                <span className="hidden sm:inline font-semibold">API Offline</span>
              </>
            )}
          </button>

          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-88 bg-white rounded-xl shadow-elevated border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                  <span className="text-xs font-semibold text-slate-800">Notifications</span>
                  <span className="text-[11px] font-medium text-brand-600 cursor-pointer hover:underline">
                    Mark all read
                  </span>
                </div>
                <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={cn(
                        'p-3.5 hover:bg-slate-50 transition-colors flex gap-3 text-left',
                        !n.read && 'bg-brand-50/20'
                      )}
                    >
                      <div className="shrink-0 mt-0.5">
                        {n.type === 'warning' ? (
                          <AlertCircle className="w-4 h-4 text-amber-500" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{n.desc}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-2.5 text-center bg-slate-50/60 border-t border-slate-100">
                  <Link
                    to="/app/settings"
                    onClick={() => setShowNotifications(false)}
                    className="text-xs text-brand-600 font-medium hover:underline"
                  >
                    Manage notification settings
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-left"
            >
              <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 border border-brand-200 flex items-center justify-center font-bold text-xs">
                {user?.name
                  ? user.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .toUpperCase()
                  : 'AS'}
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs font-semibold text-slate-800 leading-none">
                  {user?.name || 'Student'}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 leading-none">
                  {user?.targetCompany ? `Aiming for ${user.targetCompany}` : (user?.role || 'Student')}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-elevated border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="text-xs font-semibold text-slate-900 truncate">{user?.name || 'Student'}</p>
                  <p className="text-[11px] text-slate-400 truncate">{user?.email || 'student@example.edu'}</p>
                </div>

                <div className="py-1">
                  <Link
                    to="/app/profile"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    Student Profile
                  </Link>
                  <Link
                    to="/app/settings"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    Account Settings
                  </Link>
                </div>

                <div className="border-t border-slate-100 pt-1">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
