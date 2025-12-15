import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const AddMemberForm = ({ onSubmit, onCancel, initialData }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    birthDate: '',
    gender: '',
    career: '',
    hometown: '',
    address: '',
    email: '',
    status: '',
    oldMemberName: '',
    relation: '',
    childOrder: '',
    deathDate: '',
    deathReason: '',
    burialPlace: '',
  });

useEffect(() => {
    if (initialData) {
      setFormData((prev) => ({
        ...prev,
        ...initialData,
        //oldMemberName: initialData.oldMemberName || prev.oldMemberName,
        //relation: initialData.relation || prev.relation,
      }));
    }
  }, [initialData]);

  const genders = ['Nam', 'Nữ', 'Khác'];
  const statuses = ['Độc thân', 'Đã kết hôn'];
  const relations = ['Chồng', 'Vợ', 'Con'];
  const mergedProvinces = [
    'Tuyên Quang',
    'Cao Bằng',
    'Lai Châu',
    'Lào Cai',
    'Thái Nguyên',
    'Điện Biên',
    'Lạng Sơn',
    'Sơn La',
    'Phú Thọ',
    'Bắc Ninh',
    'Quảng Ninh',
    'TP. Hà Nội',
    'TP. Hải Phòng',
    'Hưng Yên',
    'Ninh Bình',
    'Thanh Hóa',
    'Nghệ An',
    'Hà Tĩnh',
    'Quảng Trị',
    'TP. Huế',
    'TP. Đà Nẵng',
    'Quảng Ngãi',
    'Gia Lai',
    'Đắk Lắk',
    'Khánh Hòa',
    'Lâm Đồng',
    'Đồng Nai',
    'Tây Ninh',
    'TP. Hồ Chí Minh',
    'Đồng Tháp',
    'An Giang',
    'Vĩnh Long',
    'TP. Cần Thơ',
    'Cà Mau',
  ];

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.birthDate || !formData.gender) return;
    onSubmit(formData);
    onCancel();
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
        className="floating-content rounded-3xl p-8 w-full max-w-3xl backdrop-blur-cosmic"
        initial={{ opacity: 0, scale: 0.8, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.8, y: 50 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Scroll Wrapper */}
        <div className="max-h-[80vh] overflow-y-auto pr-2">
          {/* Header */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-accent bg-gradient-to-r from-secondary via-accent to-cosmic-energy bg-clip-text text-transparent">
              Thêm thành viên mới
            </h2>
            <div className="w-16 h-px bg-gradient-to-r from-transparent via-accent to-transparent mx-auto mt-2"></div>
          </div>

          {/* Form Grid 2 Columns */}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Họ tên */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">Họ và Tên *</label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:ring-2 focus:ring-cosmic-energy transition-all"
                placeholder="Nhập họ và tên đầy đủ..."
              />
            </div>

            {/* Ngày sinh */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">Ngày sinh *</label>
              <input
                type="date"
                required
                value={formData.birthDate}
                onChange={(e) => handleInputChange('birthDate', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:ring-2 focus:ring-cosmic-energy transition-all"
              />
            </div>

            {/* Giới tính */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">Giới tính *</label>
              <select
                required
                value={formData.gender}
                onChange={(e) => handleInputChange('gender', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white"
              >
                {formData.gender === '' && <option value="">Chọn giới tính</option>}
                {genders.map((g) => (
                  <option key={g} value={g} className="bg-gray-800 text-white">
                    {g}
                  </option>
                ))}
              </select>
            </div>

            {/* Nghề nghiệp */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">Nghề nghiệp *</label>
              <input
                type="text"
                value={formData.career}
                onChange={(e) => handleInputChange('career', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50"
                placeholder="Nhập nghề nghiệp hiện tại..."
              />
            </div>

            {/* Quê quán */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">Quê quán *</label>

              <select
                value={mergedProvinces.includes(formData.hometown) ? formData.hometown : 'other'}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === 'other') {
                    handleInputChange('hometown', '');
                  } else {
                    handleInputChange('hometown', value);
                  }
                }}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white"
              >
                <option value="">Chọn quê quán</option>

                {mergedProvinces.map((p) => (
                  <option key={p} value={p} className="bg-gray-800 text-white">
                    {p}
                  </option>
                ))}

                <option value="other" className="bg-gray-800 text-white">
                  Khác
                </option>
              </select>

              {!mergedProvinces.includes(formData.hometown) && formData.hometown !== '' && (
                <input
                  type="text"
                  value={formData.hometown}
                  onChange={(e) => handleInputChange('hometown', e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50"
                  placeholder="Nhập quê quán..."
                />
              )}

              {formData.hometown === '' && (
                <input
                  type="text"
                  value={formData.hometown}
                  onChange={(e) => handleInputChange('hometown', e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50"
                  placeholder="Nhập quê quán..."
                />
              )}
            </div>

            {/* Địa chỉ */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">Địa chỉ *</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50"
                placeholder="Nhập địa chỉ thường trú..."
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50"
                placeholder="Nhập email người dùng..."
              />
            </div>

            {/* Tình trạng */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">Tình trạng *</label>

              <select
                value={formData.status}
                onChange={(e) => handleInputChange('status', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white"
              >
                {formData.status === '' && <option value="">Độc thân / Đã kết hôn</option>}
                {statuses.map((s) => (
                  <option key={s} value={s} className="bg-gray-800 text-white">
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Tên thành viên củ */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">Tên thành viên củ *</label>
              <input
                type="text"
                value={formData.oldMemberName}
                onChange={(e) => handleInputChange('oldMemberName', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50"
                placeholder="Họ tên thành viên củ..."
              />
            </div>

            {/* Quan hệ */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">
                Quan hệ với thành viên cưới *
              </label>

              <select
                value={formData.relation}
                onChange={(e) => handleInputChange('relation', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white"
              >
                {formData.relation === '' && <option value="">Chọn quan hệ</option>}
                {relations.map((r) => (
                  <option key={r} value={r} className="bg-gray-800 text-white">
                    {r}
                  </option>
                ))}
              </select>

              {/* Ô "Con thứ" nằm NGAY TRONG block này */}
              {formData.relation === 'Con' && (
                <div className="space-y-1">
                  <label className="text-accent font-medium text-sm">Con thứ *</label>

                  <input
                    type="number"
                    min="1"
                    placeholder="Ví dụ: 1, 2, 3..."
                    value={formData.childOrder || ''}
                    onChange={(e) => handleInputChange('childOrder', e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white"
                    required
                  />
                </div>
              )}
            </div>

            {/* Ngày mất */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">
                Ngày mất <span className="opacity-50 font-normal">(Nếu đã mất)</span>
              </label>
              <input
                type="date"
                value={formData.deathDate}
                onChange={(e) => handleInputChange('deathDate', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white"
              />
            </div>

            {/* Lý do mất */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">
                Lý do mất <span className="opacity-50 font-normal">(Nếu đã mất)</span>
              </label>
              <input
                type="text"
                value={formData.deathReason}
                onChange={(e) => handleInputChange('deathReason', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50"
                placeholder="Nhập lý do..."
              />
            </div>

            {/* Địa điểm mai táng */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">
                Địa điểm mai táng <span className="opacity-50 font-normal">(Nếu đã mất)</span>
              </label>
              <input
                type="text"
                value={formData.burialPlace}
                onChange={(e) => handleInputChange('burialPlace', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50"
                placeholder="Nhập địa điểm..."
              />
            </div>

            {/* Actions */}
            <div className="md:col-span-2 flex space-x-4 pt-4">
              <motion.button
                type="button"
                onClick={onCancel}
                className="flex-1 px-6 py-3 border mystical-border rounded-xl text-muted-foreground hover:text-foreground hover:border-accent/50 transition-all"
              >
                Hủy
              </motion.button>

              <motion.button
                type="submit"
                className="flex-1 px-6 py-3 rounded-xl text-white font-medium bg-gradient-to-r from-accent to-cosmic-energy hover:opacity-90 transition-all"
              >
                Lưu thành viên
              </motion.button>
            </div>
          </form>
        </div>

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

export default AddMemberForm;
