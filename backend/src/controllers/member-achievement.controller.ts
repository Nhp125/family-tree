import { Request, Response } from 'express';
import memberAchievementService, {
  CreateMemberAchievementInput,
  UpdateMemberAchievementInput,
} from '../services/member-achievement.service';

export class MemberAchievementController {
  async create(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: { code: 'UNAUTHORIZED', message: 'Không được phép' },
        });
      }

      const memberId = req.params.memberId as string;
      const userId = req.user.id as string;
      const { title, description, category, customCategory, achievedAt, images } = req.body;

      const input: CreateMemberAchievementInput = {
        memberId,
        userId,
        title,
        description,
        category,
        customCategory,
        achievedAt,
        images,
      };

      const achievement = await memberAchievementService.create(input);

      return res.status(201).json({
        message: 'Tạo thành tích cá nhân thành công',
        data: achievement,
      });
    } catch (err: any) {
      console.error('Create member achievement error:', err);
      const status = err.status || 500;
      const code = err.code || (status === 500 ? 'SERVER_ERROR' : 'VALIDATION_ERROR');
      const message = err.message || (status === 500 ? 'Lỗi hệ thống' : 'Dữ liệu không hợp lệ');

      return res.status(status).json({ error: { code, message } });
    }
  }

  async listByMember(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: { code: 'UNAUTHORIZED', message: 'Không được phép' },
        });
      }

      const memberId = req.params.memberId as string;
      const userId = req.user.id as string;

      const achievements = await memberAchievementService.listByMember(memberId, userId);

      return res.status(200).json({ data: achievements });
    } catch (err: any) {
      console.error('List member achievements error:', err);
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

      const achievement = await memberAchievementService.getById(id, userId);

      return res.status(200).json({ data: achievement });
    } catch (err: any) {
      console.error('Get member achievement error:', err);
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
      const { title, description, category, customCategory, achievedAt, images } = req.body;

      const input: UpdateMemberAchievementInput = {
        id,
        userId,
        title,
        description,
        category,
        customCategory,
        achievedAt,
        images,
      };

      const updated = await memberAchievementService.update(input, { advancedAuth: true });

      return res.status(200).json({
        message: 'Cập nhật thành tích cá nhân thành công',
        data: updated,
      });
    } catch (err: any) {
      console.error('Update member achievement error:', err);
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

      await memberAchievementService.delete(id, userId, { advancedAuth: true });

      return res.status(200).json({
        message: 'Xóa thành tích cá nhân thành công',
      });
    } catch (err: any) {
      console.error('Delete member achievement error:', err);
      const status = err.status || 500;
      const code = err.code || (status === 500 ? 'SERVER_ERROR' : 'VALIDATION_ERROR');
      const message = err.message || (status === 500 ? 'Lỗi hệ thống' : 'Dữ liệu không hợp lệ');

      return res.status(status).json({ error: { code, message } });
    }
  }

  async getAllForMember(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: { code: 'UNAUTHORIZED', message: 'Không được phép' },
        });
      }

      const memberId = req.params.memberId as string;
      const userId = req.user.id as string;

      const result = await memberAchievementService.getAllForMember(memberId, userId);

      return res.status(200).json(result);
    } catch (err: any) {
      console.error('Get all achievements for member error:', err);
      const status = err.status || 500;
      const code = err.code || (status === 500 ? 'SERVER_ERROR' : 'VALIDATION_ERROR');
      const message = err.message || (status === 500 ? 'Lỗi hệ thống' : 'Dữ liệu không hợp lệ');

      return res.status(status).json({ error: { code, message } });
    }
  }
}

export default new MemberAchievementController();
