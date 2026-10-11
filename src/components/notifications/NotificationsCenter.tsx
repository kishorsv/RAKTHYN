import React from 'react';
import { Bell, Siren, ShieldCheck, Check, Clock, Droplet } from 'lucide-react';
import { NotificationItem, PageView } from '../../types';

interface NotificationsCenterProps {
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onNavigate: (page: PageView) => void;
}

export const NotificationsCenter: React.FC<NotificationsCenterProps> = ({
  notifications,
  onMarkAllRead,
  onNavigate
}) => {
  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      
      <div className="flex items-center justify-between pb-6 border-b border-rose-100 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold uppercase tracking-wider mb-1">
            <Bell size={13} />
            Live Alerts
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Notifications & Blood Matches
          </h1>
        </div>

        <button
          onClick={onMarkAllRead}
          className="text-xs font-bold text-red-600 hover:text-red-700 bg-rose-50 hover:bg-rose-100 px-4 py-2 rounded-full transition"
        >
          Mark all as read
        </button>
      </div>

      <div className="space-y-4">
        {notifications.map((item) => (
          <div
            key={item.id}
            className={`p-5 rounded-3xl border transition-all flex items-start gap-4 ${
              item.isRead
                ? 'bg-white border-slate-100 text-slate-600'
                : 'bg-gradient-to-r from-red-50/50 via-white to-white border-red-200 shadow-xs'
            }`}
          >
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              item.type === 'emergency' ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'
            }`}>
              {item.type === 'emergency' ? <Siren size={20} className="animate-pulse" /> : <ShieldCheck size={20} />}
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="text-sm font-extrabold text-slate-900">{item.title}</h3>
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Clock size={11} />
                  {item.createdAt}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{item.message}</p>
            </div>

            {item.link && (
              <button
                onClick={() => onNavigate(item.link as PageView)}
                className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold text-xs shrink-0 self-center hover:bg-red-700 transition"
              >
                View
              </button>
            )}
          </div>
        ))}
      </div>

    </div>
  );
};
