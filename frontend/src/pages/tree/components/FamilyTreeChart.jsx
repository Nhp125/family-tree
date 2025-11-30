import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as f3 from 'family-chart';

const FamilyTreeChart = ({ data, onLoaded }) => {
  const treeRef = useRef(null);

  useEffect(() => {
    if (!treeRef.current || !data) return;

    const chart = f3.createChart(treeRef.current, data);

    chart
      .setCardHtml()
      .setStyle('imageCircleRect')
      .setCardImageField('avatar')
      .setCardDisplay([['first name', 'last name'], ['birthday']])
      .setCardInnerHtmlCreator((d) => {
        const currentYear = new Date().getFullYear();
        const age = d.data.birthday ? currentYear - parseInt(d.data.birthday) : null;
        const genderColors = {
          M: 'border-blue-400 text-blue-400',
          F: 'border-pink-300 text-pink-300',
          other: 'border-purple-400 text-purple-400',
        };
        const genderColor = genderColors[d.data.gender] || genderColors.other;

        return `
          <div class="cosmic-family-card relative group">
            <div class="relative mb-3">
              <div class="w-20 h-20 rounded-full p-1 ${genderColor} border-2 transition-all duration-300 group-hover:scale-105 mx-auto">
                <img 
                  src="${d.data.avatar || '/api/placeholder/80/80'}"
                  alt="${d.data['first name']} ${d.data['last name']}"
                  class="w-full h-full rounded-full object-cover"
                />
              </div>
            </div>
            <div class="mb-2 text-center">
              <span class="px-2 py-1 bg-accent/20 backdrop-blur-sm rounded-full text-xs font-medium border border-accent/30 ${genderColor}">
                Đời ${d.data.generation}
              </span>
            </div>
            <div class="text-center">
              <h3 class="text-sm font-semibold text-foreground mb-1">
                ${d.data['first name']} ${d.data['last name']}
              </h3>
              <div class="text-xs text-muted-foreground">
                ${age ? `${age} tuổi` : d.data.birthday}
              </div>
            </div>
          </div>
        `;
      })
      .setCardDim({ w: 140, h: 180 });

    chart
      .setCardYSpacing(250)
      .setCardXSpacing(220)
      .setOrientationVertical()
      .setProgenyDepth(10)
      .setAncestryDepth(10)
      .setTransitionTime(300);

    chart.updateTree({ tree_position: 'fit', transition_time: 300 });

    setTimeout(() => {
      if (treeRef.current) {
        const fixClipping = () => {
          const allElements = treeRef.current.querySelectorAll('svg, div');
          allElements.forEach((el) => {
            el.style.overflow = 'visible';
            el.style.clipPath = 'none';
            el.style.clip = 'none';
            el.removeAttribute('clip-path');
            el.removeAttribute('clip');
          });
        };

        fixClipping();

        const observer = new MutationObserver(fixClipping);
        observer.observe(treeRef.current, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['style', 'clip', 'clip-path'],
        });

        treeRef.current._clippingObserver = observer;
      }
      onLoaded && onLoaded();
    }, 100);

    return () => {
      if (treeRef.current) {
        if (treeRef.current._clippingObserver) {
          treeRef.current._clippingObserver.disconnect();
        }
        treeRef.current.innerHTML = '';
      }
    };
  }, [data, onLoaded]);

  return <div ref={treeRef} className="relative w-full h-full" style={{ overflow: 'visible' }} />;
};

export default FamilyTreeChart;
