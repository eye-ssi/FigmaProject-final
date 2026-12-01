import { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { useAuth } from '@/context/AuthContext';

export function ProfileSettings() {
  const { user } = useAuth();

  // Profile Form
  const [profileData, setProfileData] = useState({
    name: user?.name || 'Administrator',
    email: user?.email || 'admin@jacoh.com',
    phone: '0917-555-0199',
    role: user?.role || 'admin',
  });

  const [profileNotice, setProfileNotice] = useState('');

  // Password Form
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [passwordNotice, setPasswordNotice] = useState({ type: '', text: '' });
  const [showPasswords, setShowPasswords] = useState(false);

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileNotice('Profile details updated successfully!');
    setTimeout(() => setProfileNotice(''), 3000);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordNotice({ type: '', text: '' });

    if (!passwordData.currentPassword) {
      setPasswordNotice({ type: 'error', text: 'Please enter your current password.' });
      return;
    }
    if (passwordData.newPassword.length < 6) {
      setPasswordNotice({
        type: 'error',
        text: 'New password must be at least 6 characters.',
      });
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordNotice({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setPasswordNotice({ type: 'success', text: 'Password changed successfully!' });
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setTimeout(() => setPasswordNotice({ type: '', text: '' }), 3000);
  };

  const initials = profileData.name
    ? profileData.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'AD';

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div>
          <h1 className="text-2xl font-extrabold text-[#2D1B1B]">Profile &amp; Account Settings</h1>
          <p className="text-xs text-stone-500 mt-1">
            Manage your administrative profile, contact credentials, and security settings.
          </p>
        </div>

        {/* Card 1: Profile Information */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-stone-100">
            <div>
              <h2 className="text-base font-bold text-[#7B1F3A]">1. Administrative Profile</h2>
              <p className="text-xs text-stone-400">Account identity within JACOH Corp.</p>
            </div>
            <span className="px-3 py-1 bg-[#F5EDE8] text-[#7B1F3A] text-xs font-bold rounded-full capitalize">
              Role: {profileData.role}
            </span>
          </div>

          {profileNotice && (
            <div className="mt-4 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl text-xs font-semibold">
              ✓ {profileNotice}
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="mt-6 space-y-6">
            <div className="flex flex-col sm:flex-row items-center gap-6 pb-4 border-b border-stone-100">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#7B1F3A] to-[#C4622D] text-white flex items-center justify-center font-bold text-2xl shadow-md">
                {initials}
              </div>
              <div className="text-center sm:text-left space-y-1">
                <p className="font-bold text-sm text-[#2D1B1B]">{profileData.name}</p>
                <p className="text-xs text-stone-400 font-mono">{profileData.email}</p>
                <span className="inline-block text-[11px] text-stone-500 bg-stone-100 px-2.5 py-0.5 rounded-full">
                  Strand &amp; Co. System Admin
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Email Address (Primary Admin ID)
                </label>
                <input
                  type="email"
                  disabled
                  value={profileData.email}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-100 text-stone-500 text-sm cursor-not-allowed font-mono"
                />
                <p className="text-[11px] text-stone-400 mt-1">
                  To update your primary login email, please contact corporate IT.
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#7B1F3A] hover:bg-[#5a1629] text-white text-xs font-bold rounded-xl shadow-sm transition-all active:scale-95"
              >
                Save Profile Changes
              </button>
            </div>
          </form>
        </div>

        {/* Card 2: Security & Password */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-stone-100">
            <div>
              <h2 className="text-base font-bold text-[#7B1F3A]">2. Security &amp; Password</h2>
              <p className="text-xs text-stone-400">
                Update credentials for admin portal authentication.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords(!showPasswords)}
              className="text-xs font-semibold text-[#C4622D] hover:underline"
            >
              {showPasswords ? 'Hide passwords' : 'Show passwords'}
            </button>
          </div>

          {passwordNotice.text && (
            <div
              className={`mt-4 px-4 py-2.5 rounded-xl text-xs font-semibold border ${
                passwordNotice.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              {passwordNotice.type === 'error' ? '⚠️ ' : '✓ '}
              {passwordNotice.text}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                Current Password
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                value={passwordData.currentPassword}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, currentPassword: e.target.value })
                }
                placeholder="Enter current password (e.g. admin123)"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                  New Password
                </label>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  required
                  value={passwordData.newPassword}
                  onChange={(e) =>
                    setPasswordData({ ...passwordData, newPassword: e.target.value })
                  }
                  placeholder="At least 6 characters"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Confirm New Password
                </label>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  required
                  value={passwordData.confirmPassword}
                  onChange={(e) =>
                    setPasswordData({ ...passwordData, confirmPassword: e.target.value })
                  }
                  placeholder="Repeat new password"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#C4622D] hover:bg-[#b05423] text-white text-xs font-bold rounded-xl shadow-sm transition-all active:scale-95"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}

export default ProfileSettings;
