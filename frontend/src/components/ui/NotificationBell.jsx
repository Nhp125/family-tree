import React, { useState, useEffect, useRef } from 'react';
import NotificationDropdown from './NotificationDropdown';
import NotificationDetailModal from './NotificationDetailModal';
import { fetchNotifications } from '../../services/notificationService';

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const ref = useRef(null);

  useEffect(() => {
    let mounted = true;
    fetchNotifications().then((data) => mounted && setNotifications(data));
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const [modalNotification, setModalNotification] = useState(null);
  const [busyId, setBusyId] = useState(null);

  return (
    <div className="relative mr-4" ref={ref}>
      <button
        aria-label="Thông báo"
        onClick={() => setIsOpen((v) => !v)}
        className="relative p-2 rounded-full hover:bg-accent/10 transition-colors focus:outline-none"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 text-foreground"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-semibold leading-none text-white bg-red-500 rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <NotificationDropdown
          notifications={notifications}
          onClose={() => setIsOpen(false)}
          onMarkAsRead={(id) =>
            setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
          }
          onOpenDetail={(n) => setModalNotification(n)}
        />
      )}

      {modalNotification && (
        <NotificationDetailModal
          notification={modalNotification}
          busy={busyId === modalNotification.id}
          onClose={() => setModalNotification(null)}
          onAccept={async () => {
            setBusyId(modalNotification.id);
            // TODO: implement accept (API / Firebase)
            await new Promise((r) => setTimeout(r, 700));
            setNotifications((prev) =>
              prev.map((n) => (n.id === modalNotification.id ? { ...n, read: true } : n))
            );
            setBusyId(null);
            setModalNotification(null);
          }}
          onReject={async () => {
            setBusyId(modalNotification.id);
            // TODO: implement reject
            await new Promise((r) => setTimeout(r, 700));
            setNotifications((prev) =>
              prev.map((n) => (n.id === modalNotification.id ? { ...n, read: true } : n))
            );
            setBusyId(null);
            setModalNotification(null);
          }}
        />
      )}
    </div>
  );
};

export default NotificationBell;
