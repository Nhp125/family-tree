import React, { useState } from 'react';
import { motion } from 'framer-motion';

const AddAchievementForm = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    date: new Date()?.toISOString()?.split('T')?.[0],
    generation: '',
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
  ];

  const generations = ['1', '2', '3', '4', '5', '6'];

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!formData?.name || !formData?.category || !formData?.description || !formData?.generation) {
      return;
    }
    onSubmit(formData);
  };

  return (
    <motion.div
      className="fixed inset-0 bg-background/80 backdrop-blur-md flex items-center justify-center z-50 px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onCancel}
    >
      <motion.div
        className="floating-content rounded-3xl p-8 w-full max-w-md backdrop-blur-cosmic"
        initial={{ opacity: 0, scale: 0.8, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.8, y: 50 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        onClick={(e) => e?.stopPropagation()}
      >
        {/* Form Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-accent bg-gradient-to-r from-secondary via-accent to-cosmic-energy bg-clip-text text-transparent">
            Thêm thành tích mới
          </h2>
          <div className="w-16 h-px bg-gradient-to-r from-transparent via-accent to-transparent mx-auto mt-2"></div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name Input */}
          <div className="space-y-2">
            <label className="text-accent font-medium text-sm">Họ tên *</label>
            <input
              type="text"
              required
              value={formData?.name}
              onChange={(e) => handleInputChange('name', e?.target?.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cosmic-energy focus:border-cosmic-energy focus:bg-white/15 transition-all duration-300"
              placeholder="Nhập họ tên đầy đủ"
            />
          </div>

          {/* Category Select */}
          <div className="space-y-2">
            <label className="text-accent font-medium text-sm">Loại thành tích *</label>
            <select
              required
              value={formData?.category}
              onChange={(e) => handleInputChange('category', e?.target?.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cosmic-energy focus:border-cosmic-energy focus:bg-white/15 transition-all duration-300"
            >
              <option value="" className="bg-gray-800 text-white">
                Chọn loại thành tích
              </option>
              {categories?.map((category) => (
                <option key={category} value={category} className="bg-gray-800 text-white">
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Generation Select */}
          <div className="space-y-2">
            <label className="text-accent font-medium text-sm">Đời thứ *</label>
            <select
              required
              value={formData?.generation}
              onChange={(e) => handleInputChange('generation', e?.target?.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cosmic-energy focus:border-cosmic-energy focus:bg-white/15 transition-all duration-300"
            >
              <option value="" className="bg-gray-800 text-white">
                Chọn đời thứ
              </option>
              {generations?.map((gen) => (
                <option key={gen} value={gen} className="bg-gray-800 text-white">
                  Đời {gen}
                </option>
              ))}
            </select>
          </div>

          {/* Description Textarea */}
          <div className="space-y-2">
            <label className="text-accent font-medium text-sm">Mô tả *</label>
            <textarea
              required
              rows={3}
              value={formData?.description}
              onChange={(e) => handleInputChange('description', e?.target?.value)}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-cosmic-energy focus:border-cosmic-energy focus:bg-white/15 transition-all duration-300 resize-none"
              placeholder="Mô tả chi tiết về thành tích"
            />
          </div>

          {/* Date Input */}
          <div className="space-y-2">
            <label className="text-accent font-medium text-sm">Ngày phát sinh *</label>
            <input
              type="date"
              required
              value={formData?.date}
              onChange={(e) => handleInputChange('date', e?.target?.value)}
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
              className="flex-1 px-6 py-3 rounded-xl text-white font-medium bg-gradient-to-r from-accent to-cosmic-energy hover:from-accent/90 hover:to-cosmic-energy/90 transition-all duration-300"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Lưu
            </motion.button>
          </div>
        </form>

        {/* Cosmic decoration */}
        <div className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-accent/50 animate-pulse"></div>
        <div
          className="absolute -bottom-2 -left-2 w-3 h-3 rounded-full bg-secondary/50 animate-pulse"
          style={{ animationDelay: '1s' }}
        ></div>
      </motion.div>
    </motion.div>
  );
};

export default AddAchievementForm;
