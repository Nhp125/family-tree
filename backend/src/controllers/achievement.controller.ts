import { Request, Response } from 'express';
import { achievementService } from '../services/achievement.service';

export const listFamilyAchievements = async (req: Request, res: Response) => {
  try {
    const { familyId } = req.params as { familyId: string };
    const { name, category, generation, fromYear, toYear } = req.query;

    const filters = {
      name: typeof name === 'string' ? name : undefined,
      category: typeof category === 'string' ? category : undefined,
      generation: typeof generation === 'string' ? Number(generation) : undefined,
      fromYear: typeof fromYear === 'string' ? Number(fromYear) : undefined,
      toYear: typeof toYear === 'string' ? Number(toYear) : undefined,
    };

    const achievements = await achievementService.listFamilyAchievements(familyId, filters);
    return res.json({ data: achievements });
  } catch (error: any) {
    console.error('List achievements error:', error);
    return res.status(500).json({
      error: 'Failed to fetch achievements',
      details: error?.message ?? 'Unknown error',
      code: 'GET_ACHIEVEMENTS_FAILED',
    });
  }
};

export const createFamilyAchievement = async (req: Request, res: Response) => {
  try {
    const { familyId } = req.params as { familyId: string };
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized', code: 'UNAUTHORIZED' });
    }

    const {
      title,
      description,
      category,
      customCategory,
      achievedById,
      achievedByTextForFamily,
      achievedAt,
      images,
    } = req.body;

    if (!title || !category || !achievedAt) {
      return res.status(400).json({
        error: 'Missing required fields',
        code: 'VALIDATION_ERROR',
      });
    }

    const achievement = await achievementService.createAchievement({
      familyId,
      createdBy: userId,
      title,
      description,
      category,
      customCategory,
      achievedById,
      achievedByTextForFamily,
      achievedAt: new Date(achievedAt),
      images,
    });

    return res.status(201).json({ data: achievement });
  } catch (error: any) {
    console.error('Create achievement error:', error);
    return res.status(500).json({
      error: 'Failed to create achievement',
      details: error?.message ?? 'Unknown error',
      code: 'CREATE_ACHIEVEMENT_FAILED',
    });
  }
};

export const updateFamilyAchievement = async (req: Request, res: Response) => {
  try {
    const { familyId, achievementId } = req.params as {
      familyId: string;
      achievementId: string;
    };
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized', code: 'UNAUTHORIZED' });
    }

    const {
      title,
      description,
      category,
      customCategory,
      achievedById,
      achievedByTextForFamily,
      achievedAt,
      images,
    } = req.body;

    const payload: {
      title?: string;
      description?: string | null;
      category?: string;
      customCategory?: string | null;
      achievedById?: string | null;
      achievedByTextForFamily?: string | null;
      achievedAt?: Date | undefined;
      images?: string[];
    } = {
      title: title ?? undefined,
      description: typeof description !== 'undefined' ? description : undefined,
      category: category ?? undefined,
      customCategory: typeof customCategory !== 'undefined' ? customCategory : undefined,
      achievedById: typeof achievedById !== 'undefined' ? achievedById : undefined,
      achievedByTextForFamily:
        typeof achievedByTextForFamily !== 'undefined' ? achievedByTextForFamily : undefined,
      achievedAt: achievedAt ? new Date(achievedAt) : undefined,
    };

    if (Array.isArray(images)) {
      payload.images = images as string[];
    }

    const updated = await achievementService.updateAchievement(familyId, achievementId, payload);

    return res.json({ data: updated });
  } catch (error: any) {
    console.error('Update achievement error:', error);
    return res.status(500).json({
      error: 'Failed to update achievement',
      details: error?.message ?? 'Unknown error',
      code: 'UPDATE_ACHIEVEMENT_FAILED',
    });
  }
};

export const deleteFamilyAchievement = async (req: Request, res: Response) => {
  try {
    const { familyId, achievementId } = req.params as {
      familyId: string;
      achievementId: string;
    };
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized', code: 'UNAUTHORIZED' });
    }

    await achievementService.deleteAchievement(familyId, achievementId);

    return res.status(200).json({ message: 'Achievement deleted successfully' });
  } catch (error: any) {
    console.error('Delete achievement error:', error);
    return res.status(500).json({
      error: 'Failed to delete achievement',
      details: error?.message ?? 'Unknown error',
      code: 'DELETE_ACHIEVEMENT_FAILED',
    });
  }
};

export const toggleAchievementLike = async (req: Request, res: Response) => {
  try {
    const { familyId, achievementId } = req.params as {
      familyId: string;
      achievementId: string;
    };
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized', code: 'UNAUTHORIZED' });
    }

    const result = await achievementService.toggleLike(familyId, achievementId, userId);

    return res.status(200).json({ data: result });
  } catch (error: any) {
    console.error('Toggle like error:', error);
    return res.status(500).json({
      error: 'Failed to toggle like',
      details: error?.message ?? 'Unknown error',
      code: 'TOGGLE_LIKE_FAILED',
    });
  }
};
