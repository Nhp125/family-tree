import React from 'react';
import { motion } from 'framer-motion';
import { X, Heart, Trophy, Calendar, User, Share2 } from 'lucide-react';

const AchievementDetailModal = ({ achievement, onClose }) => {
  if (!achievement) return null;

  // Giả lập dữ liệu nếu thiếu (vì mock data hiện tại chưa có ảnh/tuổi)
  const displayImage = achievement.image || "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop"; 
  const displayAvatar = achievement.avatar || "https://i.pravatar.cc/150?u=" + achievement.id;

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-center justify-center px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Lớp nền làm mờ mạnh toàn màn hình (Background Blur) */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-xl transition-all"
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <motion.div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0f111a]/60 border border-white/10 backdrop-blur-md shadow-2xl custom-scrollbar"
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
      >
        {/* Nút đóng */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/20 text-white/70 hover:text-white transition-all z-10"
        >
          <X size={20} />
        </button>

        <div className="p-6 md:p-8 space-y-6">
          
          {/* 1. Header: Avatar & Info */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full p-[2px] bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500">
                  <img 
                    src={displayAvatar} 
                    alt={achievement.name} 
                    className="w-full h-full rounded-full object-cover border-2 border-[#0f111a]"
                  />
                </div>
                {/* Online status dot */}
                <div className="absolute bottom-1 right-1 w-3 h-3 bg-teal-400 rounded-full border-2 border-[#0f111a]"></div>
              </div>
              
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">{achievement.name}</h2>
                <div className="flex items-center gap-3 text-sm text-gray-400">
                  <span>1986 - nay</span>
                  <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                  <span>Đời {achievement.generation}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                  <span className="text-pink-400">39 tuổi</span>
                </div>
              </div>
            </div>

            {/* Category Badge */}
            <div className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse"></span>
              <span className="text-sm font-medium text-purple-300">{achievement.category}</span>
            </div>
          </div>

          {/* 2. Title Bar (Giống hình tham khảo) */}
          <div className="relative py-4 px-6 rounded-xl bg-gradient-to-r from-blue-900/20 via-purple-900/20 to-blue-900/20 border border-white/5 flex items-center justify-center text-center gap-3">
            <Trophy className="text-blue-400 w-6 h-6" />
            <h3 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-blue-200 via-white to-blue-200 bg-clip-text text-transparent">
              {achievement.description.split('.')[0] || "Thành tích xuất sắc"}
            </h3>
            <Trophy className="text-blue-400 w-6 h-6" />
          </div>

          {/* 3. Main Image */}
          <div className="relative aspect-video w-full rounded-2xl overflow-hidden group">
            <img 
              src={displayImage} 
              alt="Achievement Evidence" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f111a] via-transparent to-transparent opacity-60"></div>
          </div>

          {/* 4. Content Body */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Calendar size={16} />
              <span>{new Date(achievement.date).toLocaleDateString('vi-VN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>

            <p className="text-gray-300 leading-relaxed text-base md:text-lg italic font-light border-l-4 border-purple-500/50 pl-4 py-2 bg-white/5 rounded-r-lg">
              "{achievement.description}. Khoảnh khắc này không chỉ là niềm tự hào cá nhân mà còn là động lực để tiếp tục phấn đấu, mang lại vinh quang cho dòng họ. Cảm ơn sự ủng hộ của mọi người."
            </p>
          </div>

          {/* 5. Footer Actions */}
          <div className="pt-4 flex items-center justify-between border-t border-white/10">
             {/* Dots navigation decoration */}
             <div className="flex gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-gray-600"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-gray-600"></div>
             </div>

             <div className="flex gap-4">
                <button className="p-3 rounded-full bg-white/5 hover:bg-white/10 text-white transition-all group">
                  <Share2 size={20} className="group-hover:text-blue-400" />
                </button>
                <button className="p-3 rounded-full bg-white/5 hover:bg-pink-500/20 text-white transition-all group">
                  <Heart size={24} className="group-hover:text-pink-500 group-hover:fill-pink-500 transition-colors" />
                </button>
             </div>
          </div>

        </div>
      </motion.div>
    </motion.div>
  );
};

export default AchievementDetailModal;