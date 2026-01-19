import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Button from '../../components/ui/Button';
import { isValidPassword, getPasswordStrength } from '../../utils/validators';

const ResetPasswordPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const emailFromState = location.state?.email || '';

    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        email: emailFromState,
        code: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordStrength, setPasswordStrength] = useState({ isValid: false, errors: [] });
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        if (!emailFromState) {
            navigate('/forgot-password');
        }
    }, [emailFromState, navigate]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (name === 'newPassword') setPasswordError('');
    };

    const handlePasswordBlur = () => {
        if (formData.newPassword) {
            const strength = getPasswordStrength(formData.newPassword);
            setPasswordStrength(strength);
            if (!strength.isValid) {
                setPasswordError('Mật khẩu chưa đủ mạnh');
            } else {
                setPasswordError('');
            }
        }
    };

    const handleVerifyCode = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
            const response = await fetch(`${API_URL}/auth/verify-reset-code`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: formData.email,
                    code: formData.code
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 410) {
                    throw new Error('Mã xác thực đã hết hạn. Vui lòng yêu cầu mã mới.');
                }
                throw new Error(data.error || 'Mã xác thực không đúng');
            }

            setStep(2);
        } catch (err) {
            console.error(err);
            setError(err.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.newPassword !== formData.confirmPassword) {
            setError('Mật khẩu xác nhận không khớp');
            return;
        }

        if (!isValidPassword(formData.newPassword)) {
            const strength = getPasswordStrength(formData.newPassword);
            setPasswordStrength(strength);
            setError('Mật khẩu chưa đủ mạnh');
            return;
        }

        setIsLoading(true);

        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
            const response = await fetch(`${API_URL}/auth/reset-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: formData.email,
                    code: formData.code,
                    newPassword: formData.newPassword
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 410) {
                    throw new Error('Mã xác thực đã hết hạn. Vui lòng yêu cầu mã mới.');
                }
                throw new Error(data.error || 'Không thể đặt lại mật khẩu');
            }

            setSuccess(true);

            // Navigate after 2 seconds so user can read the message
            setTimeout(() => {
                navigate('/login', { state: { email: formData.email } });
            }, 2000);
        } catch (err) {
            console.error(err);
            setError(err.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen text-foreground relative overflow-hidden flex items-center justify-center">
            <motion.div
                className="relative z-10 w-full max-w-md mx-auto px-6"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
            >
                <div className="floating-content rounded-2xl p-8 cosmic-glow-hover backdrop-blur-cosmic">
                    <motion.div
                        className="text-center mb-6"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.3 }}
                    >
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

                        <h2 className="text-xl font-semibold text-foreground mb-4">
                            {step === 1 ? 'Xác thực mã' : 'Đặt lại mật khẩu'}
                        </h2>
                        <p className="text-muted-foreground text-sm">
                            {step === 1 ? (
                                <>
                                    Nhập mã xác thực đã được gửi đến <br />
                                    <span className="text-accent font-medium">{formData.email}</span>
                                </>
                            ) : (
                                'Tạo mật khẩu mới cho tài khoản của bạn'
                            )}
                        </p>
                    </motion.div>

                    {success && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="mb-4 p-4 rounded-lg bg-green-500/10 border border-green-500/50 text-green-200 text-sm text-center"
                        >
                            <div className="flex items-center justify-center space-x-2 mb-2">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                <span className="font-medium">Thành công!</span>
                            </div>
                            <p>Bạn đã cập nhật mật khẩu thành công</p>
                        </motion.div>
                    )}

                    {error && (
                        <div className="mb-4 p-3 rounded bg-red-500/10 border border-red-500/50 text-red-200 text-sm text-center">
                            {error}
                        </div>
                    )}

                    {step === 1 && (
                        <motion.form
                            onSubmit={handleVerifyCode}
                            className="space-y-5"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, delay: 0.6 }}
                        >
                            <div className="space-y-2">
                                <label htmlFor="email" className="text-sm font-medium text-foreground">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 rounded-lg bg-input/50 border border-accent/20 text-text-secondary placeholder-text-secondary focus:outline-none transition-all duration-300 cursor-not-allowed"
                                    placeholder="Email của bạn"
                                    readOnly
                                />
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="code" className="text-sm font-medium text-foreground">
                                    Mã xác thực (6 số)
                                </label>
                                <motion.input
                                    type="text"
                                    id="code"
                                    name="code"
                                    value={formData.code}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 rounded-lg bg-input border border-accent/30 text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300 text-center text-2xl tracking-widest font-mono"
                                    placeholder="000000"
                                    maxLength={6}
                                    pattern="[0-9]{6}"
                                    required
                                    whileFocus={{ scale: 1.02 }}
                                    transition={{ duration: 0.2 }}
                                />
                            </div>

                            <motion.div
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="pt-2"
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
                                            <span>Đang xác thực...</span>
                                        </div>
                                    ) : (
                                        'Xác thực mã'
                                    )}
                                </Button>
                            </motion.div>
                        </motion.form>
                    )}

                    {step === 2 && !success && (
                        <motion.form
                            onSubmit={handleResetPassword}
                            className="space-y-6"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <div className="space-y-2">
                                <label htmlFor="newPassword" className="text-sm font-medium text-foreground">
                                    Mật khẩu mới
                                </label>
                                <motion.input
                                    type="password"
                                    id="newPassword"
                                    name="newPassword"
                                    value={formData.newPassword}
                                    onChange={handleInputChange}
                                    onBlur={handlePasswordBlur}
                                    className={`w-full px-4 py-3 rounded-lg bg-input border ${passwordError ? 'border-red-500' : 'border-accent/30'} text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 ${passwordError ? 'focus:ring-red-500' : 'focus:ring-accent'} focus:border-transparent transition-all duration-300`}
                                    placeholder="Tạo mật khẩu mới"
                                    required
                                    whileFocus={{ scale: 1.02 }}
                                    transition={{ duration: 0.2 }}
                                />
                                {passwordError && passwordStrength.errors.length > 0 && (
                                    <div className="mt-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                                        <p className="text-red-400 text-xs font-semibold mb-2">Mật khẩu cần có:</p>
                                        <ul className="space-y-1">
                                            {passwordStrength.errors.map((error, index) => (
                                                <li key={index} className="text-red-300 text-xs flex items-start">
                                                    <span className="mr-2">•</span>
                                                    <span>{error}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">
                                    Xác nhận mật khẩu
                                </label>
                                <motion.input
                                    type="password"
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 rounded-lg bg-input border border-accent/30 text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                                    placeholder="Nhập lại mật khẩu mới"
                                    required
                                    whileFocus={{ scale: 1.02 }}
                                    transition={{ duration: 0.2 }}
                                />
                            </div>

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
                                            <span>Đang xử lý...</span>
                                        </div>
                                    ) : (
                                        'Đặt lại mật khẩu'
                                    )}
                                </Button>
                            </motion.div>
                        </motion.form>
                    )}

                    {step === 1 && (
                        <motion.div
                            className="text-center mt-6"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 1, delay: 0.8 }}
                        >
                            <p className="text-sm text-muted-foreground">
                                Không nhận được mã?{' '}
                                <Link
                                    to="/forgot-password"
                                    className="text-accent hover:text-accent/80 font-medium transition-colors duration-300"
                                >
                                    Gửi lại
                                </Link>
                            </p>
                        </motion.div>
                    )}

                    <motion.div
                        className="text-center mt-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1, delay: 1 }}
                    >
                        <Link
                            to="/login"
                            className="inline-flex items-center space-x-2 text-muted-foreground hover:text-accent transition-colors duration-300 text-sm"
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

export default ResetPasswordPage;
