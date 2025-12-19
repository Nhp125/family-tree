import { Router } from 'express';
import { FamilyController } from '../controllers/family.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const familyController = new FamilyController();

/**
 * @swagger
 * tags:
 *   name: Families
 *   description: Family management endpoints
 */

/**
 * @swagger
 * /api/families:
 *   post:
 *     summary: Create a new family
 *     tags: [Families]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Nguyễn"
 *               description:
 *                 type: string
 *                 example: "Gia đình họ Nguyễn"
 *     responses:
 *       201:
 *         description: Family created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: "1234"
 *                     name:
 *                       type: string
 *                     description:
 *                       type: string
 *                     adminId:
 *                       type: string
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.post('/', authenticateToken, (req, res) => familyController.createFamily(req, res));

/**
 * @swagger
 * /api/families:
 *   get:
 *     summary: Get all families where user is admin or member
 *     tags: [Families]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of families
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       description:
 *                         type: string
 *                       admin:
 *                         type: object
 *                       _count:
 *                         type: object
 *       401:
 *         description: Unauthorized
 */
router.get('/', authenticateToken, (req, res) => familyController.getUserFamilies(req, res));

/**
 * @swagger
 * /api/families/{id}:
 *   get:
 *     summary: Get family details by ID
 *     tags: [Families]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Family ID (4-digit code)
 *         example: "1234"
 *     responses:
 *       200:
 *         description: Family details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Family not found
 */
router.get('/:id', authenticateToken, (req, res) => familyController.getFamilyById(req, res));

/**
 * @swagger
 * /api/families/{id}:
 *   put:
 *     summary: Update family information (admin only)
 *     tags: [Families]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Family ID
 *         example: "1234"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Nguyễn Văn"
 *               description:
 *                 type: string
 *                 example: "Updated description"
 *     responses:
 *       200:
 *         description: Family updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only admin can update
 *       404:
 *         description: Family not found
 */
router.put('/:id', authenticateToken, (req, res) => familyController.updateFamily(req, res));

/**
 * @swagger
 * /api/families/{id}:
 *   delete:
 *     summary: Delete family (admin only)
 *     tags: [Families]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Family ID
 *         example: "1234"
 *     responses:
 *       200:
 *         description: Family deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only admin can delete
 *       404:
 *         description: Family not found
 */
router.delete('/:id', authenticateToken, (req, res) => familyController.deleteFamily(req, res));

export default router;
