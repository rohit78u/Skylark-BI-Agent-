'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Bell, CheckCircle2, AlertTriangle, Info, X, User, ShieldCheck } from 'lucide-react';
import { fetchNotifications, fetchUserProfile } from '@/lib/api';
import { NotificationsResponse, UserProfileResponse } from '@/lib/types';

export function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const [notifData, setNotifData] = useState<NotificationsResponse | null>(null);
  const [profileData, setProfileData] = useState<UserProfileResponse | null>(null);

  const router = useRouter();

  useEffect(() => {
    fetchNotifications()
      .then(setNotifData)
      .catch((err) => console.error('Failed to load notifications:', err));

    fetchUserProfile()
      .then(setProfileData)
      .catch((err) => console.error('Failed to load profile:', err));
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/ai-analyst?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const getNotifIcon = (type: string) => {
    if (type === 'warning' || type === 'alert') return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />;
    if (type === 'success') return <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />;
    return <Info className="w-4 h-4 text-brand-600 shrink-0" />;
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
      <h1 className="text-lg font-bold text-slate-900 tracking-tight">Skylark Agent</h1>

      <div className="flex items-center gap-4 relative">
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Ask Skylark anything..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-12 py-1.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400 bg-white border border-slate-200 px-1.5 py-0.5 rounded">
            ⌘K
          </kbd>
        </form>

        {/* Notifications Icon Button */}
        <button
          onClick={() => {
            setShowNotifications(!showNotifications);
            setShowProfile(false);
          }}
          className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700 relative transition-all cursor-pointer"
          title="Notifications"
        >
          <Bell className="w-4.5 h-4.5" />
          {notifData && notifData.unread_count > 0 && (
            <span className="flex h-2.5 w-2.5 absolute top-1 right-1">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-600" />
            </span>
          )}
        </button>

        {/* Notifications Dropdown Modal */}
        {showNotifications && (
          <div className="absolute right-12 top-14 w-88 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm">Notifications</span>
                {notifData && (
                  <span className="bg-brand-50 text-brand-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-brand-100">
                    {notifData.unread_count} Unread
                  </span>
                )}
              </div>
              <button
                onClick={() => setShowNotifications(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
              {notifData?.notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    if (n.link) router.push(n.link);
                    setShowNotifications(false);
                  }}
                  className={`p-3.5 flex items-start gap-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                    !n.read ? 'bg-brand-50/20' : ''
                  }`}
                >
                  {getNotifIcon(n.type)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="text-xs font-bold text-slate-900 truncate">{n.title}</span>
                      <span className="text-[10px] text-slate-400 shrink-0">{n.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-snug">{n.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* User Profile Avatar Button */}
        <button
          onClick={() => {
            setShowProfile(!showProfile);
            setShowNotifications(false);
          }}
          className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white font-bold text-xs ring-2 ring-slate-100 cursor-pointer shadow-xs hover:opacity-90 transition-opacity"
          title="Founder Profile"
        >
          {profileData?.avatar_initials || 'F'}
        </button>

        {/* Profile Dropdown Modal */}
        {showProfile && profileData && (
          <div className="absolute right-0 top-14 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                  {profileData.avatar_initials}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">{profileData.name}</h4>
                  <p className="text-[11px] text-slate-500">{profileData.role}</p>
                </div>
              </div>
              <button onClick={() => setShowProfile(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-400">Company</span>
                <span className="font-semibold text-slate-800">{profileData.company}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-400">Email</span>
                <span className="font-semibold text-slate-800">{profileData.email}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-400">Workspace</span>
                <span className="font-semibold text-slate-800 text-right truncate max-w-[140px]">
                  {profileData.active_workspace}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 flex items-center gap-2 text-[11px] text-slate-700">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Authoritative Pandas Calculation Mode Active</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
