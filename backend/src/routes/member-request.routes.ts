import { Router } from 'express';
import { MemberRequestController } from '../controllers/member-request.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const memberRequestController = new MemberRequestController();

/**
 * @swagger
 * tags:
 *   name: Member Requests
 *   description: Member request management endpoints (ADD/EDIT/DELETE members with admin approval)
 */

/**
 * @swagger
 * /api/families/{id}/member-requests:
 *   post:
 *     summary: Create a member request (ADD/EDIT/DELETE)
 *     tags: [Member Requests]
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
 *               - type
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [ADD_MEMBER, EDIT_MEMBER, DELETE_MEMBER]
 *                 example: "ADD_MEMBER"
 *               memberData:
 *                 type: object
 *                 description: Full member data (required for ADD/EDIT)
 *                 properties:
 *                   name:
 *                     type: string
 *                   gender:
 *                     type: string
 *                     enum: [MALE, FEMALE, OTHER]
 *                   generation:
 *                     type: integer
 *                   email:
 *                     type: string
 *                   birthDate:
 *                     type: string
 *                     format: date
 *                   occupation:
 *                     type: string
 *                   hometown:
 *                     type: string
 *                   maritalStatus:
 *                     type: string
 *                     enum: [SINGLE, MARRIED, DIVORCED]
 *               targetMemberId:
 *                 type: string
 *                 description: Required for EDIT/DELETE
 *                 example: "member_id_123"
 *               message:
 *                 type: string
 *                 description: Optional reason/message
 *                 example: "Adding my grandfather"
 *     responses:
 *       201:
 *         description: Member request created successfully
 *       400:
 *         description: Invalid input or validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Family not found or not a member
 */
router.post('/:id/member-requests', authenticateToken, (req, res) => memberRequestController.createMemberRequest(req, res));

/**
 * @swagger
 * /api/families/{id}/member-requests:
 *   get:
 *     summary: Get all member requests for a family (admin only)
 *     tags: [Member Requests]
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
 *           enum: [PENDING, APPROVED, REJECTED]
 *         description: Filter by status
 *     responses:
 *       200:
 *         description: List of member requests
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only admin can view
 *       404:
 *         description: Family not found
 */
router.get('/:id/member-requests', authenticateToken, (req, res) => memberRequestController.getMemberRequests(req, res));

/**
 * @swagger
 * /api/families/{id}/member-requests/{requestId}:
 *   put:
 *     summary: Approve or reject member request (admin only)
 *     tags: [Member Requests]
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
 *         name: requestId
 *         required: true
 *         schema:
 *           type: string
 *         description: Request ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - action
 *             properties:
 *               action:
 *                 type: string
 *                 enum: [APPROVE, REJECT]
 *                 example: "APPROVE"
 *     responses:
 *       200:
 *         description: Request processed successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Only admin can approve/reject
 *       404:
 *         description: Request not found
 *       409:
 *         description: Request already processed
 */
router.put('/:id/member-requests/:requestId', authenticateToken, (req, res) => memberRequestController.handleMemberRequest(req, res));

export default router;
