import React, { useState } from 'react';
import { NotificationsCenter } from '../components/notifications/NotificationsCenter';
import { NotificationItem, PageView } from '../types';

interface NotificationsPageProps {
  onNavigate: (page: string, params?: any) => void;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_1',
    userId: 'user_current',
    title: 'Urgent O- Negative Blood Needed',
    message: 'NIMHANS Hospital has requested 3 units of O- blood for emergency surgery.',
    type: 'emergency',
    link: 'emergency',
    isRead: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'notif_2',
    userId: 'user_current',
    title: 'Donor Profile Verified',
    message: 'Your voluntary donor profile has been verified by the medical board.',
    type: 'verification',
    link: 'dashboard',
    isRead: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export const NotificationsPage: React.FC<NotificationsPageProps> = ({ onNavigate }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <NotificationsCenter
      notifications={notifications}
      onMarkAllRead={handleMarkAllRead}
      onNavigate={(page: PageView) => onNavigate(page)}
    />
  );
};
