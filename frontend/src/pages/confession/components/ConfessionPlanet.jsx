import React from 'react';
import { motion } from 'framer-motion';

const ConfessionPlanet = ({ confession }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date?.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  // Generate unique gradient for each confession
  const gradients = [
    'from-purple-400/20 via-blue-500/20 to-purple-600/20',
    'from-blue-400/20 via-cyan-500/20 to-blue-600/20',
    'from-cyan-400/20 via-teal-500/20 to-cyan-600/20',
    'from-indigo-400/20 via-purple-500/20 to-indigo-600/20',
    'from-pink-400/20 via-purple-500/20 to-pink-600/20',
  ];

  const gradientIndex = confession?.id % gradients?.length;
  const gradient = gradients?.[gradientIndex];

  return (
    <motion.div
      className="relative group w-full max-w-md mx-auto"
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.3 }}
    >
      <div
        className={`
        relative rounded-2xl overflow-hidden
        bg-gradient-to-br ${gradient}
        backdrop-blur-sm border border-accent/30
        p-6 shadow-lg
        transition-all duration-500
        group-hover:border-accent/60 group-hover:shadow-xl group-hover:shadow-accent/20
        min-h-[200px] flex flex-col
      `}
      >
        {/* Glowing Effect on Hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

        {/* Header */}
        <div className="relative z-10 flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent/30 to-secondary/30 flex items-center justify-center">
              <span className="text-accent font-medium text-sm">
                {(confession?.name || 'Ẩn danh').charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h3 className="text-base font-medium text-cosmic-glow">
                {confession?.name || 'Ẩn danh'}
              </h3>
              <time className="text-xs text-muted-foreground/80">
                {formatDate(confession?.date)}
              </time>
            </div>
          </div>

          {!confession?.isAnonymous && (
            <span className="px-2 py-1 text-xs bg-accent/20 text-accent rounded-full border border-accent/30 shrink-0">
              Công khai
            </span>
          )}
        </div>

        {/* Content */}
        <div className="relative z-10 flex-1 mb-4">
          <p className="text-foreground/90 leading-relaxed text-sm line-clamp-4">
            {confession?.content}
          </p>
        </div>

        {/* Footer with interaction hints */}
        <div className="relative z-10 flex items-center justify-between text-xs text-muted-foreground/60">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            Nhấn để xem chi tiết
          </span>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-accent/50"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-secondary/50"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-accent/30"></div>
          </div>
        </div>

        {/* Subtle border glow */}
        <div className="absolute inset-px rounded-2xl bg-gradient-to-r from-transparent via-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      </div>

      {/* Outer Glow */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-accent/5 to-secondary/5 blur-xl scale-105 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></div>
    </motion.div>
  );
};

export default ConfessionPlanet;
