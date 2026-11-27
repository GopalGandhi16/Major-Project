import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCircle,
  FileText,
  Briefcase,
  GitCompare,
  Building2,
  CalendarCheck,
  Bot,
  Settings,
  LogOut,
  X,
  Sparkles,
  ChevronRight,
  Target
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/helpers';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { apiService } from '../../services/api';

const navItems = [
  { name: 'Dashboard', path: '/app/dashboard', icon: LayoutDashboard },
  { name: 'Profile', path: '/app/profile', icon: UserCircle },
  { name: 'Resume', path: '/app/resume', icon: FileText },
  { name: 'JD Analysis', path: '/app/job-description', icon: Briefcase },
  { name: 'Skill Gap', path: '/app/skill-gap', icon: GitCompare },
  { name: 'Companies', path: '/app/companies', icon: Building2 },
  { name: 'Preparation', path: '/app/preparation', icon: CalendarCheck },
  { name: 'Mock Interview', path: '/app/interview', icon: Bot },
  { name: 'Settings', path: '/app/settings', icon: Settings },
];

export const Sidebar = ({ isOpen, onClose }) => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [isTargetModalOpen, setIsTargetModalOpen] = useState(false);
  const [targetCompanyInput, setTargetCompanyInput] = useState('');
  const [targetRoleInput, setTargetRoleInput] = useState('');
  const [isSavingTarget, setIsSavingTarget] = useState(false);

  const handleOpenTargetModal = () => {
    setTargetCompanyInput(user?.targetCompany || '');
    setTargetRoleInput(user?.targetRole || '');
    setIsTargetModalOpen(true);
  };

  const handleSaveTarget = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsSavingTarget(true);
    try {
      const cleanCompany = targetCompanyInput.trim();
      const cleanRole = targetRoleInput.trim();
      await apiService.updateProfile({
        targetCompany: cleanCompany,
        targetRole: cleanRole
      });
      updateUser({
        targetCompany: cleanCompany,
        targetRole: cleanRole
      });
      setIsTargetModalOpen(false);
    } catch (err) {
      console.error('Failed to update target recruiter from sidebar:', err);
    } finally {
      setIsSavingTarget(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Brand Logo & Name */}
      <div className="h-16 px-6 flex items-center justify-between border-b border-slate-100">
        <NavLink to="/app/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white shadow-sm font-bold tracking-wider text-sm">
            AP
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-slate-900 text-sm tracking-tight flex items-center gap-1.5">
              AlignPrep
              <span className="text-[10px] uppercase font-semibold tracking-wider px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200/50">
                AI
              </span>
            </span>
            <span className="text-[11px] text-slate-400 font-medium">Placement Intelligence</span>
          </div>
        </NavLink>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Target Company interactive pill */}
      <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/70">
        <button
          type="button"
          onClick={handleOpenTargetModal}
          className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-white hover:shadow-subtle border border-transparent hover:border-slate-200 transition-all text-left group cursor-pointer"
          title="Click to set or change your target recruiter"
        >
          <div className="flex flex-col min-w-0 pr-1">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
              Target Company
            </span>
            <span className="text-xs font-bold text-slate-900 group-hover:text-brand-600 truncate transition-colors">
              {user?.targetCompany || 'Set Target Recruiter'}
            </span>
          </div>
          <div className="w-6 h-6 rounded-md bg-brand-50 text-brand-600 flex items-center justify-center shrink-0 group-hover:bg-brand-600 group-hover:text-white transition-colors">
            <Target className="w-3.5 h-3.5" />
          </div>
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all group',
                  isActive
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <Icon
                      className={cn(
                        'w-4 h-4 transition-colors',
                        isActive ? 'text-brand-600' : 'text-slate-400 group-hover:text-slate-600'
                      )}
                    />
                    <span>{item.name}</span>
                  </div>
                  {isActive && (
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-600" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom User Profile info & Logout */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100/80 transition-colors">
          <div className="w-9 h-9 rounded-full bg-slate-200 border border-slate-300 text-slate-700 flex items-center justify-center font-bold text-xs shrink-0">
            {user?.name
              ? user.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()
              : 'AS'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">{user?.name || 'Aarav Sharma'}</p>
            <p className="text-[11px] text-slate-400 truncate">{user?.email || 'student@example.edu'}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Log Out"
            className="text-slate-400 hover:text-rose-600 p-1.5 rounded-md hover:bg-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden backdrop-blur-xs transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Mobile Sliding Drawer */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 w-72 max-w-[85vw] z-50 lg:hidden transform transition-transform duration-200 ease-in-out',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {sidebarContent}
      </div>

      {/* Set Target Recruiter Modal */}
      <Modal
        isOpen={isTargetModalOpen}
        onClose={() => !isSavingTarget && setIsTargetModalOpen(false)}
        title="Set Target Recruiter"
        description="Choose the primary company you are preparing for in campus placements."
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={isSavingTarget}
              onClick={() => setIsTargetModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isSavingTarget}
              onClick={handleSaveTarget}
            >
              Save Target
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveTarget} className="space-y-4">
          <Input
            label="Target Recruiter Name"
            placeholder="e.g. Nutanix, Google, Microsoft, Accenture, TCS"
            value={targetCompanyInput}
            onChange={(e) => setTargetCompanyInput(e.target.value)}
            required
            autoFocus
          />

          <Input
            label="Target Role / Designation (Optional)"
            placeholder="e.g. Software Development Engineer, Systems Engineer"
            value={targetRoleInput}
            onChange={(e) => setTargetRoleInput(e.target.value)}
          />

          <div>
            <span className="text-xs font-semibold text-slate-600 block mb-2">
              Popular Campus Recruiters:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                'Nutanix',
                'Accenture',
                'Cognizant',
                'Capgemini',
                'Quantiphi',
                'ZS Associates',
                'TCS',
                'Google',
                'Microsoft'
              ].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setTargetCompanyInput(c)}
                  className={`text-xs px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
                    targetCompanyInput.toLowerCase() === c.toLowerCase()
                      ? 'bg-brand-50 border-brand-300 text-brand-700 font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default Sidebar;
