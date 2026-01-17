import React, { useState, useEffect } from 'react';
import { X, User, Calendar, MessageSquare, CheckCircle2, XCircle, Link2, UserPlus, Loader2 } from 'lucide-react';
import { getJoinRequestSuggestions, approveJoinRequestWithLink, handleJoinRequest } from '../../services/notificationService';

/**
 * Enhanced modal for JOIN_REQUEST notifications with link suggestions
 */
const JoinRequestModal = ({ notification, onClose, onSuccess, busy: externalBusy }) => {
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState(null);
  const [error, setError] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [processing, setProcessing] = useState(false);

  const familyId = notification?.familyId;
  const requestId = notification?.data?.requestId || notification?.refId;

  // Fetch suggestions on mount
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!familyId || !requestId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await getJoinRequestSuggestions(familyId, requestId);
        setSuggestions(data);
      } catch (err) {
        console.error('Failed to fetch suggestions:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestions();
  }, [familyId, requestId]);

  // Handle approve with link option
  const handleApprove = async (linkOption, memberId = null) => {
    try {
      setProcessing(true);
      await approveJoinRequestWithLink(familyId, requestId, linkOption, memberId);
      onSuccess?.();
    } catch (err) {
      console.error('Failed to approve:', err);
      alert('Không thể chấp nhận: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  // Handle reject
  const handleReject = async () => {
    try {
      setProcessing(true);
      await handleJoinRequest(familyId, requestId, 'REJECT');
      onSuccess?.();
    } catch (err) {
      console.error('Failed to reject:', err);
      alert('Không thể từ chối: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  const isBusy = processing || externalBusy;

  // Lock body scroll when modal is open
  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = 'hidden';
    // Prevent touch move on body
    const preventTouchMove = (e) => {
      // Allow scrolling inside the modal content if needed
      if (!e.target.closest('.modal-content')) {
        e.preventDefault();
      }
    };
    document.addEventListener('touchmove', preventTouchMove, { passive: false });
    
    return () => {
      document.body.style.overflow = originalStyle;
      document.removeEventListener('touchmove', preventTouchMove);
    };
  }, []);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center animate-in fade-in duration-200"
      style={{ 
        touchAction: 'none',
        overscrollBehavior: 'contain',
      }}
    >
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
        onClick={onClose}
        onTouchMove={(e) => e.preventDefault()}
        style={{ touchAction: 'none' }}
      />

      <div
        className="modal-content relative max-w-2xl w-full mx-4 bg-gradient-to-br from-background/98 via-primary/95 to-background/98 backdrop-blur-cosmic border mystical-border rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[90vh] flex flex-col"
        style={{ 
          boxShadow: '0 0 60px rgba(114, 98, 255, 0.4), 0 20px 60px rgba(0, 0, 0, 0.6)',
          touchAction: 'pan-y',
        }}
        onTouchMove={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b mystical-border bg-gradient-to-r from-secondary/10 to-accent/10">
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-accent" />
            Yêu cầu gia nhập gia đình
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/10 transition-all duration-200 group"
          >
            <X className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {/* Requester Info */}
          <div className="flex items-start gap-3 p-3 rounded-lg bg-gradient-to-r from-secondary/5 to-accent/5 border border-border/30">
            <User className="w-4 h-4 text-secondary mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-muted-foreground mb-1">Người yêu cầu</p>
              <p className="text-sm font-semibold text-foreground">{notification?.actorName || notification?.data?.personName}</p>
            </div>
          </div>

          {notification?.message && (
            <div className="flex items-start gap-3 p-3 rounded-lg bg-gradient-to-r from-primary/10 to-secondary/10 border border-border/30">
              <MessageSquare className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-muted-foreground mb-1">Lời nhắn</p>
                <p className="text-sm text-foreground leading-relaxed">{notification.message}</p>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3 p-3 rounded-lg bg-gradient-to-r from-muted/20 to-border/20 border border-border/30">
            <Calendar className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-muted-foreground mb-1">Thời gian</p>
              <p className="text-sm font-semibold text-foreground">
                {new Date(notification?.createdAt).toLocaleString('vi-VN')}
              </p>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-accent" />
              <span className="ml-2 text-muted-foreground">Đang tìm gợi ý liên kết...</span>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="p-4 rounded-lg bg-error/10 border border-error/30 text-error">
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Suggestions */}
          {!loading && suggestions && (
            <div className="space-y-4">
              {/* Auto Match */}
              <div className="p-4 rounded-lg border border-border/30 bg-gradient-to-r from-success/5 to-accent/5">
                <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-success" />
                  Tự động liên kết
                </h4>
                {suggestions.autoMatch?.found ? (
                  <div className="space-y-2">
                    <p className="text-xs text-success">
                      ✓ Tìm thấy thành viên trùng khớp hoàn toàn (tên + email)
                    </p>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-success/10 border border-success/30">
                      <User className="w-5 h-5 text-success" />
                      <div>
                        <p className="text-sm font-semibold text-foreground">{suggestions.autoMatch.member.name}</p>
                        <p className="text-xs text-muted-foreground">{suggestions.autoMatch.member.email}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Không tìm thấy thành viên trùng khớp hoàn toàn (tên + email)
                  </p>
                )}
              </div>

              {/* Possible Matches */}
              {suggestions.possibleMatches?.length > 0 && (
                <div className="p-4 rounded-lg border border-border/30 bg-gradient-to-r from-warning/5 to-secondary/5">
                  <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                    <User className="w-4 h-4 text-warning" />
                    Có thể liên kết ({suggestions.possibleMatches.length})
                  </h4>
                  <p className="text-xs text-muted-foreground mb-3">
                    Chọn một thành viên để liên kết thủ công:
                  </p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {suggestions.possibleMatches.map((member) => (
                      <label
                        key={member.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                          selectedMember === member.id
                            ? 'border-accent bg-accent/10'
                            : 'border-border/30 hover:border-accent/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="selectedMember"
                          value={member.id}
                          checked={selectedMember === member.id}
                          onChange={() => setSelectedMember(member.id)}
                          className="sr-only"
                        />
                        <User className="w-4 h-4 text-muted-foreground" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-foreground">{member.name}</p>
                          {member.email && (
                            <p className="text-xs text-muted-foreground">{member.email}</p>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-accent">
                          {Math.round(member.similarity * 100)}%
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="px-6 py-4 border-t mystical-border bg-gradient-to-r from-secondary/5 to-accent/5">
          <div className="flex flex-wrap gap-3 justify-end">
            {/* Reject */}
            <button
              onClick={handleReject}
              disabled={isBusy}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-br from-error/90 to-warning/90 hover:from-error hover:to-warning text-white text-sm font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <XCircle className="w-4 h-4" />
              Từ chối
            </button>

            {/* Auto Link - only if autoMatch found */}
            {!loading && suggestions?.autoMatch?.found && (
              <button
                onClick={() => handleApprove('AUTO')}
                disabled={isBusy}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-br from-success/90 to-accent/90 hover:from-success hover:to-accent text-primary-foreground text-sm font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Link2 className="w-4 h-4" />
                Tự động liên kết
              </button>
            )}

            {/* Manual Link - only if member selected */}
            {!loading && selectedMember && (
              <button
                onClick={() => handleApprove('MANUAL', selectedMember)}
                disabled={isBusy}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-br from-warning/90 to-secondary/90 hover:from-warning hover:to-secondary text-white text-sm font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <User className="w-4 h-4" />
                Liên kết đã chọn
              </button>
            )}

            {/* No Link - always available */}
            <button
              onClick={() => handleApprove('NEW')}
              disabled={isBusy || loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-br from-accent/90 to-secondary/90 hover:from-accent hover:to-secondary text-primary-foreground text-sm font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CheckCircle2 className="w-4 h-4" />
              Chấp nhận (không liên kết)
            </button>
          </div>
          
          {isBusy && (
            <div className="flex items-center justify-center mt-3">
              <Loader2 className="w-4 h-4 animate-spin text-accent mr-2" />
              <span className="text-sm text-muted-foreground">Đang xử lý...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JoinRequestModal;
