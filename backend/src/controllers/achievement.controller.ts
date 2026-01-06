import { Request, Response } from 'express';
import achievementService, {
  CreateAchievementInput,
  ListAchievementsInput,
  UpdateAchievementInput,
} from '../services/achievement.service';

export class AchievementController {
  async create(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: { code: 'UNAUTHORIZED', message: 'Không được phép' },
        });
      }

      const familyId = req.params.familyId as string;
      const userId = req.user.id as string;

      // Images can come from JSON body (images) or from upload middleware (images/imageUrls)
      const {
        title,
        description,
        category,
        customCategory,
        achievedBy,
        achievedAt,
        images: rawImages,
        imageUrls,
      } = req.body as any;

  const images: string[] = ((imageUrls as string[] | undefined) || (rawImages as string[] | undefined)) ?? [];

      const input: CreateAchievementInput = {
        familyId,
        userId,
        title,
        description,
        category,
        customCategory,
        achievedBy,
        achievedAt,
        images,
      };

      const achievement = await achievementService.create(input);

      return res.status(201).json({
        message: 'Tạo thành tích thành công',
        data: achievement,
      });
    } catch (err: any) {
      console.error('Create achievement error:', err);
      const status = err.status || 500;
      const code = err.code || (status === 500 ? 'SERVER_ERROR' : 'VALIDATION_ERROR');
      const message = err.message || (status === 500 ? 'Lỗi hệ thống' : 'Dữ liệu không hợp lệ');

      return res.status(status).json({ error: { code, message } });
    }
  }

  async list(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: { code: 'UNAUTHORIZED', message: 'Không được phép' },
        });
      }

      const familyId = req.params.familyId as string;
      const userId = req.user.id as string;
      const { page, limit, category, sortBy, sortOrder, name, fromYear, toYear } = req.query as any;

      // Build ListAchievementsInput safely under exactOptionalPropertyTypes
      const input: ListAchievementsInput = {
        familyId,
        userId,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 10,
        sortBy: (sortBy as any) || 'achievedAt',
        sortOrder: (sortOrder as any) || 'desc',
      };

      if (typeof category === 'string' && category.trim() && category !== 'all') {
        input.category = category;
      }

      if (typeof name === 'string' && name.trim()) {
        input.name = name;
      }

      if (typeof fromYear !== 'undefined') {
        const n = Number(fromYear);
        if (!Number.isNaN(n)) {
          input.fromYear = n;
        }
      }

      if (typeof toYear !== 'undefined') {
        const n = Number(toYear);
        if (!Number.isNaN(n)) {
          input.toYear = n;
        }
      }

      const result = await achievementService.list(input);

      return res.status(200).json(result);
    } catch (err: any) {
      console.error('List achievements error:', err);
      const status = err.status || 500;
      const code = err.code || (status === 500 ? 'SERVER_ERROR' : 'VALIDATION_ERROR');
      const message = err.message || (status === 500 ? 'Lỗi hệ thống' : 'Dữ liệu không hợp lệ');

      return res.status(status).json({ error: { code, message } });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: { code: 'UNAUTHORIZED', message: 'Không được phép' },
        });
      }

      const id = req.params.id as string;
      const userId = req.user.id as string;

      const achievement = await achievementService.getById(userId, id);

      return res.status(200).json({ data: achievement });
    } catch (err: any) {
      console.error('Get achievement error:', err);
      const status = err.status || 500;
      const code = err.code || (status === 500 ? 'SERVER_ERROR' : 'VALIDATION_ERROR');
      const message = err.message || (status === 500 ? 'Lỗi hệ thống' : 'Dữ liệu không hợp lệ');

      return res.status(status).json({ error: { code, message } });
    }
  }

  async update(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: { code: 'UNAUTHORIZED', message: 'Không được phép' },
        });
      }

      const id = req.params.id as string;
      const userId = req.user.id as string;

      const {
        title,
        description,
        category,
        customCategory,
        achievedBy,
        achievedAt,
        images: rawImages,
        imageUrls,
      } = req.body as any;

  const images = (imageUrls as string[] | undefined) ?? (rawImages as string[] | undefined);

      const updateInput: UpdateAchievementInput = {
        id,
        userId,
        title,
        description,
        category,
        customCategory,
        achievedBy,
        achievedAt,
      };

      if (typeof images !== 'undefined') {
        updateInput.images = images;
      }

  const updated = await achievementService.update(updateInput, { advancedAuth: true });

      return res.status(200).json({
        message: 'Cập nhật thành tích thành công',
        data: updated,
      });
    } catch (err: any) {
      console.error('Update achievement error:', err);
      const status = err.status || 500;
      const code = err.code || (status === 500 ? 'SERVER_ERROR' : 'VALIDATION_ERROR');
      const message = err.message || (status === 500 ? 'Lỗi hệ thống' : 'Dữ liệu không hợp lệ');

      return res.status(status).json({ error: { code, message } });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: { code: 'UNAUTHORIZED', message: 'Không được phép' },
        });
      }

      const id = req.params.id as string;
      const userId = req.user.id as string;

      await achievementService.delete(id, userId, { advancedAuth: true });

      return res.status(200).json({
        message: 'Xóa thành tích thành công',
      });
    } catch (err: any) {
      console.error('Delete achievement error:', err);
      const status = err.status || 500;
      const code = err.code || (status === 500 ? 'SERVER_ERROR' : 'VALIDATION_ERROR');
      const message = err.message || (status === 500 ? 'Lỗi hệ thống' : 'Dữ liệu không hợp lệ');

      return res.status(status).json({ error: { code, message } });
    }
  }

  async toggleLike(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: { code: 'UNAUTHORIZED', message: 'Không được phép' },
        });
      }

      const id = req.params.id as string;
      const userId = req.user.id as string;

      const result = await achievementService.toggleLike(id, userId);

      return res.status(200).json({ data: result });
    } catch (err: any) {
      console.error('Toggle like achievement error:', err);
      const status = err.status || 500;
      const code = err.code || (status === 500 ? 'SERVER_ERROR' : 'VALIDATION_ERROR');
      const message = err.message || (status === 500 ? 'Lỗi hệ thống' : 'Dữ liệu không hợp lệ');

      return res.status(status).json({ error: { code, message } });
    }
  }

  async appendImages(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: { code: 'UNAUTHORIZED', message: 'Không được phép' },
        });
      }

      const id = req.params.id as string;
      const userId = req.user.id as string;
      const imageUrls = (req.body.imageUrls || []) as string[];

      const updated = await achievementService.appendImages(id, userId, imageUrls);

      return res.status(200).json({ data: updated });
    } catch (err: any) {
      console.error('Append images to achievement error:', err);
      const status = err.status || 500;
      const code = err.code || (status === 500 ? 'SERVER_ERROR' : 'VALIDATION_ERROR');
      const message = err.message || (status === 500 ? 'Lỗi hệ thống' : 'Dữ liệu không hợp lệ');

      return res.status(status).json({ error: { code, message } });
    }
  }
}

export default new AchievementController();
