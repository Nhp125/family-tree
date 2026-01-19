import prisma from '../utils/prisma';
import { MemberRequestType, RequestStatus } from '@prisma/client';
import notificationService from './notification.service';

export class MemberRequestService {
    /**
     * Create a member request (ADD/EDIT/DELETE)
     */
    async createMemberRequest(
        familyId: string,
        userId: string,
        data: {
            type: MemberRequestType;
            memberData?: any; // For ADD/EDIT
            targetMemberId?: string; // For EDIT/DELETE
            message?: string;
        }
    ) {
        // Check if user is member of family
        const family = await prisma.family.findFirst({
            where: {
                id: familyId,
                OR: [
                    { adminId: userId },
                    { users: { some: { id: userId } } }
                ]
            }
        });

        if (!family) {
            throw new Error('Family not found or you are not a member');
        }

        // Validate based on type
        if (data.type === 'ADD_MEMBER') {
            if (!data.memberData) {
                throw new Error('Member data is required for ADD_MEMBER request');
            }
            // Validate required fields
            if (!data.memberData.name || !data.memberData.gender || data.memberData.generation === undefined) {
                throw new Error('Name, gender, and generation are required');
            }
        }

        if (data.type === 'EDIT_MEMBER' || data.type === 'DELETE_MEMBER') {
            if (!data.targetMemberId) {
                throw new Error('Target member ID is required for EDIT/DELETE request');
            }

            // Validate target member exists
            const targetMember = await prisma.familyMember.findFirst({
                where: {
                    id: data.targetMemberId,
                    familyId,
                    isDeleted: false
                }
            });

            if (!targetMember) {
                throw new Error('Target member not found');
            }

            if (data.type === 'EDIT_MEMBER' && !data.memberData) {
                throw new Error('Member data is required for EDIT_MEMBER request');
            }
        }

        // Create request
        const request = await prisma.memberRequest.create({
            data: {
                familyId,
                requesterId: userId,
                type: data.type,
                memberData: data.memberData || {},
                targetMemberId: data.targetMemberId || null,
                message: data.message || null,
                status: 'PENDING'
            },
            include: {
                requester: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        avatar: true
                    }
                }
            }
        });

        // Generate notification title and message based on request type
        const requestTypeName = data.type === 'ADD_MEMBER' ? 'thêm' : data.type === 'EDIT_MEMBER' ? 'chỉnh sửa' : 'xóa';
        let memberName = data.memberData?.name || 'thành viên';
        let detailMessage = `${request.requester.name} đã gửi yêu cầu ${requestTypeName} thành viên ${memberName}`;

        // Enhanced message for EDIT/DELETE
        if (data.type === 'EDIT_MEMBER' && data.targetMemberId && data.memberData) {
             const targetMember = await prisma.familyMember.findUnique({
                where: { id: data.targetMemberId }
            });
            
            if (targetMember) {
                memberName = targetMember.name; // Use existing name
                const changes: string[] = [];
                const newData = data.memberData;

                // Helper to format date
                const formatDate = (d: any) => d ? new Date(d).toLocaleDateString('vi-VN') : '';

                if (newData.name && newData.name !== targetMember.name) changes.push(`Tên: ${targetMember.name} -> ${newData.name}`);
                if (newData.gender && newData.gender !== targetMember.gender) changes.push(`Giới tính: ${targetMember.gender} -> ${newData.gender}`);
                if (newData.birthDate && formatDate(newData.birthDate) !== formatDate(targetMember.birthDate)) changes.push(`Ngày sinh: ${formatDate(targetMember.birthDate)} -> ${formatDate(newData.birthDate)}`);
                if (newData.occupation && newData.occupation !== targetMember.occupation) changes.push(`Nghề nghiệp: ${targetMember.occupation} -> ${newData.occupation}`);
                if (newData.currentAddress && newData.currentAddress !== targetMember.currentAddress) changes.push(`Địa chỉ: ${targetMember.currentAddress} -> ${newData.currentAddress}`);
                 if (newData.maritalStatus && newData.maritalStatus !== targetMember.maritalStatus) changes.push(`TT Hôn nhân: ${targetMember.maritalStatus} -> ${newData.maritalStatus}`);
                if (newData.deathDate && formatDate(newData.deathDate) !== formatDate(targetMember.deathDate)) changes.push(`Ngày mất: ${formatDate(targetMember.deathDate)} -> ${formatDate(newData.deathDate)}`);

                if (changes.length > 0) {
                    detailMessage = `Yêu cầu chỉnh sửa ${memberName}:\n- ${changes.join('\n- ')}`;
                } else {
                     detailMessage = `Yêu cầu cập nhật thông tin cho thành viên ${memberName}`;
                }
            }
        } else if (data.type === 'DELETE_MEMBER' && data.targetMemberId) {
             const targetMember = await prisma.familyMember.findUnique({
                where: { id: data.targetMemberId }
            });
             if (targetMember) {
                memberName = targetMember.name;
                detailMessage = `YÊU CẦU XÓA: ${request.requester.name} muốn xóa thành viên ${memberName}. Hành động này không thể hoàn tác.`;
             }
        }

        // Send notification to family admin
        try {
            await notificationService.createNotification({
                userId: family.adminId,
                senderId: userId,
                familyId,
                type: 'MEMBER_REQUEST',
                title: `Yêu cầu ${requestTypeName} thành viên`,
                message: detailMessage,
                data: {
                    requestId: request.id,
                    requestType: data.type,
                    personName: memberName,
                    targetMemberId: data.targetMemberId,
                },
            });
        } catch (error) {
            console.error('Failed to create MEMBER_REQUEST notification:', error);
        }

        return request;
    }

    /**
     * Get all member requests for a family (admin only)
     */
    async getFamilyMemberRequests(
        familyId: string,
        userId: string,
        status?: RequestStatus
    ) {
        // Check if user is admin
        const family = await prisma.family.findUnique({
            where: { id: familyId },
            select: { adminId: true }
        });

        if (!family) {
            throw new Error('Family not found');
        }

        if (family.adminId !== userId) {
            throw new Error('Only admin can view member requests');
        }

        // Get requests
        const requests = await prisma.memberRequest.findMany({
            where: {
                familyId,
                ...(status && { status })
            },
            include: {
                requester: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        avatar: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        return requests;
    }

    /**
     * Approve or reject member request (admin only)
     */
    async handleMemberRequest(
        familyId: string,
        requestId: string,
        adminId: string,
        action: 'APPROVE' | 'REJECT'
    ) {
        // Check if user is admin
        const family = await prisma.family.findUnique({
            where: { id: familyId },
            select: { adminId: true }
        });

        if (!family) {
            throw new Error('Family not found');
        }

        if (family.adminId !== adminId) {
            throw new Error('Only admin can approve/reject member requests');
        }

        // Get request
        const request = await prisma.memberRequest.findUnique({
            where: { id: requestId }
        });

        if (!request) {
            throw new Error('Member request not found');
        }

        if (request.familyId !== familyId) {
            throw new Error('Request does not belong to this family');
        }

        if (request.status !== 'PENDING') {
            throw new Error('Request has already been processed');
        }

        if (action === 'REJECT') {
            // Simple reject
            await prisma.memberRequest.update({
                where: { id: requestId },
                data: {
                    status: 'REJECTED'
                }
            });

            // Get member name for notification
            let memberName = 'thành viên';
            const memberData = request.memberData as any;
            if (request.targetMemberId) {
                const targetMember = await prisma.familyMember.findUnique({
                    where: { id: request.targetMemberId },
                    select: { name: true }
                });
                memberName = targetMember?.name || memberName;
            } else if (memberData?.name) {
                memberName = memberData.name;
            }
            const requestTypeName = request.type === 'ADD_MEMBER' ? 'thêm' : request.type === 'EDIT_MEMBER' ? 'chỉnh sửa' : 'xóa';

            // Send MEMBER_REJECTED notification to requester
            try {
                await notificationService.createNotification({
                    userId: request.requesterId,
                    senderId: adminId,
                    familyId,
                    type: 'MEMBER_REJECTED',
                    title: 'Yêu cầu thành viên bị từ chối',
                    message: `Yêu cầu ${requestTypeName} thành viên "${memberName}" đã bị từ chối`,
                    data: {
                        requestId: request.id,
                        requestType: request.type,
                        personName: memberName,
                        targetMemberId: request.targetMemberId,
                    },
                });
            } catch (error) {
                console.error('Failed to create MEMBER_REJECTED notification:', error);
            }

            return {
                message: 'Member request rejected'
            };
        }

        // APPROVE - Execute based on type
        if (request.type === 'ADD_MEMBER') {
            // Create new member
            const memberData = request.memberData as any;

            // Check if requester wants to link (isMe)
            let linkedUserId = null;
            let isVerified = false;

            if (memberData.isMe) {
                // Validate requester not already linked
                const existingLink = await prisma.familyMember.findFirst({
                    where: {
                        familyId,
                        linkedUserId: request.requesterId,
                        isDeleted: false
                    }
                });

                if (existingLink) {
                    throw new Error('Requester is already linked to another member in this family');
                }

                linkedUserId = request.requesterId;
                isVerified = true;
            }

            // Create member and update request status
            const newMember = await prisma.familyMember.create({
                data: {
                    familyId,
                    name: memberData.name,
                    gender: memberData.gender,
                    generation: memberData.generation,
                    email: memberData.email || null,
                    birthDate: memberData.birthDate ? new Date(memberData.birthDate) : null,
                    occupation: memberData.occupation || null,
                    customOccupation: memberData.customOccupation || null,
                    hometown: memberData.hometown || null,
                    currentAddress: memberData.currentAddress || null,
                    maritalStatus: memberData.spouseId ? 'MARRIED' : (memberData.maritalStatus || 'SINGLE'),
                    marriageDate: memberData.marriageDate ? new Date(memberData.marriageDate) : null,
                    avatar: memberData.avatar || null,
                    bio: memberData.bio || null,
                    fatherId: memberData.fatherId || null,
                    motherId: memberData.motherId || null,
                    spouseId: memberData.spouseId || null,
                    // Link to requester if isMe is true
                    linkedUserId: linkedUserId,
                    isVerified: isVerified
                }
            });

            // Update request status
            await prisma.memberRequest.update({
                where: { id: requestId },
                data: { status: 'APPROVED' }
            });

            // Update reciprocal spouse relationship
            // When A has spouseId = B, then B should also have spouseId = A
            if (memberData.spouseId) {
                await prisma.familyMember.update({
                    where: { id: memberData.spouseId },
                    data: {
                        spouseId: newMember.id,
                        maritalStatus: 'MARRIED',
                        // Also update marriageDate for existing spouse if provided
                        ...(memberData.marriageDate && {
                            marriageDate: new Date(memberData.marriageDate)
                        })
                    }
                });
            }

            // Send MEMBER_APPROVED notification to requester
            try {
                await notificationService.createNotification({
                    userId: request.requesterId,
                    senderId: adminId,
                    familyId,
                    type: 'MEMBER_APPROVED',
                    title: 'Yêu cầu thêm thành viên được chấp nhận',
                    message: `Yêu cầu thêm thành viên "${memberData.name}" đã được chấp nhận`,
                    data: {
                        requestId: request.id,
                        requestType: 'ADD_MEMBER',
                        personName: memberData.name,
                    },
                });
            } catch (error) {
                console.error('Failed to create MEMBER_APPROVED notification:', error);
            }

            return {
                message: 'Member created successfully'
            };

        } else if (request.type === 'EDIT_MEMBER') {
            // Update existing member
            if (!request.targetMemberId) {
                throw new Error('Target member ID is missing');
            }

            const memberData = request.memberData as any;

            // Get current member to check for spouse changes
            const currentMember = await prisma.familyMember.findUnique({
                where: { id: request.targetMemberId }
            });

            if (!currentMember) {
                throw new Error('Target member not found');
            }

            const oldSpouseId = currentMember.spouseId;

            // Prepare update data carefully
            const updateData: any = {};
            
            // Basic fields - allow null only if it makes sense, but typically we want to update if provided
            if (memberData.name !== undefined) updateData.name = memberData.name;
            if (memberData.email !== undefined) updateData.email = memberData.email;
            if (memberData.gender !== undefined) updateData.gender = memberData.gender;
            if (memberData.birthDate !== undefined) updateData.birthDate = memberData.birthDate ? new Date(memberData.birthDate) : null;
            if (memberData.occupation !== undefined) updateData.occupation = memberData.occupation;
            if (memberData.customOccupation !== undefined) updateData.customOccupation = memberData.customOccupation;
            if (memberData.hometown !== undefined) updateData.hometown = memberData.hometown;
            if (memberData.currentAddress !== undefined) updateData.currentAddress = memberData.currentAddress;
            if (memberData.maritalStatus !== undefined) updateData.maritalStatus = memberData.maritalStatus;
            if (memberData.marriageDate !== undefined) updateData.marriageDate = memberData.marriageDate ? new Date(memberData.marriageDate) : null;
            if (memberData.avatar !== undefined) updateData.avatar = memberData.avatar;
            if (memberData.bio !== undefined) updateData.bio = memberData.bio;
            
            // Relationships: ONLY update if explicitly provided and NOT undefined
            // We allow NULL if user explicitly wants to remove connection (rare, but supported via specific explicit null)
            // But if undefined (missing from request), do not touch.
            if (memberData.fatherId !== undefined) updateData.fatherId = memberData.fatherId;
            if (memberData.motherId !== undefined) updateData.motherId = memberData.motherId;
            
            // Spouse handling logic
            const newSpouseId = memberData.spouseId !== undefined ? (memberData.spouseId || null) : currentMember.spouseId;
            // If spouseId is in request, update it. If it is undefined, keep old one.
            if (memberData.spouseId !== undefined) {
                 updateData.spouseId = memberData.spouseId || null;
            }
            // Update marital status if spouse changed via this request or derived logic
            if (memberData.spouseId !== undefined && !!memberData.spouseId) {
                updateData.maritalStatus = 'MARRIED';
            } else if (memberData.spouseId === null) { 
                // Explicitly removed spouse
                 updateData.maritalStatus = memberData.maritalStatus || 'SINGLE'; // Fallback to provided or SINGLE
            }

            // Update member
            await prisma.familyMember.update({
                where: { id: request.targetMemberId },
                data: updateData
            });

            // Update request status
            await prisma.memberRequest.update({
                where: { id: requestId },
                data: { status: 'APPROVED' }
            });

            // Handle reciprocal spouse relationship updates
            // If old spouse exists and is being changed/removed
            if (oldSpouseId && oldSpouseId !== newSpouseId) {
                await prisma.familyMember.update({
                    where: { id: oldSpouseId },
                    data: {
                        spouseId: null,
                        maritalStatus: 'SINGLE'
                    }
                });
            }

            // If new spouse is set
            if (newSpouseId) {
                await prisma.familyMember.update({
                    where: { id: newSpouseId },
                    data: {
                        spouseId: request.targetMemberId,
                        maritalStatus: 'MARRIED'
                    }
                });
            }

            // Send MEMBER_APPROVED notification to requester
            try {
                await notificationService.createNotification({
                    userId: request.requesterId,
                    senderId: adminId,
                    familyId,
                    type: 'MEMBER_APPROVED',
                    title: 'Yêu cầu chỉnh sửa thành viên được chấp nhận',
                    message: `Yêu cầu chỉnh sửa thông tin thành viên "${memberData.name}" đã được chấp nhận`,
                    data: {
                        requestId: request.id,
                        requestType: 'EDIT_MEMBER',
                        personName: memberData.name,
                        targetMemberId: request.targetMemberId,
                    },
                });
            } catch (error) {
                console.error('Failed to create MEMBER_APPROVED notification:', error);
            }

            return {
                message: 'Member updated successfully'
            };

        } else if (request.type === 'DELETE_MEMBER') {
            // Soft delete member with relationship backup (mimicking member.service.ts:deleteMember)
            if (!request.targetMemberId) {
                throw new Error('Target member ID is missing');
            }

            // Fetch member details and relationships before deleting
            const memberToDelete = await prisma.familyMember.findUnique({
                where: { id: request.targetMemberId },
                include: {
                    fatherChildren: { select: { id: true } },
                    motherChildren: { select: { id: true } }
                }
            });

            if (!memberToDelete) {
                throw new Error('Member to delete not found');
            }

            // Store relationships for potential restore
            const deletedData = {
                spouseId: memberToDelete.spouseId,
                fatherId: memberToDelete.fatherId,
                motherId: memberToDelete.motherId,
                childrenAsFather: memberToDelete.fatherChildren.map(c => c.id),
                childrenAsMother: memberToDelete.motherChildren.map(c => c.id),
                linkedUserId: memberToDelete.linkedUserId,
            };

            // Prepare transaction operations
            const operations = [];

            // 1. Update the member (Soft Delete + Backup)
            operations.push(
                prisma.familyMember.update({
                    where: { id: request.targetMemberId },
                    data: {
                        isDeleted: true,
                        deletedAt: new Date(),
                        deletedBy: adminId,
                        deletedData: deletedData as any, // Store backup
                        // Clear current relationships from the record itself to reflect "deleted" state visually?
                        // member.service assigns null to spouseId in separate update, but keeps father/mother/spouse in the record *unless* explicitly cleared.
                        // member.service clears spouseId FROM THE SPOUSE, and clears fatherId/motherId FROM THE CHILDREN.
                        // It does NOT explicitly clear fatherId/motherId from the deleted member itself in the code I saw earlier?
                        // Wait, check member.service again?
                        // member.service:deleteMember ONLY updates spouse and children. It does NOT update the member itself to clear fatherId/motherId.
                        // So the "Deleted Member" still holds the IDs, but is filtered out by `isDeleted: false`.
                        // However, to be safe and consistent with "removed from tree", we relying on isDeleted.
                    }
                })
            );

            // 2. Update Request Status
            operations.push(
                prisma.memberRequest.update({
                    where: { id: requestId },
                    data: { status: 'APPROVED' }
                })
            );

            // 3. Remove spouse relationship if exists
            if (memberToDelete.spouseId) {
                operations.push(
                    prisma.familyMember.update({
                        where: { id: memberToDelete.spouseId },
                        data: {
                            spouseId: null,
                            maritalStatus: 'SINGLE'
                        }
                    })
                );
            }

            // 4. Remove parent references from children
            if (memberToDelete.gender === 'MALE') {
                operations.push(
                    prisma.familyMember.updateMany({
                        where: { fatherId: memberToDelete.id, familyId, isDeleted: false },
                        data: { fatherId: null }
                    })
                );
            } else if (memberToDelete.gender === 'FEMALE') {
                operations.push(
                    prisma.familyMember.updateMany({
                        where: { motherId: memberToDelete.id, familyId, isDeleted: false },
                        data: { motherId: null }
                    })
                );
            }

            // Execute all
            await prisma.$transaction(operations);


            // Get deleted member name for notification
            const deletedMember = await prisma.familyMember.findUnique({
                where: { id: request.targetMemberId },
                select: { name: true }
            });

            // Send MEMBER_APPROVED notification to requester
            try {
                await notificationService.createNotification({
                    userId: request.requesterId,
                    senderId: adminId,
                    familyId,
                    type: 'MEMBER_APPROVED',
                    title: 'Yêu cầu xóa thành viên được chấp nhận',
                    message: `Yêu cầu xóa thành viên "${deletedMember?.name || 'thành viên'}" đã được chấp nhận`,
                    data: {
                        requestId: request.id,
                        requestType: 'DELETE_MEMBER',
                        personName: deletedMember?.name,
                        targetMemberId: request.targetMemberId,
                    },
                });
            } catch (error) {
                console.error('Failed to create MEMBER_APPROVED notification:', error);
            }

            return {
                message: 'Member deleted successfully'
            };
        }

        throw new Error('Invalid request type');
    }
}
