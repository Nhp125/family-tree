import { useState, useRef, useEffect } from 'react';
import { User, Award, Settings, X, Camera, Lock, LogOut, Save, Mail, Upload, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext'; 
import { changePasswordAPI, uploadAvatarAPI } from '../../services/authService';
import { updateProfileAPI } from "../../services/authService";

const DEFAULT_AVATAR = "https://static.vecteezy.com/system/resources/thumbnails/009/292/244/small/default-avatar-icon-of-social-media-user-vector.jpg";

// Family quotes
const FAMILY_QUOTES = [
  {
    text: "Gia đình là nơi cuộc sống bắt đầu và tình yêu không bao giờ kết thúc.",
    author: "Ngạn ngữ"
  },
  {
    text: "Gia đình không chỉ là một điều quan trọng, đó là tất cả mọi thứ.",
    author: "Michael J. Fox"
  },
  {
    text: "Hạnh phúc của cuộc đời là có một gia đình ấm áp.",
    author: "Ngạn ngữ Việt Nam"
  },
  {
    text: "Trong gia đình, chúng ta tìm thấy sự an ủi, hỗ trợ và nguồn cảm hứng.",
    author: "Anonim"
  },
  {
    text: "Gia đình là nơi duy nhất trên thế giới mà bắt đầu của tình yêu và sự tha thứ không bao giờ kết thúc.",
    author: "Anonim"
  },
  {
    text: "Rễ của mọi điều tốt đẹp nằm ở đất của một gia đình hạnh phúc.",
    author: "Russell M. Nelson"
  },
  {
    text: "Gia đình có nghĩa là không ai bị bỏ lại phía sau hay bị lãng quên.",
    author: "David Ogden Stiers"
  }
];

export default function UserProfile() {
  
  const { currentUser, updateProfile, updateProfileImage, logout } = useAuth();
  const [localUser, setLocalUser] = useState(null);

  useEffect(() => {
    if (!currentUser) {
      const storedUser = localStorage.getItem('user') || localStorage.getItem('member') || localStorage.getItem('auth');
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          console.log("Đã cứu dữ liệu từ LocalStorage:", parsed);
          setLocalUser(parsed.user || parsed); 
        } catch (e) {
          console.error("Lỗi đọc localStorage:", e);
        }
      }
    } else {
      // Sync localUser with currentUser when currentUser changes
      setLocalUser(null);
    }
  }, [currentUser]); 

  const rawUser = currentUser || localUser || {};
  
  const userData = rawUser.data || rawUser;

  useEffect(() => {
    console.log("UserProfile đang hiển thị data của:", userData);
  }, [userData]);


  const [tab, setTab] = useState('overview');
  const fileInputRef = useRef(null);
  const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [editField, setEditField] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [toast, setToast] = useState(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState([]);

  // Accent color by gender (MALE/FEMALE/OTHER)
  const genderKey = (userData?.gender || "OTHER").toString().toUpperCase();
  const accentColor = genderKey === 'MALE' ? '#60a5fa' : genderKey === 'FEMALE' ? '#f472b6' : '#a78bfa';
  const hexToRgba = (hex, alpha = 1) => {
    const h = hex.replace('#','');
    const bigint = parseInt(h, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };


  const safeUser = {
    // Name: Name -> (extract from email) -> Username -> 'Người dùng'
    name: userData?.name || (userData?.email?.split('@')[0]) || userData?.username || 'Người dùng',
    
    // Email: Email -> Username -> 'Chưa cập nhật'
    email: userData?.email || userData?.username || 'Chưa cập nhật',
    
    avatar: userData?.avatar || DEFAULT_AVATAR, 
    role: userData?.role || 'Thành viên',
    joinDate: userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString('vi-VN') : 'Mới tham gia',
    provider: userData?.provider || 'email', 
    bio: userData?.bio || 'Chưa cập nhật',
    personalInfo: {
      birthDate: userData?.birthDate
        ? new Date(userData.birthDate).toLocaleDateString("vi-VN")
        : "Chưa cập nhật",

      gender: userData?.gender || "Chưa cập nhật",

      phone: userData?.phone || "Chưa cập nhật",
    }
  };
  
  const isGoogleAccount = safeUser.provider === 'google'; 
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [randomQuote, setRandomQuote] = useState(null);

  // Select random quote on mount
  useEffect(() => {
    const quote = FAMILY_QUOTES[Math.floor(Math.random() * FAMILY_QUOTES.length)];
    setRandomQuote(quote);
  }, []);

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      showToast('Chỉ chấp nhận file ảnh (JPG, PNG, WEBP)', 'error');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast('File quá lớn! Tối đa 5MB', 'error');
      return;
    }

    // Show preview immediately
    setAvatarPreview(URL.createObjectURL(file));
    setIsLoading(true);

    try {
      // Upload file to backend
      const response = await uploadAvatarAPI(file);
      const updatedUser = response.data.data.user;
      
      // Update context and localStorage
      await updateProfileImage(updatedUser.avatar);
      
      showToast('Đổi avatar thành công!', 'success');
    } catch (err) {
      console.error(err);
      showToast('Upload avatar thất bại: ' + (err.response?.data?.error || err.message), 'error');
      setAvatarPreview(null); // Reset preview on error
    } finally {
      setIsLoading(false);
    }
  };

  const validatePassword = (password) => {
    const errors = [];
    if (password.length < 8) {
      errors.push('Ít nhất 8 ký tự');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('Ít nhất một chữ cái viết hoa');
    }
    if (!/[a-z]/.test(password)) {
      errors.push('Ít nhất một chữ cái viết thường');
    }
    if (!/[!@#$%^&*(),.?\":{}|<>]/.test(password)) {
      errors.push('Ít nhất một ký tự đặc biệt (!@#$%^&*...)');
    }
    return errors;
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    // Validate new password
    const errors = validatePassword(passwordForm.new);
    if (errors.length > 0) {
      setPasswordErrors(errors);
      return showToast('Mật khẩu mới không đáp ứng yêu cầu!', 'error');
    }
    
    if (passwordForm.new !== passwordForm.confirm) {
        setPasswordErrors([]);
        return showToast('Mật khẩu nhập lại không khớp!', 'error');
    }
    
    setPasswordErrors([]);
    setIsLoading(true);
    try {
      await changePasswordAPI({
        oldPassword: passwordForm.current,
        newPassword: passwordForm.new
      });
      showToast('Đổi mật khẩu thành công!', 'success');
      setPasswordForm({ current: '', new: '', confirm: '' });
    } catch (error) {
      console.error("Change password error:", error);
      const errorMessage = error.response?.data?.error || "Lỗi đổi mật khẩu. Vui lòng kiểm tra lại mật khẩu cũ.";
      showToast(errorMessage, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      // Clear all localStorage data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('member');
      localStorage.removeItem('auth');
      localStorage.removeItem('currentFamilyId');
      
      // Call logout from context
      await logout();
      
      // Force redirect to login
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout error:', error);
      // Force clear and redirect even on error
      localStorage.clear();
      window.location.href = '/login';
    }
  };

  const handleSaveProfile = async () => {
    try {
      const updatedUser = await updateProfile({
        [editField]: editValue || null,
      });

      // Force re-sync from context
      if (updatedUser) {
        setLocalUser(null); // Clear local cache to use fresh currentUser
      }

      setEditField(null);
      showToast('Cập nhật thành công!', 'success');
    } catch (err) {
      console.error("Update profile failed", err);
      showToast('Cập nhật thất bại', 'error');
    }
  };



  return (
    <div className="min-h-screen bg-[#07060D] text-white p-6 flex justify-center">
      <div className="w-full max-w-5xl rounded-3xl bg-white/2 border border-white/10 p-8 backdrop-blur-xl relative">
        
        {/* Background Effects */}
        <div className="absolute top-10 right-20 w-40 h-40 bg-purple-500/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-10 left-10 w-52 h-52 bg-blue-500/20 blur-[150px] rounded-full" />

        <button onClick={() => window.history.back()} className="fixed top-6 right-6 z-50 p-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition">
          <X size={20} />
        </button>

        {/* --- HEADER --- */}
        <div className="flex flex-col md:flex-row gap-6 items-center relative z-10">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current.click()}>
            <img 
                src={avatarPreview || safeUser.avatar} 
                alt="User Avatar" 
              className="w-28 h-28 rounded-full object-cover border-2 group-hover:opacity-80 transition" 
              style={{ borderColor: accentColor }}
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition duration-300">
              <Camera size={24} className="text-white" />
            </div>
            <input type="file" ref={fileInputRef} onChange={handleAvatarChange} className="hidden" accept="image/*" />
          </div>

          <div className="text-center md:text-left">
            <h1 className="text-3xl font-semibold">{safeUser.name}</h1>
            <p className="text-white/60 flex items-center justify-center md:justify-start gap-2 mt-2 text-sm">
              <Mail size={14} /> {safeUser.email}
            </p>
          </div>
        </div>

        {/* --- TABS --- */}
        <div className="flex items-center gap-8 mt-10 border-b border-white/10 pb-4 text-sm overflow-x-auto">
          <TabButton accentColor={accentColor} active={tab === 'overview'} onClick={() => setTab('overview')} icon={User} label="Hồ sơ" />
          <TabButton accentColor={accentColor} active={tab === 'settings'} onClick={() => setTab('settings')} icon={Settings} label="Cài đặt tài khoản" />
        </div>

        {/* --- CONTENT --- */}
        {tab === 'overview' && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
            <div
              onClick={() => {
                setEditField("bio");
                setEditValue(
                  safeUser.bio === "Chưa cập nhật" ? "" : safeUser.bio
                );
              }}
              className="md:col-span-3 p-5 rounded-xl bg-white/2 border border-white/10 cursor-pointer hover:bg-white/5 transition"
            >
              <div className="flex justify-between items-center mb-2">
                <h2 className="font-medium" style={{ color: accentColor }}>Giới thiệu</h2>
                <span className="text-white/40">{">"}</span>
              </div>

              <p className="text-white/80 leading-relaxed text-sm whitespace-pre-line">
                {safeUser.bio}
              </p>
            </div>
            <div className="md:col-span-2 p-6 rounded-xl bg-white/2 border border-white/10">
              <h3 className="font-medium mb-4" style={{ color: accentColor }}>Thông tin cá nhân</h3>
              <div className="space-y-3 text-sm">
                <EditableRow
                  label="Họ và tên"
                  value={safeUser.name}
                  onClick={() => {
                    setEditField("name");
                    setEditValue(safeUser.name);
                  }}
                />

                <EditableRow
                  label="Ngày sinh"
                  value={safeUser.personalInfo.birthDate}
                  onClick={() => {
                    setEditField("birthDate");
                    setEditValue("");
                  }}
                />

                <EditableRow
                  label="Giới tính"
                  value={safeUser.personalInfo.gender}
                  onClick={() => {
                    setEditField("gender");
                    setEditValue("");
                  }}
                />

                <EditableRow
                  label="Số điện thoại"
                  value={safeUser.personalInfo.phone}
                  onClick={() => {
                    setEditField("phone");
                    setEditValue(
                      safeUser.personalInfo.phone === "Chưa cập nhật"
                        ? ""
                        : safeUser.personalInfo.phone
                    );
                  }}
                />
              </div>
            </div>

            {/* Family Quote Card */}
            {randomQuote && (
              <div className="md:col-span-1 p-6 rounded-xl bg-gradient-to-br from-purple-500/10 to-blue-500/10 backdrop-blur-md" style={{ border: `1px solid ${hexToRgba(accentColor, 0.2)}` }}>
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                  <div className="text-4xl">💝</div>
                  <div className="space-y-3">
                    <p className="text-white/90 italic text-base leading-relaxed">
                      "{randomQuote.text}"
                    </p>
                    <p className="text-sm font-medium" style={{ color: hexToRgba(accentColor, 0.8) }}>
                      — {randomQuote.author}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'settings' && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
            {/* Password change */}
            <div className="p-6 rounded-2xl border border-white/10 bg-white/2 backdrop-blur-md">
              <div className="flex items-center gap-2 mb-6" style={{ color: accentColor }}>
                <Lock size={20} />
                <h2 className="text-lg font-semibold">Đổi mật khẩu</h2>
              </div>
              
              {isGoogleAccount ? (
                <div className="flex flex-col items-center justify-center py-8 text-center space-y-3 opacity-70">
                   <AlertCircle size={40} className="text-yellow-500" />
                   <p className="text-sm text-white/80">Bạn đang đăng nhập bằng Google.<br/>Vui lòng quản lý mật khẩu tại cài đặt Google.</p>
                </div>
              ) : (
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <FormInput label="Mật khẩu hiện tại" type="password" value={passwordForm.current} onChange={(e) => setPasswordForm({...passwordForm, current: e.target.value})} />
                  <FormInput label="Mật khẩu mới" type="password" value={passwordForm.new} onChange={(e) => setPasswordForm({...passwordForm, new: e.target.value})} />
                                    {passwordErrors.length > 0 && (
                                      <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                                        <p className="text-red-400 text-xs font-medium mb-2">Mật khẩu cần có:</p>
                                        <ul className="space-y-1 text-xs text-red-300">
                                          {passwordErrors.map((error, idx) => (
                                            <li key={idx}>• {error}</li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                  <FormInput label="Nhập lại mật khẩu" type="password" value={passwordForm.confirm} onChange={(e) => setPasswordForm({...passwordForm, confirm: e.target.value})} />
                  <div className="pt-2 flex justify-end">
                    <button type="submit" disabled={isLoading} className="flex items-center gap-2 text-black font-medium px-4 py-2 rounded-lg text-sm transition hover:opacity-90" style={{ backgroundColor: accentColor }}>
                      {isLoading ? '...' : <><Save size={16} /> Lưu thay đổi</>}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Account Info */}
            <div className="space-y-6">
              <div className="p-6 rounded-2xl border border-white/10 bg-white/2 backdrop-blur-md">
                <div className="flex items-center gap-2 mb-4" style={{ color: accentColor }}>
                  <User size={20} />
                  <h2 className="text-lg font-semibold">Thông tin tài khoản</h2>
                </div>
                <div className="space-y-4 text-sm">
                  <div className="flex flex-col gap-1">
                    <span className="text-white/50 text-xs uppercase tracking-wider">Email</span>
                    <span className="text-white font-medium">{safeUser.email}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-white/50 text-xs uppercase tracking-wider">Ngày tham gia</span>
                    <span className="text-white font-medium">{safeUser.joinDate}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-white/50 text-xs uppercase tracking-wider">Vai trò</span>
                    <span 
                      className="text-white font-medium px-3 py-1 rounded-full text-xs w-fit border"
                      style={{
                        color: accentColor,
                        backgroundColor: hexToRgba(accentColor, 0.15),
                        borderColor: hexToRgba(accentColor, 0.3),
                      }}
                    >
                      {safeUser.role}
                    </span>
                  </div>
                </div>
              </div>

              {/* Logout Button */}
              <div className="p-6 rounded-2xl border border-red-500/20 bg-red-500/5 backdrop-blur-md">
                <button 
                  onClick={() => setShowLogoutConfirm(true)} 
                  className="w-full flex items-center justify-center gap-2 text-red-400 hover:text-red-300 font-medium transition py-2 rounded-lg hover:bg-red-500/10"
                >
                  <LogOut size={20} /> Đăng xuất
                </button>
              </div>
            </div>
          </div>
        )}
        {editField && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-[#0b0b14] rounded-2xl p-6 w-80">
              <h3 className="mb-4" style={{ color: accentColor }}>Chỉnh sửa</h3>

              {editField === "bio" && (
                <textarea
                  rows={5}
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  placeholder="Giới thiệu về bạn..."
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm resize-none"
                />
              )}
              {editField === "name" && (
                <input
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
              )}

              {editField === "birthDate" && (
                <input
                  type="date"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
              )}

              {editField === "gender" && (
                <select
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
                >
                  <option value="">-- chọn --</option>
                  <option value="MALE" className="text-black">
                    Nam
                  </option>
                  <option value="FEMALE" className="text-black">
                    Nữ
                  </option>
                  <option value="OTHER" className="text-black">
                    Khác
                  </option>
                </select>
              )}

              {editField === "phone" && (
                <input
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
                />
              )}
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setEditField(null)}
                  className="text-white/60"
                >
                  Huỷ
                </button>
                <button
                  onClick={handleSaveProfile}
                  className="text-black px-4 py-1.5 rounded-lg hover:opacity-90"
                  style={{ backgroundColor: accentColor }}
                >
                  Lưu
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Logout Confirmation Modal */}
        {showLogoutConfirm && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-[#0b0b14] rounded-2xl p-6 w-96 border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-full bg-red-500/20">
                  <LogOut size={24} className="text-red-400" />
                </div>
                <h3 className="text-xl font-semibold text-white">Xác nhận đăng xuất</h3>
              </div>
              <p className="text-white/70 mb-6">Bạn chắc chắn muốn đăng xuất khỏi tài khoản?</p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="px-4 py-2 rounded-lg text-white/80 hover:bg-white/10 transition"
                >
                  Hủy
                </button>
                <button
                  onClick={() => {
                    setShowLogoutConfirm(false);
                    handleLogout();
                  }}
                  className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white font-medium transition"
                >
                  Đăng xuất
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {toast && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[60] animate-in fade-in slide-in-from-top-5">
            <div className={`flex items-center gap-3 px-6 py-4 rounded-xl backdrop-blur-xl border shadow-lg ${
              toast.type === 'success' 
                ? 'bg-green-500/20 border-green-500/30 text-green-100' 
                : 'bg-red-500/20 border-red-500/30 text-red-100'
            }`}>
              {toast.type === 'success' ? (
                <CheckCircle2 size={20} className="flex-shrink-0" />
              ) : (
                <XCircle size={20} className="flex-shrink-0" />
              )}
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label, accentColor }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 pb-1 transition-all ${active ? 'font-medium' : 'text-white/60 hover:text-white/90'}`}
      style={active ? { color: accentColor } : {}}
    >
      <Icon size={20} /> {label}
    </button>
  );
}
function InfoRow({ label, value }) { return <div className="flex justify-between border-b border-white/5 pb-2 last:border-0"><span className="text-white/50">{label}</span><span className="text-white font-medium text-right">{value}</span></div>; }
function FormInput({ label, type = "text", value, onChange }) { return <div className="space-y-1.5"><label className="text-white/70 text-xs font-medium uppercase tracking-wider">{label}</label><input type={type} value={value} onChange={onChange} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:bg-white/10 transition" /></div>; }
function EditableRow({ label, value, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex justify-between items-center border-b border-white/5 pb-2 hover:bg-white/5 transition"
    >
      <span className="text-white/50">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-white font-medium text-right">
          {value}
        </span>
        <span className="text-white/40">{">"}</span>
      </div>
    </button>
  );
}