import prisma from '../utils/prisma';
import { Gender, MaritalStatus } from '@prisma/client';

export class MemberService {
    /**
     * Get all members in a family (basic info for list/cards)
     */
    async getFamilyMembers(
        familyId: string,
        userId: string,
        filters?: {
            status?: 'alive' | 'deceased';
            generation?: number;
            gender?: Gender;
            search?: string;
        }
    ) {
        // Check if user has access to family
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
            throw new Error('Family not found or access denied');
        }

        // Build where clause
        const where: any = {
            familyId,
            isDeleted: false
        };

        if (filters?.status === 'alive') {
            where.deathDate = null;
        } else if (filters?.status === 'deceased') {
            where.deathDate = { not: null };
        }

        if (filters?.generation !== undefined) {
            where.generation = filters.generation;
        }

        if (filters?.gender) {
            where.gender = filters.gender;
        }

        if (filters?.search) {
            where.name = {
                contains: filters.search,
                mode: 'insensitive' // Case-insensitive search
            };
        }

        // Get members with basic info
        const members = await prisma.familyMember.findMany({
            where,
            select: {
                id: true,
                name: true,
                gender: true,
                generation: true,
                birthDate: true,
                deathDate: true,
                avatar: true,
                maritalStatus: true,
                fatherId: true,
                motherId: true,
                spouseId: true,
                linkedUserId: true,
                isDeleted: true
            },
            orderBy: [
                { generation: 'asc' },
                { birthDate: 'asc' }
            ]
        });

        return members;
    }

    /**
     * Get member detail (full info for profile page)
     */
    async getMemberById(familyId: string, memberId: string, userId: string) {
        // Check if user has access to family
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
            throw new Error('Family not found or access denied');
        }

        // Get member with full details
        const member = await prisma.familyMember.findFirst({
            where: {
                id: memberId,
                familyId,
                isDeleted: false
            },
            include: {
                father: {
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                        birthDate: true,
                        deathDate: true
                    }
                },
                mother: {
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                        birthDate: true,
                        deathDate: true
                    }
                },
                spouse: {
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                        birthDate: true,
                        deathDate: true
                    }
                },
                fatherChildren: {
                    where: { isDeleted: false },
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                        gender: true,
                        birthDate: true,
                        deathDate: true
                    }
                },
                motherChildren: {
                    where: { isDeleted: false },
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                        gender: true,
                        birthDate: true,
                        deathDate: true
                    }
                },
                linkedUser: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        avatar: true
                    }
                }
            }
        });

        if (!member) {
            throw new Error('Member not found');
        }

        // Combine children from both father and mother relations
        const childrenMap = new Map();
        [...member.fatherChildren, ...member.motherChildren].forEach(child => {
            childrenMap.set(child.id, child);
        });
        const allChildren = Array.from(childrenMap.values());

        // Determine myOrder: Use childOrder if set, otherwise calculate from birthDate
        let myOrder = member.childOrder;  // Priority 1: User-provided childOrder

        if (!myOrder) {
            // Priority 2: Calculate from birthDate
            const sortedChildren = allChildren.sort((a, b) => {
                if (!a.birthDate && !b.birthDate) return 0;
                if (!a.birthDate) return 1;
                if (!b.birthDate) return -1;
                return a.birthDate.getTime() - b.birthDate.getTime();
            });

            const myIndex = sortedChildren.findIndex(c => c.id === member.id);
            myOrder = myIndex >= 0 ? myIndex + 1 : null;
        }

        // Get siblings (exclude self) - sorted by birthDate for display
        const sortedChildren = allChildren.sort((a, b) => {
            if (!a.birthDate && !b.birthDate) return 0;
            if (!a.birthDate) return 1;
            if (!b.birthDate) return -1;
            return a.birthDate.getTime() - b.birthDate.getTime();
        });
        const siblings = sortedChildren.filter(child => child.id !== member.id);

        // Remove duplicate fields and add siblings info
        const { fatherChildren, motherChildren, ...memberData } = member;

        return {
            ...memberData,
            siblings,  // Anh chị em (không bao gồm mình)
            myOrder,   // Con thứ mấy (childOrder hoặc tính từ birthDate)
            totalSiblings: allChildren.length  // Tổng số anh chị em (bao gồm mình)
        };
    }

    /**
     * Create a new family member (admin only)
     */
    async createMember(
        familyId: string,
        userId: string,
        data: {
            name: string;
            gender: Gender;
            generation: number;
            childOrder?: number; // Con thứ mấy (user-provided)
            email?: string;
            birthDate?: Date;
            occupation?: string;
            customOccupation?: string;
            hometown?: string;
            currentAddress?: string;
            maritalStatus?: MaritalStatus;
            marriageDate?: Date;
            deathDate?: Date;
            avatar?: string;
            bio?: string;
            fatherId?: string;
            motherId?: string;
            spouseId?: string;
            isMe?: boolean; // NEW: Auto-link this member to current user
        }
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
            throw new Error('Only admin can create members');
        }

        // Validate relationships exist and business rules
        if (data.fatherId) {
            const father = await prisma.familyMember.findFirst({
                where: { id: data.fatherId, familyId, isDeleted: false }
            });
            if (!father) {
                throw new Error('Father not found');
            }
            // Validate father is male
            if (father.gender !== 'MALE') {
                throw new Error('Father must be male');
            }
            // Validate father generation
            if (father.generation >= data.generation) {
                throw new Error('Father generation must be less than member generation');
            }
        }

        if (data.motherId) {
            const mother = await prisma.familyMember.findFirst({
                where: { id: data.motherId, familyId, isDeleted: false }
            });
            if (!mother) {
                throw new Error('Mother not found');
            }
            // Validate mother is female
            if (mother.gender !== 'FEMALE') {
                throw new Error('Mother must be female');
            }
            // Validate mother generation
            if (mother.generation >= data.generation) {
                throw new Error('Mother generation must be less than member generation');
            }
        }

        // Validate parents consistency
        if (data.fatherId && data.motherId) {
            const father = await prisma.familyMember.findFirst({
                where: { id: data.fatherId, familyId, isDeleted: false }
            });
            const mother = await prisma.familyMember.findFirst({
                where: { id: data.motherId, familyId, isDeleted: false }
            });
            if (father && mother && father.generation !== mother.generation) {
                throw new Error('Father and mother must be in the same generation');
            }
        }

        if (data.spouseId) {
            const spouse = await prisma.familyMember.findFirst({
                where: { id: data.spouseId, familyId, isDeleted: false }
            });
            if (!spouse) {
                throw new Error('Spouse not found');
            }
            // Validate spouse is different gender (allow OTHER)
            if (data.gender !== 'OTHER' && spouse.gender !== 'OTHER' && spouse.gender === data.gender) {
                throw new Error('Spouse must be different gender');
            }
        }

        // Validate isMe: Check if user already linked to another member
        if (data.isMe) {
            const existingLink = await prisma.familyMember.findFirst({
                where: {
                    familyId,
                    linkedUserId: userId,
                    isDeleted: false
                }
            });

            if (existingLink) {
                throw new Error('You are already linked to another member in this family');
            }
        }

        // Create member
        const member = await prisma.familyMember.create({
            data: {
                familyId,
                name: data.name,
                gender: data.gender,
                generation: data.generation,
                childOrder: data.childOrder || null,
                email: data.email || null,
                birthDate: data.birthDate || null,
                occupation: data.occupation || null,
                customOccupation: data.customOccupation || null,
                hometown: data.hometown || null,
                currentAddress: data.currentAddress || null,
                maritalStatus: data.maritalStatus || 'SINGLE',
                marriageDate: data.marriageDate || null,
                deathDate: data.deathDate || null,
                avatar: data.avatar || null,
                bio: data.bio || null,
                fatherId: data.fatherId || null,
                motherId: data.motherId || null,
                spouseId: data.spouseId || null,
                // Auto-link if isMe is true
                linkedUserId: data.isMe ? userId : null,
                isVerified: data.isMe ? true : false
            }
        });

        return member;
    }

    /**
     * Update family member (admin only)
     */
    async updateMember(
        familyId: string,
        memberId: string,
        userId: string,
        data: Partial<{
            name: string;
            email: string;
            gender: Gender;
            birthDate: Date;
            occupation: string;
            customOccupation: string;
            hometown: string;
            currentAddress: string;
            maritalStatus: MaritalStatus;
            marriageDate: Date;
            avatar: string;
            bio: string;
            fatherId: string;
            motherId: string;
            spouseId: string;
        }>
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
            throw new Error('Only admin can update members');
        }

        // Check member exists
        const member = await prisma.familyMember.findFirst({
            where: { id: memberId, familyId, isDeleted: false }
        });

        if (!member) {
            throw new Error('Member not found');
        }

        // Merge current data with updates for validation
        const mergedData = {
            ...member,
            ...data
        };

        // Validate relationships if being updated
        if (data.fatherId !== undefined && data.fatherId) {
            const father = await prisma.familyMember.findFirst({
                where: { id: data.fatherId, familyId, isDeleted: false }
            });
            if (!father) {
                throw new Error('Father not found');
            }
            if (father.gender !== 'MALE') {
                throw new Error('Father must be male');
            }
            if (father.generation >= mergedData.generation) {
                throw new Error('Father generation must be less than member generation');
            }
        }

        if (data.motherId !== undefined && data.motherId) {
            const mother = await prisma.familyMember.findFirst({
                where: { id: data.motherId, familyId, isDeleted: false }
            });
            if (!mother) {
                throw new Error('Mother not found');
            }
            if (mother.gender !== 'FEMALE') {
                throw new Error('Mother must be female');
            }
            if (mother.generation >= mergedData.generation) {
                throw new Error('Mother generation must be less than member generation');
            }
        }

        // Validate parents consistency
        const finalFatherId = data.fatherId !== undefined ? data.fatherId : member.fatherId;
        const finalMotherId = data.motherId !== undefined ? data.motherId : member.motherId;
        if (finalFatherId && finalMotherId) {
            const father = await prisma.familyMember.findFirst({
                where: { id: finalFatherId, familyId, isDeleted: false }
            });
            const mother = await prisma.familyMember.findFirst({
                where: { id: finalMotherId, familyId, isDeleted: false }
            });
            if (father && mother && father.generation !== mother.generation) {
                throw new Error('Father and mother must be in the same generation');
            }
        }

        if (data.spouseId !== undefined && data.spouseId) {
            const spouse = await prisma.familyMember.findFirst({
                where: { id: data.spouseId, familyId, isDeleted: false }
            });
            if (!spouse) {
                throw new Error('Spouse not found');
            }
            if (spouse.id === memberId) {
                throw new Error('Cannot set spouse to yourself');
            }
            const finalGender = data.gender !== undefined ? data.gender : member.gender;
            if (finalGender !== 'OTHER' && spouse.gender !== 'OTHER' && spouse.gender === finalGender) {
                throw new Error('Spouse must be different gender');
            }
        }

        // Build update data
        const updateData: any = {};
        Object.keys(data).forEach(key => {
            if (data[key as keyof typeof data] !== undefined) {
                updateData[key] = data[key as keyof typeof data];
            }
        });

        // Update member
        const updated = await prisma.familyMember.update({
            where: { id: memberId },
            data: updateData
        });

        return updated;
    }

    /**
     * Delete family member - soft delete (admin only)
     */
    async deleteMember(familyId: string, memberId: string, userId: string) {
        // Check if user is admin
        const family = await prisma.family.findUnique({
            where: { id: familyId },
            select: { adminId: true }
        });

        if (!family) {
            throw new Error('Family not found');
        }

        if (family.adminId !== userId) {
            throw new Error('Only admin can delete members');
        }

        // Check member exists
        const member = await prisma.familyMember.findFirst({
            where: { id: memberId, familyId, isDeleted: false }
        });

        if (!member) {
            throw new Error('Member not found');
        }

        // Soft delete
        await prisma.familyMember.update({
            where: { id: memberId },
            data: {
                isDeleted: true,
                deletedAt: new Date(),
                deletedBy: userId
            }
        });

        return { message: 'Member deleted successfully' };
    }
}
