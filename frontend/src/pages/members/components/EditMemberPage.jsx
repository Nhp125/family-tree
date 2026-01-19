import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Loader2, Camera } from 'lucide-react';
import SelectWithOther from './SelectWithOther';
import DateInput from './DateInput';
import AchievementManager from './AchievementManager';
import {
  ADDRESS_OPTIONS,
  OCCUPATION_OPTIONS,
  CAUSE_OF_DEATH_OPTIONS,
  BURIAL_LOCATION_OPTIONS,
  PROVINCE_OPTIONS,
  formatDateForInput,
} from './fieldOptions';
import { getMemberById, updateMember, transformMemberData, createMemberRequest } from '../../../services/memberService';
import { getCurrentFamilyId, getFamilyById } from '../../../services/familyService';
import achievementService from '../../../services/achievementService';
import { useAuth } from '../../../contexts/AuthContext';

const EditMemberPage = () => {
  const { id: memberId } = useParams();
  const navigate = useNavigate();
  const [familyId] = useState(getCurrentFamilyId());
  const { currentUser, updateProfileImage } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [memberAvatar, setMemberAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [linkedUserId, setLinkedUserId] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const avatarInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    birthDate: '',
    gender: '',
    occupation: '',
    hometown: '',
    currentAddress: '',
    email: '',
    maritalStatus: '',
    marriageDate: '',
    bio: '',
    deathDate: '',
    burialLocation: '',
    deathCause: '',
  });

  const genders = [
    { value: 'MALE', label: 'Nam' },
    { value: 'FEMALE', label: 'Nữ' },
    { value: 'OTHER', label: 'Khác' },
  ];

  const maritalStatuses = [
    { value: 'SINGLE', label: 'Độc thân' },
    { value: 'MARRIED', label: 'Đã kết hôn' },
    { value: 'DIVORCED', label: 'Ly hôn' },
  ];

  // Fetch member data on mount
  useEffect(() => {
    const fetchMember = async () => {
      if (!memberId || !familyId) {
        setError('Thiếu thông tin thành viên hoặc gia đình');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await getMemberById(familyId, memberId);
        const transformed = transformMemberData(data);

        setFormData({
          name: transformed.name || '',
          birthDate: formatDateForInput(data.birthDate),
          gender: data.gender || '',
          occupation: transformed.occupation || '',
          hometown: transformed.hometown || '',
          currentAddress: transformed.address || data.currentAddress || '',
          email: data.email || '',
          maritalStatus: data.maritalStatus || 'SINGLE',
          marriageDate: formatDateForInput(data.marriageDate),
          bio: transformed.biography || data.bio || '',
          deathDate: formatDateForInput(data.deathDate),
          burialLocation: data.burialLocation || '',
          deathCause: data.deathCause || '',
        });
        setMemberAvatar(data.avatar || null);
        setLinkedUserId(data.linkedUserId || null);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch member:', err);
        setError('Không thể tải thông tin thành viên');
      } finally {
        setLoading(false);
      }
    };

    const fetchFamilyInfo = async () => {
      try {
        const familyData = await getFamilyById(familyId);
        if (familyData && currentUser) {
          const isUserAdmin = String(familyData.adminId) === String(currentUser.id);
          setIsAdmin(isUserAdmin);
          console.log('Admin check:', { 
            familyAdminId: familyData.adminId, 
            currentUserId: currentUser.id, 
            isAdmin: isUserAdmin 
          });
        }
      } catch (err) {
        console.error('Failed to fetch family info:', err);
      }
    };

    fetchMember();
    fetchFamilyInfo();
  }, [memberId, familyId, currentUser]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Chỉ chấp nhận file ảnh (JPG, PNG, WEBP)');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File quá lớn! Tối đa 5MB');
      return;
    }

    // Show preview immediately
    setAvatarPreview(URL.createObjectURL(file));
    setUploadingAvatar(true);
    setError(null);

    try {
      // Upload file using achievement image upload (reuse existing infrastructure)
      const urls = await achievementService.uploadAchievementImages([file]);
      if (urls && urls.length > 0) {
        const avatarUrl = urls[0];
        // Update member with new avatar
        await updateMember(familyId, memberId, { avatar: avatarUrl });
        setMemberAvatar(avatarUrl);
        setAvatarPreview(null);
        setSuccess(true); // Show success message
        setTimeout(() => setSuccess(false), 3000);

        // If this member is linked to the current user, also update AuthContext for real-time sync
        if (linkedUserId === currentUser?.id) {
          await updateProfileImage(avatarUrl);
        }
      }
    } catch (err) {
      console.error('Failed to upload avatar:', err);
      setError('Upload avatar thất bại: ' + (err.message || 'Lỗi không xác định'));
      setAvatarPreview(null);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.gender) {
      setError('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      // Prepare data for API
      const updateData = {
        name: formData.name,
        gender: formData.gender,
        occupation: formData.occupation || null,
        hometown: formData.hometown || null,
        currentAddress: formData.currentAddress || null,
        email: formData.email || null,
        maritalStatus: formData.maritalStatus,
        bio: formData.bio || null,
      };

      // Add date fields if provided
      if (formData.birthDate) {
        updateData.birthDate = new Date(formData.birthDate).toISOString();
      }
      if (formData.marriageDate) {
        updateData.marriageDate = new Date(formData.marriageDate).toISOString();
      }
      if (formData.deathDate) {
        updateData.deathDate = new Date(formData.deathDate).toISOString();
        updateData.burialLocation = formData.burialLocation || null;
        updateData.deathCause = formData.deathCause || null;
      }


      // Check admin permission
      if (isAdmin) {
        await updateMember(familyId, memberId, updateData);
        setSuccess(true);
        setTimeout(() => {
          navigate(`/members/${memberId}`);
        }, 1500);
      } else {
        // Non-admin: Send Member Request
        await createMemberRequest(familyId, {
          type: 'EDIT_MEMBER',
          targetMemberId: memberId,
          memberData: updateData,
          message: `Yêu cầu chỉnh sửa thông tin thành viên ${formData.name}`,
        });
        setSuccess(true); // Reuse success state but maybe different message
        alert('Yêu cầu chỉnh sửa đã được gửi tới Admin. Vui lòng chờ duyệt.');
         setTimeout(() => {
          navigate(`/members/${memberId}`);
        }, 1500);
      }
    } catch (err) {
      console.error('Failed to update member:', err);
      setError(err.message || 'Không thể cập nhật thông tin');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
          <p className="text-muted-foreground">Đang tải thông tin...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Back button */}
        <motion.button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-muted-foreground hover:text-accent transition-colors mb-6"
          whileHover={{ x: -4 }}
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Quay lại profile</span>
        </motion.button>

        {/* Form Card */}
        <motion.div
          className="floating-content rounded-3xl p-8 backdrop-blur-cosmic"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-accent bg-gradient-to-r from-secondary via-accent to-cosmic-energy bg-clip-text text-transparent">
              Chỉnh sửa thông tin thành viên
            </h1>
            <div className="w-16 h-px bg-gradient-to-r from-transparent via-accent to-transparent mx-auto mt-2"></div>
          </div>

          {/* Avatar Upload Section */}
          <div className="flex justify-center mb-8">
            {linkedUserId === currentUser?.id || isAdmin ? (
              /* Editable Avatar for linked user */
              <div
                className="relative group cursor-pointer"
                onClick={() => avatarInputRef.current?.click()}
              >
                <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-accent/50 group-hover:border-accent transition-colors">
                  {avatarPreview || memberAvatar ? (
                    <img
                      src={avatarPreview || memberAvatar}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-white/10 flex items-center justify-center">
                      <span className="text-3xl text-white/50">
                        {formData.name?.charAt(0)?.toUpperCase() || '?'}
                      </span>
                    </div>
                  )}
                </div>
                {/* Overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  {uploadingAvatar ? (
                    <Loader2 className="w-6 h-6 text-white animate-spin" />
                  ) : (
                    <Camera className="w-6 h-6 text-white" />
                  )}
                </div>
                {/* Hidden file input */}
                <input
                  type="file"
                  ref={avatarInputRef}
                  onChange={handleAvatarChange}
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  className="hidden"
                />
              </div>
            ) : (
              /* Non-editable Avatar Display */
              <div className="relative flex flex-col items-center">
                <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-accent/50">
                  {memberAvatar ? (
                    <img src={memberAvatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-white/10 flex items-center justify-center">
                      <span className="text-3xl text-white/50">
                        {formData.name?.charAt(0)?.toUpperCase() || '?'}
                      </span>
                    </div>
                  )}
                </div>
                {/* Informational text */}
                <p className="text-xs text-gray-400 text-center mt-2">
                  Chỉ chủ sở hữu hoặc quản trị viên mới có thể thay đổi ảnh
                </p>
              </div>
            )}
          </div>

          {/* Error/Success Messages */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300"
              >
                {error}
              </motion.div>
            )}
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-300"
              >
                ✓ Cập nhật thành công! Đang chuyển hướng...
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Họ tên */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">Họ và Tên *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:ring-2 focus:ring-cosmic-energy transition-all"
                placeholder="Nhập họ và tên đầy đủ..."
              />
            </div>

            {/* Ngày sinh */}
            <DateInput
              label="Ngày sinh"
              value={formData.birthDate}
              onChange={(e) => handleInputChange('birthDate', e.target.value)}
              disabled={saving}
            />

            {/* Giới tính */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">Giới tính *</label>
              <select
                required
                value={formData.gender}
                onChange={(e) => handleInputChange('gender', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white"
              >
                <option value="">Chọn giới tính</option>
                {genders.map((g) => (
                  <option key={g.value} value={g.value} className="bg-gray-800 text-white">
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Nghề nghiệp - SelectWithOther */}
            <SelectWithOther
              label="Nghề nghiệp"
              value={formData.occupation}
              onChange={(value) => handleInputChange('occupation', value)}
              options={OCCUPATION_OPTIONS}
              placeholder="Chọn nghề nghiệp"
              otherPlaceholder="Nhập nghề nghiệp khác..."
              disabled={saving}
            />

            {/* Quê quán - SelectWithOther */}
            <SelectWithOther
              label="Quê quán"
              value={formData.hometown}
              onChange={(value) => handleInputChange('hometown', value)}
              options={PROVINCE_OPTIONS}
              placeholder="Chọn quê quán"
              otherPlaceholder="Nhập quê quán khác..."
              disabled={saving}
            />

            {/* Địa chỉ hiện tại - SelectWithOther */}
            <SelectWithOther
              label="Địa chỉ hiện tại"
              value={formData.currentAddress}
              onChange={(value) => handleInputChange('currentAddress', value)}
              options={ADDRESS_OPTIONS}
              placeholder="Chọn địa chỉ"
              otherPlaceholder="Nhập địa chỉ khác..."
              disabled={saving}
            />

            {/* Email */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50"
                placeholder="Nhập email..."
              />
            </div>

            {/* Tình trạng hôn nhân */}
            <div className="space-y-2">
              <label className="text-accent font-medium text-sm">Tình trạng hôn nhân</label>
              <select
                value={formData.maritalStatus}
                onChange={(e) => handleInputChange('maritalStatus', e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white"
              >
                {maritalStatuses.map((s) => (
                  <option key={s.value} value={s.value} className="bg-gray-800 text-white">
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Ngày kết hôn */}
            {formData.maritalStatus === 'MARRIED' && (
              <DateInput
                label="Ngày kết hôn"
                value={formData.marriageDate}
                onChange={(e) => handleInputChange('marriageDate', e.target.value)}
                disabled={saving}
              />
            )}

            {/* Tiểu sử */}
            <div className="space-y-2 md:col-span-2">
              <label className="text-accent font-medium text-sm">Tiểu sử</label>
              <textarea
                value={formData.bio}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 resize-none"
                placeholder="Nhập tiểu sử ngắn gọn..."
              />
            </div>

            {/* Death info section */}
            <div className="md:col-span-2 border-t border-white/10 pt-6 mt-2">
              <h3 className="text-muted-foreground text-sm mb-4">Thông tin qua đời (nếu có)</h3>
            </div>

            {/* Ngày mất */}
            <DateInput
              label="Ngày mất"
              value={formData.deathDate}
              onChange={(e) => handleInputChange('deathDate', e.target.value)}
              disabled={saving}
            />

            {/* Lý do mất - SelectWithOther */}
            {formData.deathDate && (
              <>
                <SelectWithOther
                  label="Nguyên nhân"
                  value={formData.deathCause}
                  onChange={(value) => handleInputChange('deathCause', value)}
                  options={CAUSE_OF_DEATH_OPTIONS}
                  placeholder="Chọn nguyên nhân"
                  otherPlaceholder="Nhập nguyên nhân khác..."
                  disabled={saving}
                />

                <SelectWithOther
                  label="Nơi an táng"
                  value={formData.burialLocation}
                  onChange={(value) => handleInputChange('burialLocation', value)}
                  options={BURIAL_LOCATION_OPTIONS}
                  placeholder="Chọn nơi an táng"
                  otherPlaceholder="Nhập địa điểm khác..."
                  disabled={saving}
                />
              </>
            )}

            {/* Actions */}
            <div className="md:col-span-2 flex gap-4 pt-6">
              <motion.button
                type="button"
                onClick={() => navigate(`/members/${memberId}`)}
                className="flex-1 px-6 py-3 border border-white/20 rounded-xl text-muted-foreground hover:text-foreground hover:border-accent/50 transition-all"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Hủy
              </motion.button>

              <motion.button
                type="submit"
                disabled={saving}
                className="flex-1 px-6 py-3 rounded-xl text-white font-medium bg-gradient-to-r from-accent to-cosmic-energy hover:opacity-90 transition-all disabled:opacity-50"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {saving ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Đang lưu...
                  </span>
                ) : (
                  isAdmin ? 'Cập nhật thông tin' : 'Gửi yêu cầu chỉnh sửa'
                )}
              </motion.button>
            </div>
          </form>

          {/* Achievement Manager Section */}
          {familyId && memberId && (
            <AchievementManager
              familyId={familyId}
              memberId={memberId}
              memberName={formData.name}
            />
          )}
        </motion.div>
      </main>
    </div>
  );
};

export default EditMemberPage;
