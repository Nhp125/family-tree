import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as f3 from 'family-chart';

const FamilyTreeChart = ({ data, onLoaded }) => {
  const treeRef = useRef(null);

  useEffect(() => {
    if (!treeRef.current || !data) {
      return;
    }

    const chart = f3.createChart(treeRef.current, data);

    // Configure card HTML with custom styling
    chart
      .setCardHtml()
      .setCardDisplay([['first name', 'last name'], ['birthday']])
      .setCardDim({ w: 160, h: 200 })
      .setCardInnerHtmlCreator((d) => {
        const getGenderColor = (gender) => {
          const colors = {
            F: 'from-pink-400/25 via-rose-400/20 to-pink-500/30', // female
            M: 'from-blue-400/25 via-cyan-500/20 to-blue-500/30', // male
            other: 'from-purple-400/20 via-indigo-500/15 to-purple-600/25',
          };
          return colors?.[gender] || colors.other;
        };

        const getGenderAccent = (gender) => {
          const accents = {
            F: 'text-pink-300',
            M: 'text-blue-400',
            other: 'text-purple-400',
          };
          return accents?.[gender] || accents.other;
        };

        const currentYear = new Date().getFullYear();
        const age = d.data.data.birthday ? currentYear - parseInt(d.data.data.birthday) : null;

        // Convert to inline CSS instead of Tailwind classes
        const getBorderColor = (gender) => {
          const colors = {
            F: '#f9a8d4', // pink-300
            M: '#60a5fa', // blue-400
            other: '#a78bfa', // purple-400
          };
          return colors?.[gender] || colors.other;
        };

        const getTextColor = (gender) => {
          const colors = {
            F: '#f9a8d4', // pink-300
            M: '#60a5fa', // blue-400
            other: '#a78bfa', // purple-400
          };
          return colors?.[gender] || colors.other;
        };

        const getBackgroundGradient = (gender) => {
          const gradients = {
            F: 'linear-gradient(to bottom right, rgba(244, 114, 182, 0.25), rgba(251, 113, 133, 0.2), rgba(236, 72, 153, 0.3))', // pink
            M: 'linear-gradient(to bottom right, rgba(96, 165, 250, 0.25), rgba(34, 211, 238, 0.2), rgba(59, 130, 246, 0.3))', // blue
            other:
              'linear-gradient(to bottom right, rgba(168, 85, 247, 0.2), rgba(99, 102, 241, 0.15), rgba(147, 51, 234, 0.25))', // purple
          };
          return gradients?.[gender] || gradients.other;
        };

        return `
          <div class="cosmic-family-card" style="
            background: ${getBackgroundGradient(d.data.data.gender)};
            border-radius: 16px;
            padding: 16px;
            border: 1px solid rgba(114, 233, 251, 0.2);
            backdrop-filter: blur(12px);
            position: relative;
            color: white;
            min-height: 200px;
            width: 160px;
          ">
            <div style="position: absolute; top: 12px; right: 12px;">
              <span style="
                padding: 4px 8px;
                background: rgba(114, 233, 251, 0.2);
                backdrop-filter: blur(4px);
                border-radius: 9999px;
                font-size: 12px;
                font-weight: 500;
                border: 1px solid rgba(114, 233, 251, 0.3);
                color: ${getTextColor(d.data.data.gender)};
              ">
                Đời ${d.data.data.generation}
              </span>
            </div>

            <div style="display: flex; flex-direction: column; align-items: center; text-align: center; padding-top: 8px;">
              <div style="
                width: 64px;
                height: 64px;
                border-radius: 50%;
                margin-bottom: 12px;
                border: 2px solid ${getBorderColor(d.data.data.gender)};
                overflow: hidden;
              ">
                <img
                  src="${d.data.data.avatar || '/api/placeholder/64/64'}"
                  alt="${d.data.data['first name']} ${d.data.data['last name']}"
                  style="width: 100%; height: 100%; object-fit: cover;"
                />
              </div>

              <h3 style="font-size: 14px; font-weight: 600; color: #72e9fb; margin-bottom: 4px;">
                ${d.data.data['first name']} ${d.data.data['last name']}
              </h3>

              <div style="font-size: 12px; color: ${getTextColor(d.data.data.gender)}; font-weight: 500; margin-bottom: 8px;">
                ${age ? `${age} tuổi` : d.data.data.birthday}
              </div>
            </div>
          </div>
        `;
      });

    // Configure the chart methods that return Chart instance
    chart
      .setCardYSpacing(250)
      .setCardXSpacing(220)
      .setOrientationVertical()
      .setProgenyDepth(10)
      .setAncestryDepth(10)
      .setTransitionTime(300);

    chart.updateTree({ tree_position: 'fit', transition_time: 300 });

    // Restrict interactions to container bounds
    setTimeout(() => {
      if (treeRef.current) {
        const container = treeRef.current;
        const svg = container.querySelector('svg');

        if (svg) {
          // Prevent events from bubbling outside container
          container.style.isolation = 'isolate';
          container.style.touchAction = 'pan-x pan-y';

          // Add event listeners to prevent interaction outside container
          const preventOutsideInteraction = (e) => {
            const rect = container.getBoundingClientRect();
            const isInside =
              e.clientX >= rect.left &&
              e.clientX <= rect.right &&
              e.clientY >= rect.top &&
              e.clientY <= rect.bottom;

            if (!isInside) {
              e.preventDefault();
              e.stopPropagation();
              return false;
            }
          };

          // Apply to various interaction events
          [
            'mousedown',
            'mouseup',
            'mousemove',
            'wheel',
            'touchstart',
            'touchmove',
            'touchend',
          ].forEach((eventType) => {
            container.addEventListener(eventType, preventOutsideInteraction, { capture: true });
          });

          // Store event listeners for cleanup
          container._interactionListeners = [
            'mousedown',
            'mouseup',
            'mousemove',
            'wheel',
            'touchstart',
            'touchmove',
            'touchend',
          ];
        }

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
        // Clean up interaction listeners
        if (treeRef.current._interactionListeners) {
          const container = treeRef.current;
          treeRef.current._interactionListeners.forEach((eventType) => {
            container.removeEventListener(eventType, () => {}, { capture: true });
          });
        }

        if (treeRef.current._clippingObserver) {
          treeRef.current._clippingObserver.disconnect();
        }
        treeRef.current.innerHTML = '';
      }
    };
  }, [data, onLoaded]);

  return (
    <div
      ref={treeRef}
      className="relative w-full h-full"
      style={{
        overflow: 'hidden', // Changed from 'visible' to contain interactions
        isolation: 'isolate',
        touchAction: 'pan-x pan-y',
      }}
    />
  );
};

export default FamilyTreeChart;
