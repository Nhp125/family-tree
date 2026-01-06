import { useState, useRef, useEffect } from 'react';
import { User, Award, Settings, ArrowLeft, Camera, Lock, LogOut, Save, Mail, Upload, AlertCircle } from 'lucide-react';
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


  const safeUser = {
    // Name: Name -> Email -> Username -> 'Người dùng'
    name: userData?.name || userData?.email || userData?.username || 'Người dùng',
    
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
      alert('Chỉ chấp nhận file ảnh (JPG, PNG, WEBP)');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File quá lớn! Tối đa 5MB');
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
      
      alert("Đổi avatar thành công!");
    } catch (err) {
      console.error(err);
      alert("Upload avatar thất bại: " + (err.response?.data?.error || err.message));
      setAvatarPreview(null); // Reset preview on error
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.new !== passwordForm.confirm) {
        return alert("Mật khẩu nhập lại không khớp!");
    }
    
    setIsLoading(true);
    try {
      await changePasswordAPI({
        oldPassword: passwordForm.current,
        newPassword: passwordForm.new
      });
      alert("Đổi mật khẩu thành công!");
      setPasswordForm({ current: '', new: '', confirm: '' });
    } catch (error) {
      console.error("Change password error:", error);
      const errorMessage = error.response?.data?.error || "Lỗi đổi mật khẩu. Vui lòng kiểm tra lại mật khẩu cũ.";
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
      if (window.confirm('Bạn chắc chắn muốn đăng xuất?')) {
        logout && logout();
      }
    };

  const handleSaveProfile = async () => {
    try {
      await updateProfile({
        [editField]: editValue || null,
      });

      setEditField(null);
    } catch (err) {
      console.error("Update profile failed", err);
      alert("Cập nhật thất bại");
    }
  };



  return (
    <div className="min-h-screen bg-[#07060D] text-white p-6 flex justify-center">
      <div className="w-full max-w-5xl rounded-3xl bg-white/2 border border-white/10 p-8 backdrop-blur-xl relative">
        
        {/* Background Effects */}
        <div className="absolute top-10 right-20 w-40 h-40 bg-purple-500/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-10 left-10 w-52 h-52 bg-blue-500/20 blur-[150px] rounded-full" />

        <button onClick={() => window.history.back()} className="fixed top-6 right-6 z-50 p-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition">
          <ArrowLeft size={20} />
        </button>

        {/* --- HEADER --- */}
        <div className="flex flex-col md:flex-row gap-6 items-center md:items-start relative z-10">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current.click()}>
            <img 
                src={avatarPreview || safeUser.avatar} 
                alt="User Avatar" 
                className="w-28 h-28 rounded-full object-cover border-2 border-purple-400 group-hover:opacity-80 transition" 
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition duration-300">
              <Camera size={24} className="text-white" />
            </div>
            <input type="file" ref={fileInputRef} onChange={handleAvatarChange} className="hidden" accept="image/*" />
          </div>

          <div className="text-center md:text-left mt-2">
            <h1 className="text-3xl font-semibold">{safeUser.name}</h1>
            <p className="text-white/60 flex items-center justify-center md:justify-start gap-2 mt-1 text-sm">
              <Mail size={14} /> {safeUser.email}
            </p>
            <div className="flex gap-3 mt-3 justify-center md:justify-start">
              <span className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-200 text-xs font-medium">
                {safeUser.role}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/60 text-xs">
                Tham gia: {safeUser.joinDate}
              </span>
            </div>
          </div>
        </div>

        {/* --- TABS --- */}
        <div className="flex items-center gap-8 mt-10 border-b border-white/10 pb-4 text-sm overflow-x-auto">
          <TabButton active={tab === 'overview'} onClick={() => setTab('overview')} icon={User} label="Hồ sơ" />
          <TabButton active={tab === 'achievement'} onClick={() => setTab('achievement')} icon={Award} label="Thành tựu" />
          <TabButton active={tab === 'settings'} onClick={() => setTab('settings')} icon={Settings} label="Cài đặt tài khoản" />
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
                <h2 className="font-medium text-[#F9A9D4]">Giới thiệu</h2>
                <span className="text-white/40">{">"}</span>
              </div>

              <p className="text-white/80 leading-relaxed text-sm whitespace-pre-line">
                {safeUser.bio}
              </p>
            </div>
            <div className="md:col-span-2 p-6 rounded-xl bg-white/2 border border-white/10">
              <h3 className="font-medium mb-4 text-[#F9A9D4]">Thông tin cá nhân</h3>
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
              <div className="md:col-span-1 p-6 rounded-xl bg-gradient-to-br from-purple-500/10 to-blue-500/10 border border-purple-500/20 backdrop-blur-md">
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                  <div className="text-4xl">💝</div>
                  <div className="space-y-3">
                    <p className="text-white/90 italic text-base leading-relaxed">
                      "{randomQuote.text}"
                    </p>
                    <p className="text-purple-300 text-sm font-medium">
                      — {randomQuote.author}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'settings' && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in">
            {/* Password change */}
            <div className="p-6 rounded-2xl border border-white/10 bg-white/2 backdrop-blur-md h-fit">
              <div className="flex items-center gap-2 mb-6 text-[#F9A9D4]">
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
                  <FormInput label="Nhập lại mật khẩu" type="password" value={passwordForm.confirm} onChange={(e) => setPasswordForm({...passwordForm, confirm: e.target.value})} />
                  <div className="pt-2 flex justify-end">
                    <button type="submit" disabled={isLoading} className="flex items-center gap-2 bg-[#F9A9D4] hover:bg-[#f472b6] text-black font-medium px-4 py-2 rounded-lg text-sm transition">
                      {isLoading ? '...' : <><Save size={16} /> Lưu thay đổi</>}
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="space-y-6">
               <div className="p-6 rounded-2xl border border-white/10 bg-white/2 backdrop-blur-md">
                  <div className="flex items-center gap-2 mb-4 text-[#F9A9D4]">
                    <Camera size={20} />
                    <h2 className="text-lg font-semibold">Ảnh đại diện</h2>
                  </div>
                  <button onClick={() => fileInputRef.current.click()} className="w-full py-2 rounded-lg border border-white/20 hover:bg-white/10 text-white text-sm transition flex justify-center items-center gap-2">
                    <Upload size={16} /> Chọn ảnh mới từ máy
                  </button>
               </div>

               <div className="p-6 rounded-2xl border border-red-500/20 bg-red-500/5 backdrop-blur-md">
                  <h2 className="text-lg font-semibold text-red-400 mb-2">Vùng nguy hiểm</h2>
                  <button onClick={handleLogout} className="flex items-center gap-2 text-red-400 hover:text-red-300 text-sm font-medium transition mt-2">
                    <LogOut size={16} /> Đăng xuất
                  </button>
               </div>
            </div>
          </div>
        )}
        {editField && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-[#0b0b14] rounded-2xl p-6 w-80">
              <h3 className="text-[#F9A9D4] mb-4">Chỉnh sửa</h3>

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
                  className="bg-[#F9A9D4] text-black px-4 py-1.5 rounded-lg"
                >
                  Lưu
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }) { return <button onClick={onClick} className={`flex items-center gap-2 pb-1 transition-all ${active ? 'text-[#F9A9D4] font-medium' : 'text-white/60 hover:text-white/90'}`}><Icon size={20} /> {label}</button>; }
function InfoRow({ label, value }) { return <div className="flex justify-between border-b border-white/5 pb-2 last:border-0"><span className="text-white/50">{label}</span><span className="text-white font-medium text-right">{value}</span></div>; }
function FormInput({ label, type = "text", value, onChange }) { return <div className="space-y-1.5"><label className="text-white/70 text-xs font-medium uppercase tracking-wider">{label}</label><input type={type} value={value} onChange={onChange} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#F9A9D4]/50 focus:bg-white/10 transition" /></div>; }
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