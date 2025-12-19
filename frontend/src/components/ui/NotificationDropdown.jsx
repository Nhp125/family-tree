import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// NotificationDetailModal is rendered at a higher level (NotificationBell)

const typeToText = (n) => {
  const actor = n.actorName ? `${n.actorName} ` : '';
  switch (n.type) {
    case 'JOIN_REQUEST':
      return `${actor}đã gửi yêu cầu tham gia cây.`;
    case 'JOIN_APPROVED':
      return `Yêu cầu tham gia cây được chấp thuận.`;
    case 'JOIN_REJECTED':
      return `Yêu cầu tham gia cây bị từ chối.`;
    case 'MEMBER_REQUEST':
      return `${actor}gửi yêu cầu phê duyệt chỉnh sửa thông tin.`;
    case 'MEMBER_APPROVED':
      return `Yêu cầu chỉnh sửa thông tin được chấp thuận.`;
    case 'MEMBER_REJECTED':
      return `Yêu cầu chỉnh sửa thông tin bị từ chối.`;
    case 'EVENT_REMINDER':
      return `Nhắc nhở sự kiện: ${n.title || ''}`;
    case 'NEW_ACHIEVEMENT':
      return `Gia đình có thành tích mới: ${n.title || ''}`;
    case 'ADMIN_TRANSFER':
      return `${actor}đã chuyển quyền quản trị.`;
    case 'BIRTHDAY_REMINDER':
      return `Sinh nhật sắp tới: ${n.personName || ''}`;
    case 'ANNIVERSARY_REMINDER':
      return `Kỷ niệm sắp tới: ${n.personName || ''}`;
    default:
      return n.message || 'Thông báo mới';
  }
};

const timeAgo = (ts) => {
  if (!ts) return '';
  const d = new Date(ts);
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
};

const iconMap = {
  JOIN_REQUEST: { emoji: '✉️', bg: 'bg-yellow-100', fg: 'text-yellow-600' },
  JOIN_APPROVED: { emoji: '✅', bg: 'bg-green-100', fg: 'text-green-600' },
  JOIN_REJECTED: { emoji: '❌', bg: 'bg-red-100', fg: 'text-red-600' },
  MEMBER_REQUEST: { emoji: '👤', bg: 'bg-indigo-100', fg: 'text-indigo-600' },
  MEMBER_APPROVED: { emoji: '👍', bg: 'bg-green-100', fg: 'text-green-600' },
  MEMBER_REJECTED: { emoji: '👎', bg: 'bg-red-100', fg: 'text-red-600' },
  EVENT_REMINDER: { emoji: '📅', bg: 'bg-blue-100', fg: 'text-blue-600' },
  NEW_ACHIEVEMENT: { emoji: '🏆', bg: 'bg-amber-100', fg: 'text-amber-600' },
  ADMIN_TRANSFER: { emoji: '🔁', bg: 'bg-teal-100', fg: 'text-teal-600' },
  BIRTHDAY_REMINDER: { emoji: '🎂', bg: 'bg-pink-100', fg: 'text-pink-600' },
  ANNIVERSARY_REMINDER: { emoji: '🎉', bg: 'bg-rose-100', fg: 'text-rose-600' },
  DEFAULT: { emoji: '🔔', bg: 'bg-accent/10', fg: 'text-accent' },
};

const getIconForType = (type) => {
  const info = iconMap[type] || iconMap.DEFAULT;
  return (
    <div
      className={`w-9 h-9 rounded-full flex items-center justify-center ${info.bg} ${info.fg} text-sm`}
      aria-hidden
    >
      <span className="select-none">{info.emoji}</span>
    </div>
  );
};

const isInlineRequest = (type) => {
  if (!type) return false;
  return type.startsWith('JOIN_') || type.startsWith('MEMBER_') || type === 'ADMIN_TRANSFER';
};

const getRouteForNotification = (n) => {
  switch (n.type) {
    case 'EVENT_REMINDER':
      return `/events/${n.refId || n.id}`;
    case 'NEW_ACHIEVEMENT':
      return `/achievements/${n.refId || n.id}`;
    case 'BIRTHDAY_REMINDER':
    case 'ANNIVERSARY_REMINDER':
      // birthday/anniversary should navigate to event page
      return `/events/${n.refId || n.id}`;
    case 'ADMIN_TRANSFER':
      return `/profile`;
    default:
      return `/notifications`;
  }
};

const NotificationDropdown = ({
  notifications = [],
  onClose = () => {},
  onMarkAsRead = () => {},
  onOpenDetail = () => {},
}) => {
  const navigate = useNavigate();

  return (
    <div className="absolute right-0 mt-3 w-96 max-h-96 overflow-auto rounded-xl bg-background/95 backdrop-blur-cosmic border mystical-border shadow-lg animate-in fade-in slide-in-from-top-5">
      <div className="px-4 py-3 border-b mystical-border flex items-center justify-between">
        <strong className="text-sm">Thông báo</strong>
        <button onClick={onClose} className="text-xs text-muted-foreground hover:text-foreground">
          Đóng
        </button>
      </div>
      <div>
        {notifications.length === 0 && (
          <div className="p-4 text-sm text-muted-foreground">Không có thông báo</div>
        )}

        {notifications.map((n) => (
          <div
            key={n.id}
            className="relative px-4 py-3 hover:bg-accent/5 transition-colors flex items-center space-x-3"
          >
            {!n.read && (
              <div className="absolute inset-0 bg-white/70 pointer-events-none rounded-md z-0" />
            )}
            <div className="flex-shrink-0 mt-0.5 z-10">{getIconForType(n.type)}</div>
            <div className="flex-1 z-10">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isInlineRequest(n.type)) {
                      onOpenDetail(n);
                      onClose();
                    } else {
                      const route = getRouteForNotification(n);
                      if (route) {
                        onClose();
                        navigate(route);
                      }
                    }
                  }}
                  className="text-left w-full"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-foreground">{typeToText(n)}</p>
                    <span className="text-xs text-muted-foreground ml-2">
                      {timeAgo(n.createdAt)}
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="px-4 py-3 border-t mystical-border text-center">
        <button className="text-xs text-accent">Xem tất cả</button>
      </div>
      {/* Modal is rendered by NotificationBell via onOpenDetail */}
    </div>
  );
};

export default NotificationDropdown;
