import React, { useState } from 'react';
import {
  Bell,
  CheckCheck,
  AlertTriangle,
  ShieldCheck,
  Info,
  ChevronRight,
  Clock,
  Inbox,
  Filter,
} from 'lucide-react';
import { NotificationItem, PageView } from '../../types';

interface NotificationsCenterProps {
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onNavigate: (page: PageView | string, params?: any) => void;
}

export const NotificationsCenter: React.FC<NotificationsCenterProps> = ({
  notifications,
  onMarkAllRead,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const filteredItems = notifications.filter((n) => {
    if (filter === 'unread') return !n.isRead;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'emergency':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'verification':
        return <ShieldCheck className="w-4 h-4 text-emerald-600" />;
      default:
        return <Info className="w-4 h-4 text-slate-600" />;
    }
  };

  const getBadgeStyle = (type: string) => {
    switch (type) {
      case 'emergency':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'verification':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1.5 rounded-lg bg-red-50 text-red-600 border border-red-100">
              <Bell className="w-4 h-4" />
            </span>
            <h1 className="text-[22px] sm:text-[24px] font-semibold text-slate-900 tracking-tight">
              Notifications & Alerts
            </h1>
          </div>
          <p className="text-[12.5px] text-slate-500">
            Real-time updates regarding emergency requests, voluntary donor match verifications, and system events.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            className="h-8.5 px-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-[12px] font-medium transition-colors flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4 text-slate-500" />
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`h-8 px-3 rounded-lg text-[12.5px] font-medium transition-colors ${
              filter === 'all'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All ({notifications.length})
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`h-8 px-3 rounded-lg text-[12.5px] font-medium transition-colors ${
              filter === 'unread'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>
      </div>

      {/* Notifications List */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/90 p-12 text-center shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Inbox className="w-5 h-5" />
          </div>
          <h3 className="text-[15px] font-medium text-slate-800">
            {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
          </h3>
          <p className="text-[12.5px] text-slate-500 max-w-sm mx-auto">
            You will receive instant alerts here when blood requests match your blood group or when system events occur.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                if (item.link) {
                  onNavigate(item.link);
                }
              }}
              className={`bg-white rounded-xl border p-4 shadow-xs transition-all flex items-start justify-between gap-3 cursor-pointer hover:border-slate-300 ${
                !item.isRead ? 'border-red-200/90 bg-red-50/20' : 'border-slate-200/80'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="p-2 rounded-lg bg-slate-50 border border-slate-100 shrink-0 mt-0.5">
                  {getIcon(item.type)}
                </span>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[13.5px] font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <span
                      className={`text-[10.5px] font-medium px-2 py-0.5 rounded-full border ${getBadgeStyle(
                        item.type
                      )}`}
                    >
                      {item.type}
                    </span>
                    {!item.isRead && (
                      <span className="w-2 h-2 rounded-full bg-red-600" title="Unread" />
                    )}
                  </div>
                  <p className="text-[12.5px] text-slate-600 leading-relaxed">
                    {item.message}
                  </p>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400 pt-1">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(item.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {item.link && (
                <div className="text-slate-400 hover:text-slate-600 self-center">
                  <ChevronRight className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsCenter;
