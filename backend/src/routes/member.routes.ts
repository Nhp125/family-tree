import { Router } from 'express';
import { MemberController } from '../controllers/member.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const memberController = new MemberController();

/**
 * @swagger
 * tags:
 *   name: Members
 *   description: Family member management endpoints
 */

/**
 * @swagger
 * /api/families/{id}/members:
 *   get:
 *     summary: Get all members in a family (basic info for list/cards)
 *     tags: [Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Family ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [alive, deceased]
 *         description: Filter by alive/deceased status
 *       - in: query
 *         name: generation
 *         schema:
 *           type: integer
 *         description: Filter by generation number
 *       - in: query
 *         name: gender
 *         schema:
 *           type: string
 *           enum: [MALE, FEMALE, OTHER]
 *         description: Filter by gender
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name (case-insensitive)
 *     responses:
 *       200:
 *         description: List of members with basic info
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Family not found or access denied
 */
router.get('/:id/members', authenticateToken, (req, res) => memberController.getMembers(req, res));

/**
 * @swagger
 * /api/families/{id}/members/{memberId}:
 *   get:
 *     summary: Get member detail (full info for profile page)
 *     tags: [Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Family ID
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: string
 *         description: Member ID
 *     responses:
 *       200:
 *         description: Member details with full info and relationships
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Member not found or access denied
 */
router.get('/:id/members/:memberId', authenticateToken, (req, res) => memberController.getMemberById(req, res));

/**
 * @swagger
 * /api/families/{id}/members:
 *   post:
 *     summary: Create a new family member (admin only)
 *     tags: [Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Family ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - gender
 *               - generation
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Nguyễn Văn A"
 *               gender:
 *                 type: string
 *                 enum: [MALE, FEMALE, OTHER]
 *                 example: "MALE"
 *               generation:
 *                 type: integer
 *                 example: 1
 *               childOrder:
 *                 type: integer
 *                 description: Birth order among siblings (con thứ mấy). If not provided, calculated from birthDate
 *                 example: 2
 *               email:
 *                 type: string
 *                 example: "a@example.com"
 *               birthDate:
 *                 type: string
 *                 format: date
 *                 example: "1950-01-01"
 *               occupation:
 *                 type: string
 *                 example: "Giáo viên"
 *               hometown:
 *                 type: string
 *                 example: "Hà Nội"
 *               currentAddress:
 *                 type: string
 *                 example: "123 ABC Street"
 *               maritalStatus:
 *                 type: string
 *                 enum: [SINGLE, MARRIED, DIVORCED]
 *                 example: "MARRIED"
 *               marriageDate:
 *                 type: string
 *                 format: date
 *                 example: "2020-05-15"
 *               avatar:
 *                 type: string
 *                 example: "https://example.com/avatar.jpg"
 *               bio:
 *                 type: string
 *                 example: "Member biography"
 *               fatherId:
 *                 type: string
 *                 example: "member_id_123"
 *               motherId:
 *                 type: string
 *                 example: "member_id_456"
 *               spouseId:
 *                 type: string
 *                 example: "member_id_789"
 *               isMe:
 *                 type: boolean
 *                 description: Set to true to auto-link this member to your account
 *                 example: false
 *     responses:
 *       201:
 *         description: Member created successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only admin can create members
 *       404:
 *         description: Family or related member not found
 */
router.post('/:id/members', authenticateToken, (req, res) => memberController.createMember(req, res));

/**
 * @swagger
 * /api/families/{id}/members/{memberId}:
 *   put:
 *     summary: Update family member (admin only)
 *     tags: [Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Family ID
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: string
 *         description: Member ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               birthDate:
 *                 type: string
 *                 format: date
 *               occupation:
 *                 type: string
 *               hometown:
 *                 type: string
 *               currentAddress:
 *                 type: string
 *               maritalStatus:
 *                 type: string
 *                 enum: [SINGLE, MARRIED, DIVORCED]
 *               marriageDate:
 *                 type: string
 *                 format: date
 *               avatar:
 *                 type: string
 *               bio:
 *                 type: string
 *               fatherId:
 *                 type: string
 *               motherId:
 *                 type: string
 *               spouseId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Member updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only admin can update members
 *       404:
 *         description: Member not found
 */
router.put('/:id/members/:memberId', authenticateToken, (req, res) => memberController.updateMember(req, res));

/**
 * @swagger
 * /api/families/{id}/members/{memberId}:
 *   delete:
 *     summary: Delete family member - soft delete (admin only)
 *     tags: [Members]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Family ID
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: string
 *         description: Member ID
 *     responses:
 *       200:
 *         description: Member deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only admin can delete members
 *       404:
 *         description: Member not found
 */
router.delete('/:id/members/:memberId', authenticateToken, (req, res) => memberController.deleteMember(req, res));

export default router;
