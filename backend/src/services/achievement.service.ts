import prisma from '../utils/prisma';

export interface CreateAchievementInput {
  familyId: string;
  userId: string;
  title: string;
  description?: string | null;
  category: string;
  customCategory?: string | null;
  achievedBy: string;
  achievedAt: string; // ISO date string
  images?: string[];
}

export interface UpdateAchievementInput {
  id: string;
  userId: string;
  title?: string;
  description?: string | null;
  category?: string;
  customCategory?: string | null;
  achievedBy?: string;
  achievedAt?: string; // ISO date string
  images?: string[];
}

export interface ListAchievementsInput {
  familyId: string;
  userId: string;
  page?: number;
  limit?: number;
  category?: string;
  name?: string;
  fromYear?: number;
  toYear?: number;
  sortBy?: 'achievedAt' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export class AchievementService {
  private buildError(message: string, status = 400, code = 'VALIDATION_ERROR') {
    const error: any = new Error(message);
    error.status = status;
    error.code = code;
    return error;
  }

  private async ensureFamilyMembership(familyId: string, userId: string) {
    const family = await prisma.family.findFirst({
      where: {
        id: familyId,
        OR: [{ adminId: userId }, { users: { some: { id: userId } } }],
      },
      select: {
        id: true,
        adminId: true,
        members: {
          select: {
            id: true,
            name: true,
            linkedUserId: true,
          },
        },
      },
    });

    if (!family) {
      throw this.buildError('Bạn không phải thành viên của gia đình này', 403, 'FORBIDDEN');
    }

    return family;
  }

  private parseAchievedAt(value: string) {
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      throw this.buildError('Thời gian đạt thành tích không hợp lệ');
    }
    return date;
  }

  private normalizeImages(images?: string[]) {
    if (!images) return [] as string[];
    if (!Array.isArray(images)) {
      throw this.buildError('Danh sách hình ảnh không hợp lệ');
    }
    return images.map((img) => String(img)).filter((img) => !!img.trim());
  }

  private async canModifyAchievement(
    userId: string,
    achievement: { familyId: string; createdBy: string; achievedBy: string },
    options?: { advancedAuth?: boolean }
  ) {
    const { advancedAuth = false } = options || {};

    const family = await prisma.family.findFirst({
      where: { id: achievement.familyId },
      select: {
        id: true,
        adminId: true,
        users: { select: { id: true } },
        members: { select: { id: true, name: true, linkedUserId: true } },
      },
    });

    if (!family) {
      throw this.buildError('Gia đình không tồn tại', 404, 'NOT_FOUND');
    }

    const isMember =
      family.adminId === userId || family.users.some((u) => u.id === userId);

    if (!isMember) {
      throw this.buildError('Bạn không phải thành viên của gia đình này', 403, 'FORBIDDEN');
    }

    if (!advancedAuth) {
      return true;
    }

    if (family.adminId === userId) return true;
    if (achievement.createdBy === userId) return true;

    const ownerMember = family.members.find((m) => m.name === achievement.achievedBy);
    if (ownerMember && ownerMember.linkedUserId === userId) return true;

    throw this.buildError('Bạn không có quyền chỉnh sửa thành tích này', 403, 'FORBIDDEN');
  }

  async create(input: CreateAchievementInput) {
    const {
      familyId,
      userId,
      title,
      description,
      category,
      customCategory,
      achievedBy,
      achievedAt,
      images,
    } = input;

    if (!title || !title.trim()) {
      throw this.buildError('Tiêu đề thành tích là bắt buộc');
    }
    if (!category || !category.trim()) {
      throw this.buildError('Loại thành tích là bắt buộc');
    }
    if (!achievedBy || !achievedBy.trim()) {
      throw this.buildError('Tên người đạt thành tích là bắt buộc');
    }

    await this.ensureFamilyMembership(familyId, userId);

    const achievedAtDate = this.parseAchievedAt(achievedAt);
    const normalizedImages = this.normalizeImages(images);

    // Create family achievement and best-effort sync a corresponding MemberAchievement
    const achievement = await prisma.$transaction(async (tx) => {
      const created = await tx.achievement.create({
        data: {
          familyId,
          createdBy: userId,
          title: title.trim(),
          description: description?.trim() || null,
          category,
          customCategory: customCategory?.trim() || null,
          achievedBy: achievedBy.trim(),
          achievedAt: achievedAtDate,
          images: normalizedImages,
          likes: [],
        },
      });

      // Best-effort: if we can resolve a unique member by name, create a member achievement
      try {
        const member = await tx.familyMember.findFirst({
          where: {
            familyId,
            name: created.achievedBy,
            isDeleted: false,
          },
          select: { id: true },
        });

        if (member) {
          await (tx as any).memberAchievement.create({
            data: {
              memberId: member.id,
              title: created.title,
              description: created.description || null,
              category: created.category,
              customCategory: created.customCategory || null,
              achievedAt: created.achievedAt,
              images: created.images || [],
            },
          });
        }
      } catch (err) {
        // Sync failure should not block family achievement creation
        console.error('Failed to sync member achievement on create:', err);
      }

      return created;
    });

    return achievement;
  }

  async list(input: ListAchievementsInput) {
    const {
      familyId,
      userId,
      page = 1,
      limit = 10,
      category,
      name,
      fromYear,
      toYear,
      sortBy = 'achievedAt',
      sortOrder = 'desc',
    } = input;

    await this.ensureFamilyMembership(familyId, userId);

    const take = Math.min(Math.max(limit, 1), 50);
    const skip = (Math.max(page, 1) - 1) * take;

    const where: any = { familyId };
    if (category && category !== 'all') {
      where.category = category;
    }

    if (name && name.trim()) {
      const search = name.trim();
      where.OR = [
        { achievedBy: { contains: search, mode: 'insensitive' } },
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (fromYear || toYear) {
      const yearFrom = fromYear ? Number(fromYear) : undefined;
      const yearTo = toYear ? Number(toYear) : undefined;
      const achievedAt: any = {};

      if (yearFrom && !Number.isNaN(yearFrom)) {
        achievedAt.gte = new Date(yearFrom, 0, 1);
      }
      if (yearTo && !Number.isNaN(yearTo)) {
        achievedAt.lte = new Date(yearTo, 11, 31, 23, 59, 59, 999);
      }

      if (Object.keys(achievedAt).length > 0) {
        where.achievedAt = achievedAt;
      }
    }

    const achievements = await prisma.achievement.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip,
      take,
    });

    const total = await prisma.achievement.count({ where });

    return {
      data: achievements,
      pagination: {
        page,
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async getById(userId: string, id: string) {
    const achievement = await prisma.achievement.findUnique({
      where: { id },
      include: {
        family: {
          select: { id: true, adminId: true, users: { select: { id: true } } },
        },
      },
    });

    if (!achievement) {
      throw this.buildError('Không tìm thấy thành tích', 404, 'NOT_FOUND');
    }

    const family = achievement.family;
    const isMember =
      family.adminId === userId || family.users.some((u) => u.id === userId);

    if (!isMember) {
      throw this.buildError('Bạn không có quyền xem thành tích này', 403, 'FORBIDDEN');
    }

    const { family: _family, ...rest } = achievement as any;
    return rest;
  }

  async update(input: UpdateAchievementInput, options?: { advancedAuth?: boolean }) {
    const { id, userId, title, description, category, customCategory, achievedBy, achievedAt, images } = input;

    const existing = await prisma.achievement.findUnique({
      where: { id },
      select: {
        id: true,
        familyId: true,
        createdBy: true,
        achievedBy: true,
        title: true,
        achievedAt: true,
        category: true,
        customCategory: true,
        description: true,
        images: true,
      },
    });

    if (!existing) {
      throw this.buildError('Không tìm thấy thành tích', 404, 'NOT_FOUND');
    }

    await this.canModifyAchievement(userId, existing, options);

  const data: any = {};

    if (typeof title !== 'undefined') {
      if (!title || !title.trim()) {
        throw this.buildError('Tiêu đề thành tích là bắt buộc');
      }
      data.title = title.trim();
    }
    if (typeof description !== 'undefined') {
      data.description = description?.trim() || null;
    }
    if (typeof category !== 'undefined') {
      if (!category || !category.trim()) {
        throw this.buildError('Loại thành tích là bắt buộc');
      }
      data.category = category;
    }
    if (typeof customCategory !== 'undefined') {
      data.customCategory = customCategory?.trim() || null;
    }
    if (typeof achievedBy !== 'undefined') {
      if (!achievedBy || !achievedBy.trim()) {
        throw this.buildError('Tên người đạt thành tích là bắt buộc');
      }
      data.achievedBy = achievedBy.trim();
    }
    if (typeof achievedAt !== 'undefined') {
      data.achievedAt = this.parseAchievedAt(achievedAt);
    }
    if (typeof images !== 'undefined') {
      data.images = this.normalizeImages(images);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const ach = await tx.achievement.update({
        where: { id },
        data,
      });

      // Best-effort sync: try to find and update corresponding member achievement
      try {
        const finalName = ach.achievedBy;

        const member = await tx.familyMember.findFirst({
          where: {
            familyId: existing.familyId,
            name: finalName,
            isDeleted: false,
          },
          select: { id: true },
        });

        if (member) {
          const candidate = await (tx as any).memberAchievement.findFirst({
            where: {
              memberId: member.id,
              title: existing.title,
              achievedAt: existing.achievedAt,
            },
          });

          if (candidate) {
            await (tx as any).memberAchievement.update({
              where: { id: candidate.id },
              data: {
                title: ach.title,
                description: ach.description || null,
                category: ach.category,
                customCategory: ach.customCategory || null,
                achievedAt: ach.achievedAt,
                images: ach.images || [],
              },
            });
          }
        }
      } catch (err) {
        console.error('Failed to sync member achievement on update:', err);
      }

      return ach;
    });

    return updated;
  }

  async delete(id: string, userId: string, options?: { advancedAuth?: boolean }) {
    const existing = await prisma.achievement.findUnique({
      where: { id },
      select: {
        id: true,
        familyId: true,
        createdBy: true,
        achievedBy: true,
        title: true,
        achievedAt: true,
      },
    });

    if (!existing) {
      throw this.buildError('Không tìm thấy thành tích', 404, 'NOT_FOUND');
    }

    await this.canModifyAchievement(userId, existing, options);

    await prisma.$transaction(async (tx) => {
      // Best-effort: try to delete corresponding member achievement
      try {
        const member = await tx.familyMember.findFirst({
          where: {
            familyId: existing.familyId,
            name: existing.achievedBy,
            isDeleted: false,
          },
          select: { id: true },
        });

        if (member) {
          const candidate = await (tx as any).memberAchievement.findFirst({
            where: {
              memberId: member.id,
              title: existing.title,
              achievedAt: existing.achievedAt,
            },
          });

          if (candidate) {
            await (tx as any).memberAchievement.delete({
              where: { id: candidate.id },
            });
          }
        }
      } catch (err) {
        console.error('Failed to sync member achievement on delete:', err);
      }

      await tx.achievement.delete({ where: { id } });
    });

    return { success: true };
  }

  async appendImages(id: string, userId: string, imageUrls: string[]) {
    const existing = await prisma.achievement.findUnique({
      where: { id },
      select: {
        id: true,
        familyId: true,
        createdBy: true,
        achievedBy: true,
        images: true,
      },
    });

    if (!existing) {
      throw this.buildError('Không tìm thấy thành tích', 404, 'NOT_FOUND');
    }

    // Chỉ cho phép admin/creator/owner thêm hình ảnh (advanced auth)
    await this.canModifyAchievement(userId, existing, { advancedAuth: true });

    const currentImages = existing.images || [];
    const newImages = [
      ...currentImages,
      ...this.normalizeImages(imageUrls),
    ];

    const updated = await prisma.achievement.update({
      where: { id },
      data: { images: newImages },
    });

    return updated;
  }

  async toggleLike(id: string, userId: string) {
    const achievement = await prisma.achievement.findUnique({
      where: { id },
      include: {
        family: {
          select: { id: true, adminId: true, users: { select: { id: true } } },
        },
      },
    });

    if (!achievement) {
      throw this.buildError('Không tìm thấy thành tích', 404, 'NOT_FOUND');
    }

    const family = achievement.family;
    const isMember =
      family.adminId === userId || family.users.some((u) => u.id === userId);

    if (!isMember) {
      throw this.buildError('Bạn không có quyền tương tác với thành tích này', 403, 'FORBIDDEN');
    }

    const likes = Array.isArray(achievement.likes) ? [...achievement.likes] : [];
    const index = likes.indexOf(userId);

    if (index === -1) {
      likes.push(userId);
    } else {
      likes.splice(index, 1);
    }

    const updated = await prisma.achievement.update({
      where: { id },
      data: { likes },
    });

    const { family: _family, ...rest } = updated as any;
    return rest;
  }
}

export default new AchievementService();
