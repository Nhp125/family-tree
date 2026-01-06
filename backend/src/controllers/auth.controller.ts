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

            const { name, phone, avatar } = req.body;

            const user = await authService.updateProfile(req.user.id, { name, phone, avatar });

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
     * GET /api/auth/families/:familyId/linked-member
     * Resolve the primary linked member for current user within a family
     */
    async getLinkedMemberForFamily(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const familyId = req.params.familyId as string;
            const member = await authService.getLinkedMemberForFamily(req.user.id, familyId);

            if (!member) {
                return res.status(404).json({
                    error: 'No linked member found for this family',
                });
            }

            return res.status(200).json({ data: member });
        } catch (error: any) {
            console.error('Get linked member for family error:', error);
            return res.status(400).json({
                error: error.message || 'Failed to resolve linked member',
            });
        }
    }
}
