import prisma from '../utils/prisma';

export class FamilyService {
    /**
     * Generate unique 4-digit family ID
     */
    private async generateFamilyId(): Promise<string> {
        let attempts = 0;
        const maxAttempts = 100;

        while (attempts < maxAttempts) {
            // Generate random 4-digit number (1000-9999)
            const id = Math.floor(1000 + Math.random() * 9000).toString();

            // Check if ID exists
            const existing = await prisma.family.findUnique({
                where: { id }
            });

            if (!existing) {
                return id;
            }

            attempts++;
        }

        throw new Error('Failed to generate unique family ID');
    }

    /**
     * Create a new family
     */
    async createFamily(userId: string, data: {
        name: string;
        description?: string;
    }) {
        // Generate unique 4-digit ID
        const familyId = await this.generateFamilyId();

        // Create family with creator as admin
        const family = await prisma.family.create({
            data: {
                id: familyId,
                name: data.name,
                description: data.description || null,
                adminId: userId,
                users: {
                    connect: { id: userId } // Auto add creator to family members
                }
            },
            include: {
                admin: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        avatar: true
                    }
                },
                _count: {
                    select: {
                        members: true,
                        users: true
                    }
                }
            }
        });

        return family;
    }

    /**
     * Get all families where user is admin or member
     */
    async getUserFamilies(userId: string) {
        const families = await prisma.family.findMany({
            where: {
                OR: [
                    { adminId: userId },
                    { users: { some: { id: userId } } }
                ]
            },
            include: {
                admin: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        avatar: true
                    }
                },
                _count: {
                    select: {
                        members: true,
                        users: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        return families;
    }

    /**
     * Get family by ID with details
     */
    async getFamilyById(familyId: string, userId: string) {
        const family = await prisma.family.findUnique({
            where: { id: familyId },
            include: {
                admin: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        avatar: true
                    }
                },
                users: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        avatar: true
                    }
                },
                _count: {
                    select: {
                        members: true,
                        events: true,
                        achievements: true
                    }
                }
            }
        });

        if (!family) {
            throw new Error('Family not found');
        }

        // Check if user has access to this family
        const hasAccess = family.adminId === userId ||
            family.users.some(u => u.id === userId);

        if (!hasAccess) {
            throw new Error('You do not have access to this family');
        }

        return family;
    }

    /**
     * Update family information (admin only)
     */
    async updateFamily(familyId: string, userId: string, data: {
        name?: string;
        description?: string;
    }) {
        // Check if user is admin
        const family = await prisma.family.findUnique({
            where: { id: familyId },
            select: { adminId: true }
        });

        if (!family) {
            throw new Error('Family not found');
        }

        if (family.adminId !== userId) {
            throw new Error('Only admin can update family information');
        }

        // Update family
        const updateData: { name?: string; description?: string } = {};
        if (data.name !== undefined) updateData.name = data.name;
        if (data.description !== undefined) updateData.description = data.description;

        const updated = await prisma.family.update({
            where: { id: familyId },
            data: updateData,
            include: {
                admin: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        avatar: true
                    }
                },
                _count: {
                    select: {
                        members: true,
                        users: true
                    }
                }
            }
        });

        return updated;
    }

    /**
     * Delete family (admin only)
     */
    async deleteFamily(familyId: string, userId: string) {
        // Check if user is admin
        const family = await prisma.family.findUnique({
            where: { id: familyId },
            select: { adminId: true }
        });

        if (!family) {
            throw new Error('Family not found');
        }

        if (family.adminId !== userId) {
            throw new Error('Only admin can delete family');
        }

        // Delete family (cascade will handle related data)
        await prisma.family.delete({
            where: { id: familyId }
        });

        return { message: 'Family deleted successfully' };
    }

    /**
     * Request to join a family
     */
    async createJoinRequest(familyId: string, userId: string, message?: string) {
        // Check if family exists
        const family = await prisma.family.findUnique({
            where: { id: familyId }
        });

        if (!family) {
            throw new Error('Family not found');
        }

        // Check if user is already a member
        const isMember = await prisma.family.findFirst({
            where: {
                id: familyId,
                OR: [
                    { adminId: userId },
                    { users: { some: { id: userId } } }
                ]
            }
        });

        if (isMember) {
            throw new Error('You are already a member of this family');
        }

        // Check if request already exists
        const existingRequest = await prisma.familyJoinRequest.findUnique({
            where: {
                familyId_userId: {
                    familyId,
                    userId
                }
            }
        });

        if (existingRequest) {
            if (existingRequest.status === 'PENDING') {
                throw new Error('You already have a pending request for this family');
            }
            if (existingRequest.status === 'APPROVED') {
                throw new Error('Your request has already been approved');
            }
            // If REJECTED, allow creating new request
            await prisma.familyJoinRequest.delete({
                where: { id: existingRequest.id }
            });
        }

        // Create join request
        const request = await prisma.familyJoinRequest.create({
            data: {
                familyId,
                userId,
                message: message || null,
                status: 'PENDING'
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        avatar: true
                    }
                },
                family: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });

        return request;
    }

    /**
     * Get all join requests for a family (admin only)
     */
    async getFamilyJoinRequests(familyId: string, userId: string, status?: 'PENDING' | 'APPROVED' | 'REJECTED') {
        // Check if user is admin
        const family = await prisma.family.findUnique({
            where: { id: familyId },
            select: { adminId: true }
        });

        if (!family) {
            throw new Error('Family not found');
        }

        if (family.adminId !== userId) {
            throw new Error('Only admin can view join requests');
        }

        // Get requests
        const requests = await prisma.familyJoinRequest.findMany({
            where: {
                familyId,
                ...(status && { status })
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        avatar: true
                    }
                },
                approver: {
                    select: {
                        id: true,
                        name: true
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
     * Approve or reject join request (admin only)
     */
    async handleJoinRequest(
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
            throw new Error('Only admin can approve/reject join requests');
        }

        // Get request
        const request = await prisma.familyJoinRequest.findUnique({
            where: { id: requestId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        if (!request) {
            throw new Error('Join request not found');
        }

        if (request.familyId !== familyId) {
            throw new Error('Request does not belong to this family');
        }

        if (request.status !== 'PENDING') {
            throw new Error('Request has already been processed');
        }

        if (action === 'APPROVE') {
            // Approve: Add user to family and update request
            await prisma.$transaction([
                // Add user to family
                prisma.family.update({
                    where: { id: familyId },
                    data: {
                        users: {
                            connect: { id: request.userId }
                        }
                    }
                }),
                // Update request status
                prisma.familyJoinRequest.update({
                    where: { id: requestId },
                    data: {
                        status: 'APPROVED',
                        approvedBy: adminId,
                        approvedAt: new Date()
                    }
                })
            ]);

            return {
                message: 'Join request approved successfully',
                user: request.user
            };
        } else {
            // Reject: Just update request status
            await prisma.familyJoinRequest.update({
                where: { id: requestId },
                data: {
                    status: 'REJECTED',
                    approvedBy: adminId,
                    approvedAt: new Date()
                }
            });

            return {
                message: 'Join request rejected',
                user: request.user
            };
        }
    }
}
