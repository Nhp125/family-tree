import { Router } from 'express';
import achievementController from '../controllers/achievement.controller';
import { authenticateToken } from '../middleware/auth';
import { validate, achievementSchema } from '../middleware/validation';
import { uploadMultiple, handleAchievementImagesUpload } from '../middleware/upload';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Achievements
 *   description: Thành tích chung của gia đình
 */

/**
 * @swagger
 * /api/families/{familyId}/achievements:
 *   get:
 *     summary: Lấy danh sách thành tích của gia đình
 *     tags: [Achievements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: familyId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *       - in: query
 *         name: fromYear
 *         schema:
 *           type: integer
 *       - in: query
 *         name: toYear
 *         schema:
 *           type: integer
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [achievedAt, createdAt]
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Danh sách thành tích
 */
router.get('/families/:familyId/achievements', authenticateToken, (req, res) =>
  achievementController.list(req, res),
);

/**
 * @swagger
 * /api/families/{familyId}/achievements:
 *   post:
 *     summary: Tạo thành tích mới cho gia đình
 *     tags: [Achievements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: familyId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - category
 *               - achievedBy
 *               - achievedAt
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               customCategory:
 *                 type: string
 *               achievedBy:
 *                 type: string
 *               achievedAt:
 *                 type: string
 *                 format: date-time
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Tạo thành tích thành công
 */
router.post(
  '/families/:familyId/achievements',
  authenticateToken,
  // Nếu gửi kèm file ảnh, client nên dùng multipart/form-data với field "files"
  uploadMultiple('files', 10),
  handleAchievementImagesUpload,
  validate(achievementSchema),
  (req, res) => achievementController.create(req, res),
);

/**
 * @swagger
 * /api/achievements/{id}:
 *   get:
 *     summary: Lấy chi tiết thành tích
 *     tags: [Achievements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Chi tiết thành tích
 */
router.get('/achievements/:id', authenticateToken, (req, res) =>
  achievementController.getById(req, res),
);

/**
 * @swagger
 * /api/achievements/{id}:
 *   put:
 *     summary: Cập nhật thành tích (theo phân quyền nâng cao)
 *     tags: [Achievements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               customCategory:
 *                 type: string
 *               achievedBy:
 *                 type: string
 *               achievedAt:
 *                 type: string
 *                 format: date-time
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Cập nhật thành tích thành công
 */
router.put(
  '/achievements/:id',
  authenticateToken,
  validate(achievementSchema),
  (req, res) => achievementController.update(req, res),
);

/**
 * @swagger
 * /api/achievements/{id}:
 *   delete:
 *     summary: Xóa thành tích (theo phân quyền nâng cao)
 *     tags: [Achievements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Xóa thành tích thành công
 */
router.delete('/achievements/:id', authenticateToken, (req, res) =>
  achievementController.delete(req, res),
);

/**
 * @swagger
 * /api/achievements/{id}/like:
 *   post:
 *     summary: Like / Unlike thành tích
 *     tags: [Achievements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Trạng thái like hiện tại
 */
router.post('/achievements/:id/like', authenticateToken, (req, res) =>
  achievementController.toggleLike(req, res),
);

/**
 * @swagger
 * /api/achievements/{id}/images:
 *   post:
 *     summary: Tải lên nhiều hình ảnh cho thành tích
 *     tags: [Achievements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Thêm hình ảnh vào thành tích thành công
 */
router.post(
  '/achievements/:id/images',
  authenticateToken,
  uploadMultiple('images', 10),
  handleAchievementImagesUpload,
  (req, res) => achievementController.appendImages(req, res),
);

export default router;
