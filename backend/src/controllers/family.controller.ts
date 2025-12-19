import { Request, Response } from 'express';
import { FamilyService } from '../services/family.service';

const familyService = new FamilyService();

export class FamilyController {
    /**
     * POST /api/families
     * Create a new family
     */
    async createFamily(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { name, description } = req.body;

            if (!name || name.trim().length === 0) {
                return res.status(400).json({
                    error: 'Family name is required'
                });
            }

            const family = await familyService.createFamily(req.user.id, {
                name: name.trim(),
                description: description?.trim()
            });

            return res.status(201).json({
                message: 'Family created successfully',
                data: family
            });
        } catch (error: any) {
            console.error('Create family error:', error);
            return res.status(400).json({
                error: error.message || 'Failed to create family'
            });
        }
    }

    /**
     * GET /api/families
     * Get all families where user is admin or member
     */
    async getUserFamilies(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const families = await familyService.getUserFamilies(req.user.id);

            return res.status(200).json({
                data: families
            });
        } catch (error: any) {
            console.error('Get families error:', error);
            return res.status(400).json({
                error: error.message || 'Failed to get families'
            });
        }
    }

    /**
     * GET /api/families/:id
     * Get family details by ID
     */
    async getFamilyById(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { id } = req.params;

            if (!id) {
                return res.status(400).json({ error: 'Family ID is required' });
            }

            const family = await familyService.getFamilyById(id, req.user.id);

            return res.status(200).json({
                data: family
            });
        } catch (error: any) {
            console.error('Get family error:', error);

            if (error.message === 'Family not found') {
                return res.status(404).json({ error: error.message });
            }

            if (error.message === 'You do not have access to this family') {
                return res.status(403).json({ error: error.message });
            }

            return res.status(400).json({
                error: error.message || 'Failed to get family'
            });
        }
    }

    /**
     * PUT /api/families/:id
     * Update family information (admin only)
     */
    async updateFamily(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { id } = req.params;
            const { name, description } = req.body;

            if (!id) {
                return res.status(400).json({ error: 'Family ID is required' });
            }

            const family = await familyService.updateFamily(id, req.user.id, {
                name: name?.trim(),
                description: description?.trim()
            });

            return res.status(200).json({
                message: 'Family updated successfully',
                data: family
            });
        } catch (error: any) {
            console.error('Update family error:', error);

            if (error.message === 'Family not found') {
                return res.status(404).json({ error: error.message });
            }

            if (error.message === 'Only admin can update family information') {
                return res.status(403).json({ error: error.message });
            }

            return res.status(400).json({
                error: error.message || 'Failed to update family'
            });
        }
    }

    /**
     * DELETE /api/families/:id
     * Delete family (admin only)
     */
    async deleteFamily(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { id } = req.params;

            if (!id) {
                return res.status(400).json({ error: 'Family ID is required' });
            }

            const result = await familyService.deleteFamily(id, req.user.id);

            return res.status(200).json(result);
        } catch (error: any) {
            console.error('Delete family error:', error);

            if (error.message === 'Family not found') {
                return res.status(404).json({ error: error.message });
            }

            if (error.message === 'Only admin can delete family') {
                return res.status(403).json({ error: error.message });
            }

            return res.status(400).json({
                error: error.message || 'Failed to delete family'
            });
        }
    }
}
