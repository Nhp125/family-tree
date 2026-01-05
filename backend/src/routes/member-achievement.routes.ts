import { Router } from 'express';
import memberAchievementController from '../controllers/member-achievement.controller';
import { authenticateToken } from '../middleware/auth';
import { validate, memberAchievementSchema } from '../middleware/validation';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: MemberAchievements
 *   description: Thành tích cá nhân gắn với thành viên gia phả
 */

/**
 * @swagger
 * /api/members/{memberId}/achievements:
 *   get:
 *     summary: Lấy danh sách thành tích cá nhân của một thành viên
 *     tags: [MemberAchievements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Danh sách thành tích cá nhân
 */
router.get('/members/:memberId/achievements', authenticateToken, (req, res) =>
  memberAchievementController.listByMember(req, res),
);

/**
 * @swagger
 * /api/members/{memberId}/achievements:
 *   post:
 *     summary: Tạo thành tích cá nhân cho một thành viên
 *     tags: [MemberAchievements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: memberId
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
 *               achievedAt:
 *                 type: string
 *                 format: date-time
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Tạo thành tích cá nhân thành công
 */
router.post(
  '/members/:memberId/achievements',
  authenticateToken,
  validate(memberAchievementSchema),
  (req, res) => memberAchievementController.create(req, res),
);

/**
 * @swagger
 * /api/member-achievements/{id}:
 *   get:
 *     summary: Lấy chi tiết thành tích cá nhân
 *     tags: [MemberAchievements]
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
 *         description: Chi tiết thành tích cá nhân
 */
router.get('/member-achievements/:id', authenticateToken, (req, res) =>
  memberAchievementController.getById(req, res),
);

/**
 * @swagger
 * /api/member-achievements/{id}:
 *   put:
 *     summary: Cập nhật thành tích cá nhân (theo phân quyền nâng cao)
 *     tags: [MemberAchievements]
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
 *               achievedAt:
 *                 type: string
 *                 format: date-time
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Cập nhật thành tích cá nhân thành công
 */
router.put(
  '/member-achievements/:id',
  authenticateToken,
  validate(memberAchievementSchema),
  (req, res) => memberAchievementController.update(req, res),
);

/**
 * @swagger
 * /api/member-achievements/{id}:
 *   delete:
 *     summary: Xóa thành tích cá nhân (theo phân quyền nâng cao)
 *     tags: [MemberAchievements]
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
 *         description: Xóa thành tích cá nhân thành công
 */
router.delete('/member-achievements/:id', authenticateToken, (req, res) =>
  memberAchievementController.delete(req, res),
);

/**
 * @swagger
 * /api/members/{memberId}/all-achievements:
 *   get:
 *     summary: Lấy tất cả thành tích liên quan đến một thành viên (cá nhân + chung)
 *     tags: [MemberAchievements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Danh sách tất cả thành tích liên quan
 */
router.get('/members/:memberId/all-achievements', authenticateToken, (req, res) =>
  memberAchievementController.getAllForMember(req, res),
);

export default router;
