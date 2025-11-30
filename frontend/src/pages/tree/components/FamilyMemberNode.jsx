import React from 'react';
import { Handle, Position } from 'reactflow';
import { motion } from 'framer-motion';

const FamilyMemberNode = ({ data }) => {
  // Gender color functions
  const getGenderBorderColor = (gender, isDeceased = false) => {
    const colors = {
      female: 'border-pink-300', // matching MemberCard pink accent
      male: 'border-blue-400', // matching MemberCard blue accent
      other: 'border-purple-400', // matching MemberCard purple accent
    };

    const baseColor = colors?.[gender] || 'border-purple-400';
    return isDeceased ? `${baseColor}/30` : `${baseColor}`;
  };

  const getGenerationAccentColor = (gender) => {
    const accents = {
      female: 'text-pink-300',
      male: 'text-blue-400',
      other: 'text-purple-400',
    };
    return accents?.[gender] || 'text-purple-400';
  };

  const isDeceased = data?.deathYear;
  const currentYear = new Date().getFullYear();
  const age = data?.birthYear ? currentYear - data.birthYear : null;

  return (
    <motion.div
      className="relative group flex flex-col items-center"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: data?.generation * 0.1 }}
      whileHover={{ scale: 1.02 }}
    >
      {/* Top Handle */}
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 bg-accent border-2 border-accent opacity-0"
      />

      {/* Avatar */}
      <div className={`relative mb-3 ${isDeceased ? 'opacity-60' : ''}`}>
        <div
          className={`
            w-24 h-24 rounded-full p-1 
            ${getGenderBorderColor(data?.gender, isDeceased)}
            border-4 transition-all duration-300
            group-hover:scale-105
          `}
        >
          <img
            src={data?.avatar || '/api/placeholder/96/96'}
            alt={data?.name}
            className="w-full h-full rounded-full object-cover"
          />
        </div>

        {/* Deceased indicator */}
        {isDeceased && (
          <div className="absolute -top-1 -right-1 w-6 h-6 bg-muted rounded-full border-2 border-background flex items-center justify-center">
            <span className="text-xs">†</span>
          </div>
        )}
      </div>

      {/* Generation Label */}
      <div className="mb-3">
        <span
          className={`px-2 py-1 bg-accent/20 backdrop-blur-sm rounded-full text-xs font-medium border border-accent/30 ${getGenerationAccentColor(data?.gender)}`}
        >
          Đời {data?.generation}
        </span>
      </div>

      {/* Member Info */}
      <div className="text-center">
        <h3 className="text-base font-semibold text-foreground mb-1">{data?.name}</h3>

        <div className="text-sm text-muted-foreground">
          {data?.birthYear && (
            <p>{isDeceased ? `${data.birthYear} - ${data.deathYear}` : `${age} tuổi`}</p>
          )}
        </div>
      </div>

      {/* Bottom Handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 bg-accent border-2 border-accent opacity-0"
      />
    </motion.div>
  );
};

export default FamilyMemberNode;
