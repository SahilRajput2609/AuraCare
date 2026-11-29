import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Bell,
  BellRing,
  CalendarCheck,
  CheckCheck,
  CreditCard,
  MessageCircle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { AppNotification, TabId } from '../types/auracare';

interface NotificationsScreenProps {
  notifications: AppNotification[];
  onBack: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDeleteNotification: (id: string) => void;
  onSendTestNotification: () => void;
  onNavigateTab: (tab: TabId) => void;
}

export const NotificationsScreen: React.FC<NotificationsScreenProps> = ({
  notifications,
  onBack,
  onMarkRead,
  onMarkAllRead,
  onDeleteNotification,
  onSendTestNotification,
  onNavigateTab,
}) => {
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );

  const handleEnableNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return;
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === 'granted') {
      new Notification('AuraCare Reminders Active', {
        body: 'You will receive gentle daily mood and session reminders.',
        icon: '/pwa-192x192.png',
      });
    }
  };

  const getIcon = (cat: AppNotification['category']) => {
    switch (cat) {
      case 'session':
        return CalendarCheck;
      case 'community':
        return MessageCircle;
      case 'billing':
        return CreditCard;
      default:
        return Sparkles;
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#7C3AED] shadow-xs border border-[#EDE9FE] hover:bg-[#EDE9FE] transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">Notifications</h2>
            <p className="text-xs text-gray-500 tabular-nums">
              {unreadCount} unread · Gentle reminders &amp; session alerts
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#EDE9FE] px-4 py-2 text-xs font-semibold text-[#7C3AED] hover:bg-[#DDD6FE] whitespace-nowrap shrink-0"
          >
            <CheckCheck className="h-4 w-4" />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      <section className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
            <BellRing className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold text-[#1E1B4B]">
              Device Alert Status:{' '}
              <span className="text-[#7C3AED]">
                {permission === 'granted'
                  ? 'Enabled'
                  : permission === 'denied'
                    ? 'Blocked in browser'
                    : permission === 'unsupported'
                      ? 'In-app only'
                      : 'Not enabled'}
              </span>
            </h3>
            <p className="text-xs text-gray-500">
              Receive gentle reminders for daily mood check-ins and upcoming video sessions.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {permission === 'default' && (
            <button
              type="button"
              onClick={handleEnableNotifications}
              className="min-h-[42px] rounded-full bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9] whitespace-nowrap"
            >
              Enable Alerts
            </button>
          )}
          <button
            type="button"
            onClick={onSendTestNotification}
            className="min-h-[42px] rounded-full bg-[#EDE9FE] px-4 py-2 text-xs font-semibold text-[#7C3AED] hover:bg-[#DDD6FE] whitespace-nowrap"
          >
            Send Test Alert
          </button>
        </div>
      </section>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center border border-[#EDE9FE]">
            <Bell className="mx-auto h-8 w-8 text-[#7C3AED]" />
            <h3 className="mt-3 font-display text-base font-semibold text-[#1E1B4B]">
              All caught up
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              Your reminders, session updates, and community alerts will appear here.
            </p>
          </div>
        ) : (
          notifications.map((item) => {
            const Icon = getIcon(item.category);
            return (
              <motion.div
                key={item.id}
                layout
                className={`rounded-3xl p-4 sm:p-5 border transition-colors flex items-start gap-3.5 ${
                  item.read
                    ? 'bg-white border-[#EDE9FE]'
                    : 'bg-[#EDE9FE]/55 border-[#C4B5FD]'
                }`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[#7C3AED] border border-[#EDE9FE]">
                  <Icon className="h-5 w-5" />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onMarkRead(item.id);
                    if (item.targetTab) {
                      onNavigateTab(item.targetTab);
                    }
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-semibold text-[#1E1B4B]">
                      {item.title}
                    </h3>
                    <span className="text-[11px] text-gray-500 shrink-0 tabular-nums">
                      {item.timeLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-gray-600">{item.body}</p>
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteNotification(item.id)}
                  aria-label="Dismiss notification"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-white hover:text-red-600 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};
