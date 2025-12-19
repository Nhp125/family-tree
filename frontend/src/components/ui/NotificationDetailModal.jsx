import React from 'react';

const NotificationDetailModal = ({ notification, onClose, onAccept, onReject, busy }) => {
  if (!notification) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative max-w-md w-full mx-4 bg-background/95 backdrop-blur-cosmic border mystical-border rounded-xl shadow-lg p-6">
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-medium text-foreground">Chi tiết thông báo</h3>
          <button onClick={onClose} className="text-sm text-muted-foreground">
            Đóng
          </button>
        </div>

        <div className="mt-4 space-y-2 text-sm text-muted-foreground">
          {notification.actorName && (
            <div>
              Người gửi: <span className="text-foreground">{notification.actorName}</span>
            </div>
          )}
          {notification.title && (
            <div>
              Tiêu đề: <span className="text-foreground">{notification.title}</span>
            </div>
          )}
          {notification.personName && (
            <div>
              Liên quan: <span className="text-foreground">{notification.personName}</span>
            </div>
          )}
          {notification.message && (
            <div>
              Mô tả: <span className="text-foreground">{notification.message}</span>
            </div>
          )}
          <div>
            Thời gian:{' '}
            <span className="text-foreground">
              {new Date(notification.createdAt).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="mt-6 flex justify-end space-x-3">
          {onReject && (
            <button
              onClick={onReject}
              disabled={busy}
              className="px-3 py-1 rounded-md bg-red-600 text-white text-sm"
            >
              {busy ? 'Đang...' : 'Từ chối'}
            </button>
          )}
          {onAccept && (
            <button
              onClick={onAccept}
              disabled={busy}
              className="px-3 py-1 rounded-md bg-green-600 text-white text-sm"
            >
              {busy ? 'Đang...' : 'Chấp nhận'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationDetailModal;
