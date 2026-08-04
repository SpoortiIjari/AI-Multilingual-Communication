import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { notificationAPI } from '../services/api';

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    notificationAPI.getAll()
      .then((response) => {
        const records = response.data?.data || [];
        setNotifications(records.map((record) => ({
          id: record.id,
          title: `Notification #${record.id}`,
          desc: `Campaign #${record.campaign_id} • Audience #${record.audience_id} • ${record.status}`,
          time: record.delivered_at || 'Pending',
          type: record.status === 'Delivered' ? 'success' : 'info',
          read: record.status === 'Delivered'
        })));
      })
      .catch(() => setNotifications([]));
  }, []);

  const addToast = ({ title, message, type = 'info', duration = 4000 }) => {
    const id = crypto.randomUUID();
    setToasts((previous) => [...previous, { id, title, message, type }]);
    window.setTimeout(() => setToasts((previous) => previous.filter((toast) => toast.id !== id)), duration);
  };

  const markAllAsRead = () => setNotifications((previous) => previous.map((notification) => ({ ...notification, read: true })));
  const addNotification = (notification) => setNotifications((previous) => [{ id: crypto.randomUUID(), time: 'Just now', read: false, ...notification }, ...previous]);
  const value = useMemo(() => ({ toasts, addToast, removeToast: (id) => setToasts((previous) => previous.filter((toast) => toast.id !== id)), notifications, unreadCount: notifications.filter((notification) => !notification.read).length, markAllAsRead, addNotification }), [toasts, notifications]);

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export const useNotifications = () => useContext(NotificationContext);
