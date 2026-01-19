import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';

const ForgotPasswordPage = () => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
            const response = await fetch(`${API_URL}/auth/forgot-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Không thể gửi mã xác thực');
            }

            navigate('/reset-password', { state: { email } });
        } catch (err) {
            console.error(err);
            setError(err.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen text-foreground relative overflow-hidden flex items-center justify-center">
            {/* Forgot Password Form Container */}
            <motion.div
                className="relative z-10 w-full max-w-md mx-auto px-6"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
            >
                {/* Card */}
                <div className="floating-content rounded-2xl p-8 cosmic-glow-hover backdrop-blur-cosmic">
                    {/* Header */}
                    <motion.div
                        className="text-center mb-6"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.3 }}
                    >
                        {/* Logo */}
                        <motion.div
                            className="flex items-center justify-center space-x-3 mb-2"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 1, delay: 0.5 }}
                        >
                            <img
                                src="https://ik.imagekit.io/thu2005/logo%201.png"
                                alt="RiO Universe Logo"
                                className="w-[200px] h-[90px] ml-2 object-contain transition-all duration-300 group-hover:scale-110"
                            />
                        </motion.div>

                        {/* Title */}
                        <h2 className="text-xl font-semibold text-foreground mb-4">
                            Quên mật khẩu
                        </h2>
                        <p className="text-muted-foreground">
                            Nhập email của bạn để nhận mã xác thực
                        </p>
                    </motion.div>



                    {error && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="mb-4 p-3 rounded bg-red-500/10 border border-red-500/50 text-red-200 text-sm text-center whitespace-pre-line"
                        >
                            {error}
                        </motion.div>
                    )}

                    {/* Form */}
                    <motion.form
                        onSubmit={handleSubmit}
                        className="space-y-6"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.6 }}
                    >
                        {/* Email Input */}
                        <div className="space-y-2">
                            <label htmlFor="email" className="text-sm font-medium text-foreground">
                                Email
                            </label>
                            <motion.input
                                type="email"
                                id="email"
                                name="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3 rounded-lg bg-input border border-accent/30 text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                                placeholder="Nhập email của bạn"
                                required
                                disabled={isLoading}
                                whileFocus={{ scale: 1.02 }}
                                transition={{ duration: 0.2 }}
                            />
                        </div>

                        {/* Submit Button */}
                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <Button
                                type="submit"
                                variant="default"
                                size="lg"
                                disabled={isLoading}
                                className="w-full relative px-8 py-4 text-lg font-medium text-white hover:opacity-90 transition-all duration-300 rounded-full"
                                style={{
                                    background: 'linear-gradient(90deg, #BB98FF, #7262FF, #72E9FB)',
                                    backgroundSize: '200% 100%',
                                    animation: 'gradient 8s ease infinite',
                                    boxShadow: '0 0 15px rgba(114, 98, 255, 0.5)',
                                }}
                            >
                                {isLoading ? (
                                    <div className="flex items-center justify-center space-x-2">
                                        <motion.div
                                            className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                        />
                                        <span>Đang gửi...</span>
                                    </div>
                                ) : (
                                    'Gửi mã xác thực'
                                )}
                            </Button>
                        </motion.div>
                    </motion.form>

                    {/* Info Box */}
                    <motion.div
                        className="mt-6 p-4 rounded-lg bg-accent/5 border border-accent/20"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1, delay: 0.8 }}
                    >
                        <div className="flex items-start space-x-3">
                            <svg className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className="text-sm text-muted-foreground">
                                <p className="font-medium text-foreground mb-1">Lưu ý:</p>
                                <ul className="space-y-1 text-xs">
                                    <li>• Mã xác thực có hiệu lực trong 15 phút</li>
                                    <li>• Kiểm tra cả hộp thư spam nếu không thấy email</li>
                                    <li>• Không chia sẻ mã với bất kỳ ai</li>
                                </ul>
                            </div>
                        </div>
                    </motion.div>

                    {/* Back to Login */}
                    <motion.div
                        className="text-center mt-6"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1, delay: 1 }}
                    >
                        <Link
                            to="/login"
                            className="inline-flex items-center space-x-2 text-muted-foreground hover:text-accent transition-colors duration-300"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-current">
                                <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <span>Quay lại đăng nhập</span>
                        </Link>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

export default ForgotPasswordPage;
