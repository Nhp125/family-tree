import prisma from "../utils/prisma";

export interface AchievementCreateInput {
  familyId: string;
  createdBy: string;
  title: string;
  description?: string | null;
  category: string;
  customCategory?: string | null;
  achievedById?: string | null;
  achievedByTextForFamily?: string | null;
  achievedAt: Date;
  images?: string[];
}

export interface AchievementListFilters {
  name?: string | undefined;
  category?: string | undefined;
  generation?: number | undefined;
  fromYear?: number | undefined;
  toYear?: number | undefined;
}

export class AchievementService {
  async listFamilyAchievements(
    familyId: string,
    filters: AchievementListFilters = {}
  ) {
    const where: any = { familyId };

    if (filters.name) {
      where.OR = [
        { title: { contains: filters.name, mode: "insensitive" } },
        { achievedBy: { contains: filters.name, mode: "insensitive" } },
      ];
    }

    if (filters.category) {
      where.category = filters.category;
    }

    if (filters.fromYear || filters.toYear) {
      where.achievedAt = {};
      if (filters.fromYear) {
        where.achievedAt.gte = new Date(filters.fromYear, 0, 1);
      }
      if (filters.toYear) {
        where.achievedAt.lte = new Date(
          filters.toYear,
          11,
          31,
          23,
          59,
          59,
          999
        );
      }
    }

    const achievements = await prisma.achievement.findMany({
      where,
      include: {
        achievedByMember: true,
      },
      orderBy: { achievedAt: "desc" },
    });

    if (filters.generation) {
      return achievements.filter(
        (a) =>
          a.achievedByMember &&
          a.achievedByMember.generation === filters.generation
      );
    }

    return achievements;
  }

  async createAchievement(input: AchievementCreateInput) {
    const {
      familyId,
      createdBy,
      title,
      description,
      category,
      customCategory,
      achievedById,
      achievedByTextForFamily,
      achievedAt,
      images = [],
    } = input;

    // Nếu có achievedById thì kiểm tra member thuộc family và lấy tên
    let achievedByName: string;
    let memberName: string | null = null;

    if (achievedById) {
      const member = await prisma.familyMember.findFirst({
        where: {
          id: achievedById,
          familyId,
          isDeleted: false,
        } as any,
      });

      if (!member) {
        throw new Error("Member not found in this family");
      }

      achievedByName = member.name;
      memberName = member.name;
    } else {
      achievedByName = achievedByTextForFamily || "Thành tích gia đình";
    }

    const achievement = await prisma.$transaction(async (tx) => {
      const createdAchievement = await tx.achievement.create({
        data: {
          familyId,
          createdBy,
          title,
          description: description || null,
          category,
          customCategory: customCategory || null,
          achievedBy: achievedByName,
          achievedById: achievedById || null,
          achievedAt,
          images,
          likes: [],
        },
      });

      // Sync MemberAchievement nếu là thành tích cá nhân
      if (createdAchievement.achievedById) {
        await (tx as any).memberAchievement.create({
          data: {
            memberId: createdAchievement.achievedById,
            title: createdAchievement.title,
            description: createdAchievement.description,
            category: createdAchievement.category,
            customCategory: createdAchievement.customCategory,
            achievedAt: createdAchievement.achievedAt,
            images: createdAchievement.images,
          },
        });
      }

      return createdAchievement;
    });

    // Send NEW_ACHIEVEMENT notification to all family members
    try {
      const notificationService = (await import("./notification.service"))
        .default;
      await notificationService.notifyFamilyMembers(
        familyId,
        createdBy,
        "NEW_ACHIEVEMENT",
        "Thành tích mới",
        memberName
          ? `${memberName} đã đạt được thành tích: ${title}`
          : `Gia đình có thành tích mới: ${title}`,
        {
          achievementId: achievement.id,
          memberId: achievedById || null,
          memberName: memberName,
          achievementTitle: title,
          category: category,
        }
      );
    } catch (error) {
      console.error("Failed to create NEW_ACHIEVEMENT notification:", error);
    }

    // Emit real-time socket event for new achievement
    try {
      const { getSocketService } = await import("./socket.service");
      const socketService = getSocketService();

      // Include achievedByMember for display
      const achievementWithMember = await prisma.achievement.findUnique({
        where: { id: achievement.id },
        include: { achievedByMember: true },
      });

      socketService.emitToFamily(
        familyId,
        "new-achievement",
        achievementWithMember,
        createdBy
      );
    } catch (error) {
      console.error("Failed to emit new-achievement socket event:", error);
    }

    return achievement;
  }

  async updateAchievement(
    familyId: string,
    achievementId: string,
    data: {
      title?: string;
      description?: string | null;
      category?: string;
      customCategory?: string | null;
      achievedById?: string | null;
      achievedByTextForFamily?: string | null;
      achievedAt?: Date | undefined;
      images?: string[];
    }
  ) {
    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.achievement.findFirst({
        where: { id: achievementId, familyId },
      });

      if (!existing) {
        throw new Error("Achievement not found in this family");
      }

      let achievedByName = existing.achievedBy;
      let achievedById = existing.achievedById;

      if (typeof data.achievedById !== "undefined") {
        if (data.achievedById) {
          const member = await tx.familyMember.findFirst({
            where: {
              id: data.achievedById,
              familyId,
              isDeleted: false,
            } as any,
          });

          if (!member) {
            throw new Error("Member not found in this family");
          }

          achievedByName = member.name;
          achievedById = data.achievedById;
        } else {
          achievedByName =
            data.achievedByTextForFamily || "Thành tích gia đình";
          achievedById = null;
        }
      } else if (
        typeof data.achievedByTextForFamily !== "undefined" &&
        !existing.achievedById
      ) {
        achievedByName = data.achievedByTextForFamily || achievedByName;
      }

      const updatedAchievement = await tx.achievement.update({
        where: { id: achievementId },
        data: {
          title: data.title ?? existing.title,
          description:
            typeof data.description !== "undefined"
              ? data.description
              : existing.description,
          category: data.category ?? existing.category,
          customCategory:
            typeof data.customCategory !== "undefined"
              ? data.customCategory
              : existing.customCategory,
          achievedBy: achievedByName,
          achievedById,
          achievedAt: data.achievedAt ?? existing.achievedAt,
          images: data.images ?? existing.images,
        },
      });

      const oldMemberId = existing.achievedById;
      const newMemberId = achievedById;

      // Case: từ có -> null: xóa cứng MemberAchievement cũ
      if (oldMemberId && !newMemberId) {
        await (tx as any).memberAchievement.deleteMany({
          where: {
            memberId: oldMemberId,
          },
        });
      }

      // Case: null -> có: tạo mới MemberAchievement
      if (!oldMemberId && newMemberId) {
        await (tx as any).memberAchievement.create({
          data: {
            memberId: newMemberId,
            title: updatedAchievement.title,
            description: updatedAchievement.description,
            category: updatedAchievement.category,
            customCategory: updatedAchievement.customCategory,
            achievedAt: updatedAchievement.achievedAt,
            images: updatedAchievement.images,
          },
        });
      }

      // Case: đổi member A -> member B: xóa cứng của A, tạo mới cho B
      if (oldMemberId && newMemberId && oldMemberId !== newMemberId) {
        await (tx as any).memberAchievement.deleteMany({
          where: {
            memberId: oldMemberId,
          },
        });

        await (tx as any).memberAchievement.create({
          data: {
            memberId: newMemberId,
            title: updatedAchievement.title,
            description: updatedAchievement.description,
            category: updatedAchievement.category,
            customCategory: updatedAchievement.customCategory,
            achievedAt: updatedAchievement.achievedAt,
            images: updatedAchievement.images,
          },
        });
      }

      // Case: member giữ nguyên: cập nhật lại MemberAchievement
      if (oldMemberId && newMemberId && oldMemberId === newMemberId) {
        await (tx as any).memberAchievement.updateMany({
          where: {
            memberId: newMemberId,
          },
          data: {
            title: updatedAchievement.title,
            description: updatedAchievement.description,
            category: updatedAchievement.category,
            customCategory: updatedAchievement.customCategory,
            achievedAt: updatedAchievement.achievedAt,
            images: updatedAchievement.images,
          },
        });
      }

      return updatedAchievement;
    });

    return updated;
  }

  async deleteAchievement(familyId: string, achievementId: string) {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.achievement.findFirst({
        where: { id: achievementId, familyId },
      });

      if (!existing) {
        throw new Error("Achievement not found in this family");
      }

      // Xóa cứng mọi MemberAchievement liên quan tới member này cho achievement này
      if (existing.achievedById) {
        await (tx as any).memberAchievement.deleteMany({
          where: {
            memberId: existing.achievedById,
          },
        });
      }

      await tx.achievement.delete({
        where: { id: achievementId },
      });
    });

    return { success: true };
  }

  async toggleLike(familyId: string, achievementId: string, userId: string) {
    const achievement = await prisma.achievement.findFirst({
      where: { id: achievementId, familyId },
      include: {
        family: { select: { name: true } },
        achievedByMember: {
          select: { id: true, linkedUserId: true, name: true },
        },
      },
    });

    if (!achievement) {
      throw new Error("Achievement not found in this family");
    }

    const likes = achievement.likes || [];
    const hasLiked = likes.includes(userId);

    const updatedLikes = hasLiked
      ? likes.filter((id) => id !== userId)
      : [...likes, userId];

    const updated = await prisma.achievement.update({
      where: { id: achievementId },
      data: { likes: updatedLikes },
    });

    // Send notification when someone likes (not unlikes)
    // Notify the achievement owner (linked user of achievedByMember)
    const ownerUserId = achievement.achievedByMember?.linkedUserId;

    if (!hasLiked && ownerUserId && ownerUserId !== userId) {
      try {
        // Import notification service dynamically to avoid circular deps
        const notificationService = (await import("./notification.service"))
          .default;

        // Get liker's name
        const liker = await prisma.user.findUnique({
          where: { id: userId },
          select: { name: true },
        });

        await notificationService.createNotification({
          userId: ownerUserId, // Notify the achievement owner
          senderId: userId,
          familyId,
          type: "ACHIEVEMENT_LIKED",
          title: "Thành tích được yêu thích",
          message: `${liker?.name || "Thành viên"} đã thả tim cho thành tích "${
            achievement.title
          }"`,
          data: {
            achievementId: achievement.id,
            achievementTitle: achievement.title,
            likerName: liker?.name,
          },
        });
      } catch (error) {
        console.error(
          "Failed to create ACHIEVEMENT_LIKED notification:",
          error
        );
      }
    }

    return {
      liked: !hasLiked,
      likeCount: updated.likes.length,
      likes: updated.likes,
    };
  }
}

export const achievementService = new AchievementService();
