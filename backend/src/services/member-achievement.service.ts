import prisma from '../utils/prisma';
// NOTE: Prisma client exposes `memberAchievement` delegate for model MemberAchievement
// as confirmed in node_modules/.prisma/client/index.d.ts. The type error reported
// by the editor may be stale; ensure the backend project is using the same
// generated client (npx prisma generate in backend) and TypeScript points to
// that installation.

export interface CreateMemberAchievementInput {
  memberId: string;
  userId: string;
  title: string;
  description?: string | null;
  category: string;
  customCategory?: string | null;
  achievedAt: string; // ISO date string
  images?: string[];
}

export interface UpdateMemberAchievementInput {
  id: string;
  userId: string;
  title?: string;
  description?: string | null;
  category?: string;
  customCategory?: string | null;
  achievedAt?: string; // ISO date string
  images?: string[];
}

export class MemberAchievementService {
  private buildError(message: string, status = 400, code = 'VALIDATION_ERROR') {
    const error: any = new Error(message);
    error.status = status;
    error.code = code;
    return error;
  }

  private async ensureMemberAndFamily(memberId: string, userId: string) {
    const member = await prisma.familyMember.findUnique({
      where: { id: memberId },
      include: {
        family: {
          select: {
            id: true,
            adminId: true,
            users: { select: { id: true } },
          },
        },
      },
    });

    if (!member) {
      throw this.buildError('Thành viên không tồn tại', 404, 'NOT_FOUND');
    }

    const family = member.family;
    const isMember =
      family.adminId === userId || family.users.some((u) => u.id === userId);

    if (!isMember) {
      throw this.buildError('Bạn không phải thành viên của gia đình này', 403, 'FORBIDDEN');
    }

    return member;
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

  private async canModifyMemberAchievement(
    userId: string,
    achievement: { memberId: string },
    options?: { advancedAuth?: boolean }
  ) {
    const { advancedAuth = false } = options || {};

    const member = await prisma.familyMember.findUnique({
      where: { id: achievement.memberId },
      include: {
        family: {
          select: {
            id: true,
            adminId: true,
            users: { select: { id: true } },
          },
        },
      },
    });

    if (!member) {
      throw this.buildError('Thành viên không tồn tại', 404, 'NOT_FOUND');
    }

    const family = member.family;
    const isMember =
      family.adminId === userId || family.users.some((u) => u.id === userId);

    if (!isMember) {
      throw this.buildError('Bạn không phải thành viên của gia đình này', 403, 'FORBIDDEN');
    }

    if (!advancedAuth) return true;

    if (family.adminId === userId) return true;
    if (member.linkedUserId && member.linkedUserId === userId) return true;

    throw this.buildError('Bạn không có quyền chỉnh sửa thành tích này', 403, 'FORBIDDEN');
  }

  async create(input: CreateMemberAchievementInput) {
    const { memberId, userId, title, description, category, customCategory, achievedAt, images } = input;

    if (!title || !title.trim()) {
      throw this.buildError('Tiêu đề thành tích là bắt buộc');
    }
    if (!category || !category.trim()) {
      throw this.buildError('Loại thành tích là bắt buộc');
    }

    await this.ensureMemberAndFamily(memberId, userId);

  const achievedAtDate = this.parseAchievedAt(achievedAt);
  const normalizedImages = this.normalizeImages(images);

  const achievement = await (prisma as any).memberAchievement.create({
      data: {
        memberId,
        title: title.trim(),
        description: description?.trim() || null,
        category,
        customCategory: customCategory?.trim() || null,
        achievedAt: achievedAtDate,
        images: normalizedImages,
      },
    });

    return achievement;
  }

  async listByMember(memberId: string, userId: string) {
  const member = await this.ensureMemberAndFamily(memberId, userId);

  const achievements = await (prisma as any).memberAchievement.findMany({
      where: { memberId: member.id },
      orderBy: { achievedAt: 'desc' },
    });

    return achievements;
  }

  async getById(id: string, userId: string) {
    const achievement = await (prisma as any).memberAchievement.findUnique({
      where: { id },
      include: {
        member: {
          include: {
            family: {
              select: {
                id: true,
                adminId: true,
                users: { select: { id: true } },
              },
            },
          },
        },
      },
    });

    if (!achievement) {
      throw this.buildError('Không tìm thấy thành tích cá nhân', 404, 'NOT_FOUND');
    }

    const family = achievement.member.family;
    const isMember =
      family.adminId === userId || family.users.some((u: any) => u.id === userId);

    if (!isMember) {
      throw this.buildError('Bạn không có quyền xem thành tích này', 403, 'FORBIDDEN');
    }

    const { member, ...rest } = achievement as any;
    return rest;
  }

  async update(input: UpdateMemberAchievementInput, options?: { advancedAuth?: boolean }) {
  const { id, userId, title, description, category, customCategory, achievedAt, images } = input;

  const existing = await (prisma as any).memberAchievement.findUnique({
      where: { id },
      select: {
        id: true,
        memberId: true,
      },
    });

    if (!existing) {
      throw this.buildError('Không tìm thấy thành tích cá nhân', 404, 'NOT_FOUND');
    }

    await this.canModifyMemberAchievement(userId, existing, options);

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
    if (typeof achievedAt !== 'undefined') {
      data.achievedAt = this.parseAchievedAt(achievedAt);
    }
    if (typeof images !== 'undefined') {
      data.images = this.normalizeImages(images);
    }

    const updated = await (prisma as any).memberAchievement.update({
      where: { id },
      data,
    });

    return updated;
  }

  async delete(id: string, userId: string, options?: { advancedAuth?: boolean }) {
    const existing = await (prisma as any).memberAchievement.findUnique({
      where: { id },
      select: {
        id: true,
        memberId: true,
      },
    });

    if (!existing) {
      throw this.buildError('Không tìm thấy thành tích cá nhân', 404, 'NOT_FOUND');
  }

  await this.canModifyMemberAchievement(userId, existing, options);

  await (prisma as any).memberAchievement.delete({ where: { id } });

    return { success: true };
  }

  async getAllForMember(memberId: string, userId: string) {
    const member = await this.ensureMemberAndFamily(memberId, userId);

    const [memberAchievements, familyAchievements] = await Promise.all([
      (prisma as any).memberAchievement.findMany({
        where: { memberId: member.id },
        orderBy: { achievedAt: 'desc' },
      }),
      prisma.achievement.findMany({
        where: {
          familyId: member.familyId,
          achievedBy: member.name,
        },
        orderBy: { achievedAt: 'desc' },
      }),
    ]);

    return {
      memberAchievements,
      familyAchievements,
    };
  }
}

export default new MemberAchievementService();
