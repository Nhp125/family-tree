import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  getDeletedMembers,
  restoreMember,
  permanentlyDeleteMember,
} from '../../../services/memberService';

const DeletedMembersModal = ({ isOpen, onClose, familyId, onRestoreSuccess }) => {
  const [deletedMembers, setDeletedMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    if (isOpen && familyId) {
      fetchDeletedMembers();
    }
  }, [isOpen, familyId]);

  const fetchDeletedMembers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getDeletedMembers(familyId);
      setDeletedMembers(data || []);
    } catch (err) {
      console.error('Failed to fetch deleted members:', err);
      setError(err.message || 'Không thể tải danh sách thành viên đã xóa');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (memberId) => {
    try {
      setActionLoading(memberId);
      await restoreMember(familyId, memberId);
      // Remove from list
      setDeletedMembers((prev) => prev.filter((m) => m.id !== memberId));
      // Notify parent to refresh
      if (onRestoreSuccess) onRestoreSuccess();
    } catch (err) {
      console.error('Failed to restore member:', err);
      setError(err.message || 'Không thể khôi phục thành viên');
    } finally {
      setActionLoading(null);
    }
  };

  const handlePermanentDelete = async (memberId, memberName) => {
    if (
      !window.confirm(
        `Bạn có chắc chắn muốn xóa vĩnh viễn "${memberName}"? Hành động này không thể hoàn tác!`
      )
    ) {
      return;
    }

    try {
      setActionLoading(memberId);
      await permanentlyDeleteMember(familyId, memberId);
      // Remove from list
      setDeletedMembers((prev) => prev.filter((m) => m.id !== memberId));
    } catch (err) {
      console.error('Failed to permanently delete member:', err);
      setError(err.message || 'Không thể xóa vĩnh viễn thành viên');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-background/80 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* Modal Content */}
        <motion.div
          className="relative w-full max-w-2xl bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden"
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/10 bg-white/5">
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-accent via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Thành viên đã xóa
              </h2>
              <p className="text-sm text-white/50 mt-1">
                Quản lý các thành viên đã bị xóa khỏi cây gia phả
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all hover:rotate-90 text-white/70 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mx-6 mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-4">
                <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
                <p className="text-white/50">Đang tải danh sách...</p>
              </div>
            ) : deletedMembers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-white/30">
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </div>
                <p className="text-lg font-medium">Thùng rác trống</p>
                <p className="text-sm mt-1">Không có thành viên nào đã bị xóa gần đây</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {deletedMembers.map((member) => (
                  <motion.div
                    key={member.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="group bg-white/5 border border-white/10 hover:border-accent/30 hover:bg-white/10 rounded-2xl p-4 transition-all duration-300 flex flex-col sm:flex-row items-center gap-4"
                  >
                    {/* Avatar & Info */}
                    <div className="flex items-center gap-4 flex-1 w-full">
                      <div className="relative">
                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-gray-800 to-black p-0.5 ring-2 ring-white/10 group-hover:ring-accent/50 transition-all overflow-hidden">
                          {member.avatar ? (
                            <img
                              src={member.avatar}
                              alt={member.name}
                              className="w-full h-full object-cover rounded-full"
                            />
                          ) : (
                            <div className="w-full h-full bg-white/5 flex items-center justify-center text-lg font-bold text-white/60">
                              {member.name?.charAt(0)?.toUpperCase()}
                            </div>
                          )}
                        </div>
                        {member.gender === 'MALE' ? (
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center border-2 border-black">
                            <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a1 1 0 011 1v1h2.5a.5.5 0 010 1H13v2.05a5.5 5.5 0 11-2 0V5H8.5a.5.5 0 010-1H11V3a1 1 0 011-1z" /></svg>
                          </div>
                        ) : member.gender === 'FEMALE' ? (
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-pink-500 rounded-full flex items-center justify-center border-2 border-black">
                            <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a5.5 5.5 0 11-5.5 5.5V17H4a.5.5 0 010-1h2v-2.5H3.5a.5.5 0 010-1H6V10a5.51 5.51 0 015.5-5.5V2h1zm0 2a3.5 3.5 0 103.5 3.5A3.5 3.5 0 0012 4z" /></svg>
                          </div>
                        ) : null}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-white truncate text-lg group-hover:text-accent transition-colors">
                          {member.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/50 mt-0.5">
                          <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/5 text-xs">
                            Đời {member.generation}
                          </span>
                          {member.birthDate && (
                            <span>{new Date(member.birthDate).getFullYear()}</span>
                          )}
                        </div>
                        <div className="text-xs text-white/30 mt-1 italic">
                          Đã xóa: {formatDate(member.deletedAt)}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                      <button
                        onClick={() => handleRestore(member.id)}
                        disabled={actionLoading === member.id}
                        className="flex-1 sm:flex-none px-4 py-2 bg-white/5 hover:bg-green-500/20 text-green-400/80 hover:text-green-400 border border-white/10 hover:border-green-500/50 rounded-xl transition-all flex items-center justify-center gap-2 group/btn disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Khôi phục thành viên"
                      >
                        {actionLoading === member.id ? (
                          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <svg className="w-4 h-4 group-hover/btn:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                        )}
                        <span className="hidden sm:inline">Khôi phục</span>
                      </button>
                      <button
                        onClick={() => handlePermanentDelete(member.id, member.name)}
                        disabled={actionLoading === member.id}
                        className="flex-1 sm:flex-none px-4 py-2 bg-white/5 hover:bg-red-500/20 text-red-400/80 hover:text-red-400 border border-white/10 hover:border-red-500/50 rounded-xl transition-all flex items-center justify-center gap-2 group/btn disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Xóa vĩnh viễn"
                      >
                        <svg className="w-4 h-4 group-hover/btn:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        <span className="hidden sm:inline">Xóa vĩnh viễn</span>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-white/10 bg-white/5 text-center">
             <p className="text-xs text-white/40">
              * Các thành viên đã khôi phục sẽ được tự động liên kết lại với mối quan hệ cũ nếu có thể.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default DeletedMembersModal;
