import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as f3 from 'family-chart';

const FamilyTreeChart = ({ data, onLoaded }) => {
  const treeRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!treeRef.current || !data) {
      return;
    }

    const chart = f3.createChart(treeRef.current, data);

    // Configure card HTML with custom styling
    chart
      .setCardHtml()
      .setCardDisplay([['name'], ['birthday']])
      .setCardDim({ w: 160, h: 200 })
      .setCardInnerHtmlCreator((d) => {
        const getGenderColor = (gender) => {
          const colors = {
            F: 'rgba(244, 114, 182, 0.25)', // pink solid background
            M: 'rgba(114, 233, 251, 0.2)', // blue solid background
            other: 'rgba(168, 85, 247, 0.2)', // purple solid background
          };
          return colors?.[gender] || colors.other;
        };

        const getGenderAccent = (gender) => {
          const accents = {
            F: '#f9a8d4', // pink-300
            M: '#60a5fa', // blue-400
            other: '#a78bfa', // purple-400
          };
          return accents?.[gender] || accents.other;
        };

        const currentYear = new Date().getFullYear();
        const age = d.data.data.birthday ? currentYear - parseInt(d.data.data.birthday) : null;
        const isDeceased = d.data.data.deathYear;

        return `
          <div class="cosmic-family-card" data-member-id="${d.data.data.id || ''}" style="
            border-radius: 16px;
            padding: 16px;
            border: 1px solid rgba(114, 233, 251, 0.7);
            backdrop-filter: blur(12px);
            position: relative;
            color: white;
            min-height: 200px;
            width: 160px;
            ${isDeceased ? 'opacity: 0.7; filter: grayscale(70%);' : ''}
          ">
            <div style="display: flex; flex-direction: column; align-items: center; text-align: center; padding-top: 8px;">
              <div style="
                width: 75px;
                height: 75px;
                border-radius: 50%;
                padding: 4px;
                background: ${getGenderAccent(d.data.data.gender)};
                margin-bottom: 12px;
              ">
                <div style="
                  width: 100%;
                  height: 100%;
                  border-radius: 50%;
                  overflow: hidden;
                  background: #000;
                ">
                  <img
                    src="${d.data.data.avatar || '/api/placeholder/64/64'}"
                    alt="${d.data.data.name}"
                    style="width: 100%; height: 100%; object-fit: cover; object-position: center; border-radius: 50%; ${isDeceased ? 'filter: grayscale(50%);' : ''}"
                  />
                </div>
              </div>

              <div style="margin-bottom: 15px;">
                <span style="
                  padding: 4px 8px;
                  background: ${getGenderColor(d.data.data.gender)};
                  backdrop-filter: blur(4px);
                  border-radius: 9999px;
                  font-size: 12px;
                  font-weight: 500;
                  border: 1px solid ${getGenderAccent(d.data.data.gender)};
                  color: ${getGenderAccent(d.data.data.gender)};
                ">
                  Đời ${d.data.data.generation}
                </span>
              </div>

              <h3 style="font-size: 14px; font-weight: 600; color: cosmic-glow; margin-bottom: 8px;">
                ${d.data.data.name}
              </h3>

              <div style="font-size: 12px; color: muted-foreground; opacity: 0.7; font-weight: 500; margin-bottom: 8px;">
                ${
                  isDeceased
                    ? `${d.data.data.deathYear - parseInt(d.data.data.birthday)} tuổi - Đã mất`
                    : age
                      ? `${age} tuổi`
                      : d.data.data.birthday
                }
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

    chart.updateTree({ tree_position: 'main_to_middle', transition_time: 300 });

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

          // Click handler to navigate to member profile when a card is clicked
          const onCardClick = (e) => {
            try {
              const target = e.target;
              const card = target.closest && target.closest('.cosmic-family-card');
              if (!card) return;
              const memberId = card.getAttribute('data-member-id');
              if (memberId) {
                navigate(`/members/${memberId}`);
              }
            } catch (err) {
              // ignore
            }
          };

          container.addEventListener('click', onCardClick);
          container._memberClickHandler = onCardClick;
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

        // Clean up member card click handler
        try {
          if (treeRef.current._memberClickHandler) {
            treeRef.current.removeEventListener('click', treeRef.current._memberClickHandler);
          }
        } catch (err) {
          // ignore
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
