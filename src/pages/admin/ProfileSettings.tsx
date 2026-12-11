import { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { useAuth } from '@/context/AuthContext';
import {
  changeOwnPassword,
  getPortalUserByEmail,
  updateOwnProfile,
} from '@/lib/usersService';

export function ProfileSettings() {
  const { user } = useAuth();
  const portalUser = user?.email ? getPortalUserByEmail(user.email) : undefined;

  const [name, setName] = useState(portalUser?.name || user?.name || '');
  const [phone, setPhone] = useState(portalUser?.phone || '');
  const [photoUrl, setPhotoUrl] = useState(portalUser?.photoUrl || '');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErr('');
    setProfileMsg('');
    if (!user?.email) return;
    if (!name.trim()) {
      setProfileErr('Full name is required.');
      return;
    }
    updateOwnProfile(user.email, { name, phone, photoUrl });
    setProfileMsg('Profile saved.');
    setTimeout(() => setProfileMsg(''), 3000);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPwErr('');
    setPwMsg('');
    if (!user?.email) return;
    if (newPassword !== confirmPassword) {
      setPwErr('New password and confirmation do not match.');
      return;
    }

    const res = changeOwnPassword(user.email, currentPassword, newPassword);
    if (res.ok === false) {
      setPwErr(res.error);
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPwMsg('Password updated successfully.');
    setTimeout(() => setPwMsg(''), 3000);
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#221C1A]">My Profile</h1>
          <p className="text-xs text-[#6B5D54] mt-1">
            Manage your personal details and account password.
          </p>
        </div>

        {/* Personal Details */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-2xl border border-[#EBE5DF] p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#221C1A]">Personal Details</h2>
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase ${
                user?.role === 'owner'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-blue-100 text-blue-700'
              }`}
            >
              {user?.role || 'staff'}
            </span>
          </div>

          {profileErr && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
              {profileErr}
            </div>
          )}
          {profileMsg && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-700">
              {profileMsg}
            </div>
          )}

          {/* Photo Upload */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#FAF7F2] border border-[#EBE5DF] overflow-hidden flex items-center justify-center text-lg font-bold text-[#B86544]">
              {photoUrl ? (
                <img src={photoUrl} alt={name} className="w-full h-full object-cover" />
              ) : (
                (name || 'U').charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <label className="inline-block px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs font-semibold text-[#221C1A] hover:bg-[#FAF7F2] cursor-pointer">
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              <p className="text-[11px] text-stone-400 mt-1">PNG, JPG or WEBP</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs focus:outline-none focus:ring-1 focus:ring-[#B86544]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs focus:outline-none focus:ring-1 focus:ring-[#B86544]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Email
              </label>
              <input
                type="email"
                readOnly
                value={user?.email || ''}
                className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] bg-stone-50 text-stone-500 text-xs"
              />
              <p className="text-[11px] text-stone-400 mt-1">contact admin to change</p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#B86544] hover:bg-[#a05537] text-white text-xs font-semibold"
            >
              Save profile
            </button>
          </div>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handleChangePassword}
          className="bg-white rounded-2xl border border-[#EBE5DF] p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-[#221C1A]">Change Password</h2>

          {pwErr && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
              {pwErr}
            </div>
          )}
          {pwMsg && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-700">
              {pwMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Current Password *
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                New Password *
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                Confirm Password *
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs"
              />
            </div>
          </div>

          <p className="text-[11px] text-stone-400">
            Must be at least 8 characters with at least one letter and one number.
          </p>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#221C1A] hover:bg-stone-800 text-white text-xs font-semibold"
            >
              Update Password
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}

export default ProfileSettings;
