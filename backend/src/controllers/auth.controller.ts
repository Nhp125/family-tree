import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';

const authService = new AuthService();

export class AuthController {
    /**
     * POST /api/auth/register
     * Register a new user
     */
    async register(req: Request, res: Response) {
        try {
            const { email, password, name, phone } = req.body;

            // Basic validation
            if (!email || !password || !name) {
                return res.status(400).json({
                    error: 'Email, password, and name are required'
                });
            }

            const result = await authService.register({ email, password, name, phone });

            return res.status(201).json({
                message: 'User registered successfully',
                data: result
            });
        } catch (error: any) {
            console.error('Register error:', error);

            // Handle specific errors
            if (error.message === 'Email already registered') {
                return res.status(409).json({
                    error: error.message
                });
            }

            return res.status(400).json({
                error: error.message || 'Registration failed'
            });
        }
    }

    /**
     * POST /api/auth/login
     * Login user with email and password
     */
    async login(req: Request, res: Response) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({
                    error: 'Email and password are required'
                });
            }

            const result = await authService.login(email, password);

            return res.status(200).json({
                message: 'Login successful',
                data: result
            });
        } catch (error: any) {
            console.error('Login error:', error);

            if (error.message === 'Invalid credentials') {
                return res.status(401).json({
                    error: error.message
                });
            }

            return res.status(400).json({
                error: error.message || 'Login failed'
            });
        }
    }

    /**
     * GET /api/auth/profile
     * Get current user profile (protected route)
     */
    async getProfile(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const user = await authService.getProfile(req.user.id);

            return res.status(200).json({
                data: user
            });
        } catch (error: any) {
            console.error('Get profile error:', error);

            if (error.message === 'User not found') {
                return res.status(404).json({
                    error: error.message
                });
            }

            return res.status(400).json({
                error: error.message || 'Failed to get profile'
            });
        }
    }

    /**
     * PUT /api/auth/profile
     * Update user profile (protected route)
     */
    async updateProfile(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const {
                name,
                phone,
                avatar,
                gender,
                birthDate,
                bio
            } = req.body;

            const user = await authService.updateProfile(req.user.id, {
                name,
                phone,
                avatar,
                gender,
                birthDate,
                bio,
            });

            return res.status(200).json({
                message: 'Profile updated successfully',
                data: user
            });
        } catch (error: any) {
            console.error('Update profile error:', error);
            return res.status(400).json({
                error: error.message || 'Profile update failed'
            });
        }
    }

    /**
     * POST /api/auth/google
     * Login with Google OAuth
     */
    async googleLogin(req: Request, res: Response) {
        try {
            const { token } = req.body;

            if (!token) {
                return res.status(400).json({
                    error: 'Google token is required'
                });
            }

            const result = await authService.googleLogin(token);

            return res.status(200).json({
                message: 'Google login successful',
                data: result
            });
        } catch (error: any) {
            console.error('Google login error:', error);
            return res.status(401).json({
                error: error.message || 'Google authentication failed'
            });
        }
    }
    /**
     * PUT /api/auth/change-password
     * Change user password (protected route)
     */
    async changePassword(req: Request, res: Response) {
        try {
            // Check if the user is already logged in
            if (!req.user) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { oldPassword, newPassword } = req.body;

            if (!oldPassword || !newPassword) {
                return res.status(400).json({
                    error: 'Bạn cần nhập đầy đủ thông tin để thay đổi mật khẩu'
                });
            }

            if (oldPassword === newPassword) {
                return res.status(400).json({
                    error: 'Mật khẩu mới không được trùng với mật khẩu cũ'
                });
            }

            await authService.changePassword(req.user.id, { oldPassword, newPassword });

            return res.status(200).json({
                message: 'Cập nhật mật khẩu thành công'
            });
        } catch (error: any) {
            console.error('Lỗi cập nhật mật khẩu:', error);

            if (error.message === 'Mật khẩu cũ không đúng') {
                return res.status(400).json({
                    error: error.message
                });
            }

            return res.status(400).json({
                error: error.message || 'Không thể cập nhật mật khẩu'
            });
        }
    }

    /**
     * POST /api/auth/upload-avatar
     * Upload user avatar (protected route)
     */
    async uploadAvatar(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // avatarUrl is set by processAvatarUpload middleware
            const avatarUrl = req.body.avatarUrl;

            if (!avatarUrl) {
                return res.status(400).json({ error: 'Không thể tải lên ảnh đại diện' });
            }

            // Update user avatar in database
            const user = await authService.updateProfile(req.user.id, {
                avatar: avatarUrl,
            });

            return res.status(200).json({
                message: 'Cập nhật ảnh đại diện thành công',
                data: {
                    avatar: user.avatar,
                    user: {
                        id: user.id,
                        email: user.email,
                        name: user.name,
                        avatar: user.avatar,
                        phone: user.phone,
                        gender: user.gender,
                        birthDate: user.birthDate,
                        bio: user.bio,
                        createdAt: user.createdAt,
                    },
                },
            });
        } catch (error: any) {
            console.error('Đăng tải lên ảnh đại diện lỗi:', error);
            return res.status(400).json({
                error: error.message || 'Không thể tải lên ảnh đại diện'
            });
        }
    }

    async forgotPassword(req: Request, res: Response) {
        try {
            const { email } = req.body;
            if (!email) {
                return res.status(400).json({ error: 'Email is required' });
            }
            const result = await authService.requestPasswordReset(email);
            return res.status(200).json(result);
        } catch (error: any) {
            console.error('Forgot password error:', error);
            return res.status(400).json({ error: error.message });
        }
    }

    async verifyResetCode(req: Request, res: Response) {
        try {
            const { email, code } = req.body;
            if (!email || !code) {
                return res.status(400).json({ error: 'Email and code are required' });
            }
            const result = await authService.verifyResetCode(email, code);
            return res.status(200).json(result);
        } catch (error: any) {
            console.error('Verify reset code error:', error);
            return res.status(400).json({ error: error.message });
        }
    }

    async resetPassword(req: Request, res: Response) {
        try {
            const { email, code, newPassword } = req.body;
            if (!email || !code || !newPassword) {
                return res.status(400).json({ error: 'Email, code, and new password are required' });
            }
            if (newPassword.length < 6) {
                return res.status(400).json({ error: 'Password must be at least 6 characters long' });
            }
            const result = await authService.resetPassword(email, code, newPassword);
            return res.status(200).json(result);
        } catch (error: any) {
            console.error('Reset password error:', error);
            return res.status(400).json({ error: error.message });
        }
    }
}
