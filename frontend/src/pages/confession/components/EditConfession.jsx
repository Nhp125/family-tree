import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const EditConfession = ({ confession, onUpdate, onBack }) => {
    const [formData, setFormData] = useState({
        name: '',
        content: '',
        isAnonymous: false,
    });

    const [notification, setNotification] = useState(null);

    // Load confession data when component mounts or changes
    useEffect(() => {
        if (confession) {
            setFormData({
                name: confession.name === 'Ẩn danh' ? '' : confession.name,
                content: confession.content || '',
                isAnonymous: confession.isAnonymous || false,
            });
        }
    }, [confession]);

    const showNotification = (message, type = 'success') => {
        setNotification({ message, type });
    };

    const closeNotification = () => {
        setNotification(null);
    };



    // Handle form submission
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.content.trim()) return;

        // Call update handler
        onUpdate({
            ...formData,
            name: formData.isAnonymous ? 'Ẩn danh' : formData.name || 'Ẩn danh',
            id: confession.id, // Preserve ID
        });

        // Show success notification
        showNotification('Cập nhật tâm sự thành công!', 'success');

        // Return to list after delay
        setTimeout(() => {
            closeNotification();
            if (onBack) onBack();
        }, 500);
    };

    const handleToggle = () => {
        setFormData((prev) => ({
            ...prev,
            isAnonymous: !prev.isAnonymous,
            name: !prev.isAnonymous ? '' : prev.name,
        }));
    };

    return (
        <div className="max-w-3xl mx-auto py-8">
            {/* Header */}
            <motion.div
                className="text-center mb-8"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h2 className="text-3xl md:text-4xl font-accent bg-gradient-to-r from-secondary via-accent to-cosmic-energy bg-clip-text text-transparent mb-4">
                    Chỉnh sửa tâm sự
                </h2>
                <div className="w-24 h-px bg-gradient-to-r from-transparent via-accent to-transparent mx-auto"></div>
            </motion.div>

            <form onSubmit={handleSubmit}>
                <div className="backdrop-blur-sm bg-primary/10 border border-accent/20 rounded-3xl p-8 shadow-lg relative overflow-hidden">

                    {/* Cosmic Glow Effects */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl -z-10 transform translate-x-1/2 -translate-y-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/5 rounded-full blur-3xl -z-10 transform -translate-x-1/2 translate-y-1/2"></div>

                    {/* Name Input */}
                    <div className="mb-6">
                        <label className="block text-accent font-medium text-sm mb-2">Tên hiển thị</label>
                        <input
                            type="text"
                            placeholder={formData.isAnonymous ? 'Đang để ẩn danh' : 'Tên của bạn'}
                            value={formData.isAnonymous ? '' : formData.name}
                            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                            disabled={formData.isAnonymous}
                            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cosmic-energy focus:border-cosmic-energy focus:bg-white/15 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                    </div>

                    {/* Anonymous Toggle */}
                    <div className="mb-6">
                        <label className="flex items-center justify-start space-x-3 cursor-pointer p-4 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors">
                            <span className="text-sm font-medium text-muted-foreground w-20">Chế độ</span>

                            <div className="flex items-center gap-3">
                                <span className={`text-sm font-medium transition-colors ${!formData.isAnonymous ? 'text-accent' : 'text-muted-foreground'}`}>Công khai</span>
                                <motion.div
                                    className={`w-12 h-6 rounded-full p-1 transition-all duration-300 ${formData.isAnonymous ? 'bg-gradient-to-r from-secondary to-accent' : 'bg-muted'
                                        }`}
                                    onClick={handleToggle}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <motion.div
                                        className="w-4 h-4 bg-white rounded-full shadow-md"
                                        animate={{
                                            x: formData.isAnonymous ? 24 : 0,
                                        }}
                                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                    />
                                </motion.div>
                                <span className={`text-sm font-medium transition-colors ${formData.isAnonymous ? 'text-accent' : 'text-muted-foreground'}`}>Ẩn danh</span>
                            </div>
                        </label>
                    </div>

                    {/* Content Textarea */}
                    <div className="mb-8">
                        <label className="block text-accent font-medium text-sm mb-2">Nội dung tâm sự</label>
                        <textarea
                            placeholder="Chia sẻ những gì bạn đang nghĩ..."
                            value={formData.content}
                            onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
                            rows={8}
                            className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cosmic-energy focus:border-cosmic-energy focus:bg-white/15 transition-all duration-300 leading-relaxed resize-none"
                        />
                        <p className="text-xs text-right text-muted-foreground mt-2">
                            {formData.content.length} ký tự
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-white/10">
                        <motion.button
                            type="button"
                            onClick={onBack}
                            className="flex-1 px-8 py-3 rounded-xl font-medium text-muted-foreground border border-white/10 hover:bg-white/5 hover:text-white transition-all duration-300"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            Quay lại
                        </motion.button>

                        <motion.button
                            type="submit"
                            className="flex-1 cosmic-button px-8 py-3 rounded-xl font-medium text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-accent to-cosmic-energy"
                            disabled={!formData.content.trim()}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            Cập nhật
                        </motion.button>
                    </div>
                </div>
            </form>

            {/* Success Notification */}
            <AnimatePresence>
                {notification && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 20 }}
                        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-start gap-3 backdrop-blur-xl rounded-xl shadow-2xl p-5 w-full max-w-md"
                        style={{
                            zIndex: 10000000,
                            borderWidth: '2px',
                            borderColor: notification.type === 'success' ? '#10b981' : '#f59e0b',
                            backgroundColor: 'rgba(15, 23, 42, 0.98)'
                        }}
                    >
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${notification.type === 'success' ? 'bg-green-500/20' : 'bg-yellow-500/20'
                            }`}>
                            {notification.type === 'success' ? (
                                <svg className="w-7 h-7 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            ) : (
                                <svg className="w-7 h-7 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            )}
                        </div>
                        <div className="flex-1">
                            <h4 className="font-semibold mb-1" style={{ color: 'rgb(248, 250, 252)' }}>
                                {notification.type === 'success' ? 'Thành công' : 'Đang xử lý'}
                            </h4>
                            <p className="text-sm leading-relaxed" style={{ color: 'rgb(203, 213, 225)' }}>
                                {notification.message}
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );

};

export default EditConfession;
