
import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Brush,
  FlaskConical,
  Trophy,
  Music,
  Laptop,
  Briefcase,
  Medal,
  Sword,
} from 'lucide-react';

const AchievementCard = ({ achievement, onClick })=> {
  const getCategoryIcon = (category) => {
    const icons = {
      'Võ thuật': <Sword size={20} />,
      'Học tập': <BookOpen size={20} />,
      'Nghệ thuật': <Brush size={20} />,
      'Khoa học': <FlaskConical size={20} />,
      'Thể thao': <Trophy size={20} />,
      'Âm nhạc': <Music size={20} />,
      'Công nghệ': <Laptop size={20} />,
      'Kinh doanh': <Briefcase size={20} />,
    };
    return icons?.[category] || <Medal size={20} />;
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Võ thuật': 'from-red-400/20 to-red-600/20',
      'Học tập': 'from-blue-400/20 to-blue-600/20',
      'Nghệ thuật': 'from-purple-400/20 to-purple-600/20',
      'Khoa học': 'from-green-400/20 to-green-600/20',
      'Thể thao': 'from-yellow-400/20 to-yellow-600/20',
      'Âm nhạc': 'from-pink-400/20 to-pink-600/20',
      'Công nghệ': 'from-cyan-400/20 to-cyan-600/20',
      'Kinh doanh': 'from-orange-400/20 to-orange-600/20'
    };
    return colors?.[category] || 'from-secondary/20 to-accent/20';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date?.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <motion.div
      className="floating-content rounded-2xl p-6 backdrop-blur-cosmic group cursor-pointer"
      whileHover={{ 
        scale: 1.02, 
        boxShadow: "0 0 30px rgba(114, 233, 251, 0.3)" 
      }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
    >
      {/* Category Badge */}
      <div className="flex items-center justify-between mb-4">
        <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-gradient-to-r ${getCategoryColor(achievement?.category)}`}>
          <span className="text-lg">{getCategoryIcon(achievement?.category)}</span>
          <span className="text-sm font-medium text-accent">
            {achievement?.category}
          </span>
        </div>
        <div className="text-xs text-muted-foreground">
          Đời {achievement?.generation}
        </div>
      </div>
      {/* Name */}
      <h3 className="text-xl font-semibold text-foreground mb-2 group-hover:text-accent transition-colors duration-300">
        {achievement?.name}
      </h3>
      {/* Description */}
      <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
        {achievement?.description}
      </p>
      {/* Date */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-xs text-muted-foreground">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="opacity-60">
            <path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span>{formatDate(achievement?.date)}</span>
        </div>
        
        {/* Cosmic decoration */}
        <motion.div
          className="w-2 h-2 rounded-full bg-accent opacity-0 group-hover:opacity-100"
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.3, 1, 0.3] 
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity,
            ease: "easeInOut" 
          }}
        />
      </div>
      {/* Hover effect overlay */}
      <motion.div
        className="absolute inset-0 rounded-2xl border border-accent/0 group-hover:border-accent/30 transition-all duration-300 pointer-events-none"
        initial={{ borderColor: 'rgba(114, 233, 251, 0)' }}
        whileHover={{ borderColor: 'rgba(114, 233, 251, 0.3)' }}
      />
    </motion.div>
  );
};

export default AchievementCard;