import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Pencil, Award, Loader2, Upload, X } from 'lucide-react';
import SelectWithOther from './SelectWithOther';
import {
  getMemberAchievements,
  createMemberAchievement,
  updateMemberAchievement,
  deleteMemberAchievement,
} from '../../../services/memberService';
import achievementService from '../../../services/achievementService';

const ACHIEVEMENT_CATEGORIES = [
  'Học tập',
  'Nghề nghiệp',
  'Thể thao',
  'Nghệ thuật',
  'Khoa học',
  'Kinh doanh',
  'Cộng đồng',
  'Gia đình',
  'Quân sự',
  'Chính trị',
  'Khác',
];

// Inline Form Component - giống 100% AddAchievementForm nhưng không có modal wrapper
const AchievementFormInline = ({ onSubmit, onCancel, initialData, isEditing, saving, memberName }) => {
  const [formData, setFormData] = useState({
    name: memberName || initialData?.name || '',
    title: initialData?.title || '',
    category: initialData?.category || '',
    description: initialData?.description || '',
    achievedAt: initialData?.achievedAt
      ? initialData.achievedAt.split('T')[0]
      : new Date().toISOString().split('T')[0],
    images: [],
  });

  const categories = [
    'Võ thuật',
    'Học tập',
    'Nghệ thuật',
    'Khoa học',
    'Thể thao',
    'Âm nhạc',
    'Công nghệ',
    'Kinh doanh',
    'Sáng tạo',
    'Tình nguyện',
  ];

  const handleInputChange = (field, value) => {
    setFormData((prev) => {
      if (field === 'images') {
        const newImages = Array.from(value);
        return {
          ...prev,
          images: [...prev.images, ...newImages],
        };
      }
      return {
        ...prev,
        [field]: value,
      };
    });
  };

  const handleRemoveImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!formData?.title || !formData?.category || !formData?.achievedAt) {
      return;
    }
    onSubmit(formData);
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="overflow-hidden mb-6"
    >
      <div className="floating-content rounded-3xl p-8 backdrop-blur-cosmic relative">
        {/* Form Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-accent bg-gradient-to-r from-secondary via-accent to-cosmic-energy bg-clip-text text-transparent">
            {isEditing ? 'Chỉnh sửa thành tích' : 'Thêm thành tích mới'}
          </h2>
          <div className="w-16 h-px bg-gradient-to-r from-transparent via-accent to-transparent mx-auto mt-2"></div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name Input - prefilled and read-only */}
          <div className="space-y-2">
            <label className="text-accent font-medium text-sm">Họ tên *</label>
            <input
              type="text"
              required
              value={formData?.name}
              readOnly
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cosmic-energy focus:border-cosmic-energy focus:bg-white/15 transition-all duration-300 cursor-not-allowed opacity-70"
              placeholder="Họ tên thành viên"
            />
          </div>

          {/* Title Input */}
          <div className="space-y-2">
            <label className="text-accent font-medium text-sm">Tên thành tích *</label>
            <input
              type="text"
              required
              value={formData?.title}
              onChange={(e) => handleInputChange('title', e?.target?.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cosmic-energy focus:border-cosmic-energy focus:bg-white/15 transition-all duration-300"
              placeholder="VD: Giải nhất Olympic Toán học"
            />
          </div>

          {/* Category Select - using SelectWithOther */}
          <SelectWithOther
            label="Loại thành tích"
            value={formData?.category}
            onChange={(value) => handleInputChange('category', value)}
            options={categories}
            required
            placeholder="Chọn loại thành tích"
            otherPlaceholder="Nhập loại thành tích khác..."
          />

          {/* Image Upload */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-accent font-medium text-sm">Hình ảnh đính kèm</label>
              <span className="text-xs text-muted-foreground">
                {formData.images.length} ảnh đã chọn
              </span>
            </div>

            <div className="relative">
              <input
                type="file"
                id="achievement-images-inline"
                accept="image/*"
                multiple
                onChange={(e) => handleInputChange('images', e?.target?.files)}
                className="hidden"
              />
              <label
                htmlFor="achievement-images-inline"
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:border-accent hover:bg-white/5 transition-all duration-300 group"
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <div className="p-3 rounded-full bg-white/5 group-hover:bg-accent/10 transition-colors mb-2">
                    <Upload className="w-6 h-6 text-white/70 group-hover:text-accent transition-colors" />
                  </div>
                  <p className="text-sm text-white/50 group-hover:text-white/80 transition-colors">
                    <span className="font-semibold">Thêm ảnh</span>
                    <span className="text-xs ml-1">(Có thể chọn nhiều ảnh)</span>
                  </p>
                </div>
              </label>
            </div>

            {/* Images Grid */}
            {formData.images.length > 0 && (
              <div className={`grid gap-3 mt-4 ${formData.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                <AnimatePresence mode="popLayout">
                  {formData.images.map((file, index) => (
                    <motion.div
                      key={index}
                      layout
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="relative group aspect-video bg-black/20 rounded-xl overflow-hidden border border-white/10"
                    >
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Preview ${index}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index)}
                          className="p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-lg transition-colors transform hover:scale-110"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                        <p className="text-xs text-white/80 truncate px-1">
                          {file.name}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Description Textarea */}
          <div className="space-y-2">
            <label className="text-accent font-medium text-sm">Mô tả</label>
            <textarea
              rows={3}
              value={formData?.description}
              onChange={(e) => handleInputChange('description', e?.target?.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cosmic-energy focus:border-cosmic-energy focus:bg-white/15 transition-all duration-300 resize-none"
              placeholder="Mô tả chi tiết về thành tích"
            />
          </div>

          {/* Date Input */}
          <div className="space-y-2">
            <label className="text-accent font-medium text-sm">Ngày đạt được *</label>
            <input
              type="date"
              required
              value={formData?.achievedAt}
              onChange={(e) => handleInputChange('achievedAt', e?.target?.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cosmic-energy focus:border-cosmic-energy focus:bg-white/15 transition-all duration-300"
            />
          </div>

          {/* Form Actions */}
          <div className="flex space-x-4 pt-4">
            <motion.button
              type="button"
              onClick={onCancel}
              className="flex-1 px-6 py-3 border mystical-border rounded-xl text-muted-foreground hover:text-foreground hover:border-accent/50 transition-all duration-300"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Hủy
            </motion.button>

            <motion.button
              type="submit"
              disabled={saving}
              className="flex-1 px-6 py-3 rounded-xl text-white font-medium bg-gradient-to-r from-accent to-cosmic-energy hover:from-accent/90 hover:to-cosmic-energy/90 transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {isEditing ? 'Cập nhật' : 'Lưu'}
            </motion.button>
          </div>
        </form>

        {/* Cosmic decoration */}
        <div className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-accent/50 animate-pulse"></div>
        <div
          className="absolute -bottom-2 -left-2 w-3 h-3 rounded-full bg-secondary/50 animate-pulse"
          style={{ animationDelay: '1s' }}
        ></div>
      </div>
    </motion.div>
  );
};

const AchievementManager = ({ familyId, memberId, memberName }) => {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingData, setEditingData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    fetchAchievements();
  }, [familyId, memberId]);

  const fetchAchievements = async () => {
    try {
      setLoading(true);
      const data = await getMemberAchievements(familyId, memberId);
      setAchievements(data || []);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch achievements:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenForm = (achievement = null) => {
    setEditingData(achievement);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingData(null);
  };

  const handleSubmit = async (formData) => {
    try {
      setSaving(true);
      setError(null);

      // Upload images first if any (File objects -> URLs)
      let imageUrls = [];
      if (formData.images && formData.images.length > 0) {
        // Filter out any existing URLs (strings) and only upload new File objects
        const existingUrls = formData.images.filter((img) => typeof img === 'string');
        const newFiles = formData.images.filter((img) => img instanceof File);

        if (newFiles.length > 0) {
          const uploadedUrls = await achievementService.uploadAchievementImages(newFiles);
          imageUrls = [...existingUrls, ...uploadedUrls];
        } else {
          imageUrls = existingUrls;
        }
      }

      const data = {
        title: formData.title,
        description: formData.description || null,
        category: formData.category,
        customCategory: formData.category === 'Khác' ? formData.customCategory : null,
        achievedAt: formData.achievedAt,
        images: imageUrls,
      };

      if (editingData?.id) {
        await updateMemberAchievement(familyId, memberId, editingData.id, data);
      } else {
        await createMemberAchievement(familyId, memberId, data);
      }

      await fetchAchievements();
      handleCloseForm();
    } catch (err) {
      console.error('Failed to save achievement:', err);
      setError(err.message || 'Không thể lưu thành tựu');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (achievementId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa thành tựu này?')) {
      return;
    }

    try {
      setDeleting(achievementId);
      await deleteMemberAchievement(familyId, memberId, achievementId);
      setAchievements((prev) => prev.filter((a) => a.id !== achievementId));
    } catch (err) {
      console.error('Failed to delete achievement:', err);
      setError(err.message || 'Không thể xóa thành tựu');
    } finally {
      setDeleting(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <div className="mt-8 pt-8 border-t border-white/10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Award className="w-6 h-6 text-accent" />
          <h2 className="text-xl font-semibold text-foreground">Thành tựu cá nhân</h2>
        </div>
        <motion.button
          type="button"
          onClick={() => handleOpenForm()}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-accent to-cosmic-energy hover:from-accent/90 hover:to-cosmic-energy/90 text-white rounded-xl transition-all duration-300"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Plus className="w-4 h-4" />
          Thêm thành tựu
        </motion.button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Add/Edit Form Inline */}
      <AnimatePresence>
        {showForm && (
          <AchievementFormInline
            onSubmit={handleSubmit}
            onCancel={handleCloseForm}
            initialData={editingData}
            isEditing={!!editingData}
            saving={saving}
            memberName={memberName}
          />
        )}
      </AnimatePresence>

      {/* Achievements List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-accent" />
        </div>
      ) : achievements.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <Award className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Chưa có thành tựu nào</p>
          <p className="text-sm mt-1">Nhấn "Thêm thành tựu" để bắt đầu</p>
        </div>
      ) : (
        <div className="space-y-3">
          {achievements.map((achievement) => (
            <motion.div
              key={achievement.id}
              className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-colors"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-foreground">{achievement.title}</h4>
                    <span className="px-2 py-0.5 text-xs rounded-full bg-accent/20 text-accent">
                      {achievement.category === 'Khác'
                        ? achievement.customCategory
                        : achievement.category}
                    </span>
                  </div>
                  {achievement.description && (
                    <p className="text-sm text-muted-foreground mb-2">{achievement.description}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {formatDate(achievement.achievedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <button
                    type="button"
                    onClick={() => handleOpenForm(achievement)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground hover:text-accent"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(achievement.id)}
                    disabled={deleting === achievement.id}
                    className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-muted-foreground hover:text-red-400 disabled:opacity-50"
                  >
                    {deleting === achievement.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AchievementManager;
