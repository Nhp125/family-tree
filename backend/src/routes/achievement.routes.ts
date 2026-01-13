import { Router } from 'express';
import { listFamilyAchievements, createFamilyAchievement, updateFamilyAchievement, deleteFamilyAchievement, toggleAchievementLike } from '../controllers/achievement.controller';
import { authenticateToken } from '../middleware/auth';
import { uploadMultiple, handleAchievementImagesUpload, handleUploadError } from '../middleware/upload';

const router = Router();

// /api/families/:familyId/achievements
router.get('/:familyId/achievements', authenticateToken, listFamilyAchievements);
router.post('/:familyId/achievements', authenticateToken, createFamilyAchievement);
router.patch('/:familyId/achievements/:achievementId', authenticateToken, updateFamilyAchievement);
router.delete('/:familyId/achievements/:achievementId', authenticateToken, deleteFamilyAchievement);
router.post('/:familyId/achievements/:achievementId/like', authenticateToken, toggleAchievementLike);

// Upload multiple achievement images: /api/families/:familyId/achievements/images
router.post(
	'/:familyId/achievements/images',
	authenticateToken,
	// field name "images" to match frontend FormData
	uploadMultiple('images', 10),
	handleAchievementImagesUpload,
	(req, res) => {
		// At this point, handleAchievementImagesUpload has populated req.body.imageUrls
		const urls = (req.body as any).imageUrls || [];
		res.status(200).json({ urls });
	}
);

// Upload error handler
router.use(handleUploadError);

export default router;
