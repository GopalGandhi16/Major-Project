import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings,
  User,
  Bell,
  Palette,
  ShieldAlert,
  LogOut,
  Save,
  CheckCircle2
} from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent, CardFooter } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { userNotificationPreferences } from '../../data/mockData';

export const SettingsPage = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('account');
  const [profileName, setProfileName] = useState(user?.name || 'Aarav Sharma');
  const [profileEmail, setProfileEmail] = useState(user?.email || 'aarav.sharma@example.edu');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [notifications, setNotifications] = useState(userNotificationPreferences);
  const [selectedTheme, setSelectedTheme] = useState('light');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const handleSaveAccount = (e) => {
    e.preventDefault();
    updateUser({ name: profileName, email: profileEmail });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleToggleNotif = (key) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Platform Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Manage your account preferences, reminder notifications, and theme settings.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Settings saved successfully.</span>
        </div>
      )}

      {/* Tabs Layout */}
      <div className="flex border-b border-slate-200 gap-6 text-xs sm:text-sm font-medium text-slate-500">
        {[
          { key: 'account', label: 'Account Settings', icon: User },
          { key: 'notifications', label: 'Notifications', icon: Bell },
          { key: 'theme', label: 'Appearance', icon: Palette },
          { key: 'danger', label: 'Danger Zone', icon: ShieldAlert },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 py-3 border-b-2 font-semibold transition-colors ${
                activeTab === tab.key
                  ? 'border-brand-600 text-brand-600'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Account Settings Tab */}
      {activeTab === 'account' && (
        <Card className="max-w-2xl">
          <CardHeader className="pb-3">
            <CardTitle>Personal Account Details</CardTitle>
            <p className="text-xs text-slate-500">Update your primary registration name and college email</p>
          </CardHeader>
          <CardContent className="pt-2">
            <form onSubmit={handleSaveAccount} className="space-y-4">
              <Input
                label="Full Name"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
              />
              <Input
                label="College Email"
                type="email"
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
              />

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <Button variant="primary" size="md" type="submit" leftIcon={Save}>
                  Save Changes
                </Button>

                <Button variant="outline" size="sm" onClick={handleLogout} leftIcon={LogOut} className="text-rose-600 border-rose-200 hover:bg-rose-50">
                  Sign Out
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <Card className="max-w-2xl">
          <CardHeader className="pb-3">
            <CardTitle>Notification Preferences</CardTitle>
            <p className="text-xs text-slate-500">Configure how and when you receive placement preparation alerts</p>
          </CardHeader>
          <CardContent className="pt-2 divide-y divide-slate-100 text-xs">
            {[
              { key: 'prepReminders', title: 'Daily Preparation Tasks', desc: 'Receive morning notifications about scheduled daily roadmap tasks' },
              { key: 'dailyStreakAlerts', title: 'Preparation Streak Reminders', desc: 'Alerts when your daily preparation streak is about to reset' },
              { key: 'companyUpdates', title: 'Target Company Insights', desc: 'Updates when new OA questions or interview insights are added for Juspay' },
              { key: 'mockInterviewFeedback', title: 'Mock Evaluation Summaries', desc: 'Get detailed feedback notifications after completing AI mock drills' },
              { key: 'weeklyDigest', title: 'Weekly Readiness Digest', desc: 'A Sunday summary report of skills gained and remaining placement gaps' },
            ].map((item) => (
              <div key={item.key} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-semibold text-slate-900">{item.title}</h4>
                  <p className="text-slate-500 mt-0.5">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(notifications[item.key])}
                  onChange={() => handleToggleNotif(item.key)}
                  className="rounded border-slate-300 text-brand-600 focus:ring-brand-500 w-4 h-4 cursor-pointer"
                />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Theme Preference Tab */}
      {activeTab === 'theme' && (
        <Card className="max-w-2xl">
          <CardHeader className="pb-3">
            <CardTitle>Platform Appearance</CardTitle>
            <p className="text-xs text-slate-500">Select your preferred user interface theme</p>
          </CardHeader>
          <CardContent className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              onClick={() => setSelectedTheme('light')}
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                selectedTheme === 'light'
                  ? 'border-brand-600 bg-brand-50/20'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-900">Light Clean (Default)</span>
                {selectedTheme === 'light' && <Badge variant="primary" size="sm">Active</Badge>}
              </div>
              <p className="text-xs text-slate-500">
                High-contrast, professional SaaS palette optimized for reading code and questions.
              </p>
            </div>

            <div
              onClick={() => setSelectedTheme('dark')}
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                selectedTheme === 'dark'
                  ? 'border-brand-600 bg-slate-900 text-white'
                  : 'border-slate-200 bg-slate-50 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-xs font-bold ${selectedTheme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                  Dark IDE Mode
                </span>
                {selectedTheme === 'dark' && <Badge variant="primary" size="sm">Active</Badge>}
              </div>
              <p className={`text-xs ${selectedTheme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                Dark interface styling planned for Phase 2 system preference integration.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Danger Zone Tab */}
      {activeTab === 'danger' && (
        <Card className="max-w-2xl border-rose-200 bg-rose-50/20">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2 text-rose-700">
              <ShieldAlert className="w-5 h-5" />
              <CardTitle className="text-rose-900">Danger Zone</CardTitle>
            </div>
            <p className="text-xs text-rose-600">Irreversible actions regarding your account and placement records</p>
          </CardHeader>
          <CardContent className="pt-2 space-y-4">
            <div className="flex items-center justify-between p-3.5 rounded-lg border border-rose-200 bg-white">
              <div>
                <h4 className="text-xs font-bold text-slate-900">Reset Placement Data</h4>
                <p className="text-[11px] text-slate-500">Clear all mock interview history and roadmap progress</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => alert('Placement mock data reset to defaults.')}
                className="text-rose-600 border-rose-200 hover:bg-rose-50"
              >
                Reset Progress
              </Button>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-lg border border-rose-200 bg-white">
              <div>
                <h4 className="text-xs font-bold text-slate-900">Delete Student Account</h4>
                <p className="text-[11px] text-slate-500">Permanently remove profile and all stored data</p>
              </div>
              <Button
                variant="danger"
                size="sm"
                onClick={() => setIsDeleteModalOpen(true)}
              >
                Delete Account
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Account Deletion"
        description="Are you sure you want to delete your student account? This action cannot be undone."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                setIsDeleteModalOpen(false);
                handleLogout();
              }}
            >
              Permanently Delete
            </Button>
          </>
        }
      >
        <p className="text-xs text-slate-600 leading-relaxed">
          Deleting your account will purge all parsed resumes, extracted skill competencies, customized 15-day roadmaps, and mock interview transcripts.
        </p>
      </Modal>
    </div>
  );
};

export default SettingsPage;
