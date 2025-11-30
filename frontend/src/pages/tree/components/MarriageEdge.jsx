import React from 'react';
import { getStraightPath } from 'reactflow';

const MarriageEdge = ({ sourceX, sourceY, targetX, targetY }) => {
  // Calculate the path for a horizontal line between the edges of the avatars
  // Avatar container is positioned, we need to account for the avatar position within the node
  const adjustedSourceX = sourceX + 45; // Right edge of source avatar (96px/2)
  const adjustedTargetX = targetX - 48; // Left edge of target avatar (96px/2)

  // Avatar is positioned with some margin/padding, adjust Y to center of avatar
  // The avatar div has mb-3, generation label above it, so we need to account for that
  const adjustedY = sourceY - 120; // Adjust to center of avatar area

  const [edgePath] = getStraightPath({
    sourceX: adjustedSourceX,
    sourceY: adjustedY,
    targetX: adjustedTargetX,
    targetY: adjustedY,
  });

  return (
    <g className="react-flow__edge-marriage">
      <path d={edgePath} stroke="#ffffff" strokeWidth={3} fill="none" />
    </g>
  );
};

export default MarriageEdge;
