import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, X, Bell } from 'lucide-react';

const EventList = ({ events, selectedDate, onClearSelection }) => {
  // Helper function to calculate days until event
  const getDaysUntilEvent = (eventDate) => {
    const today = new Date();
    const eventDateTime = new Date(eventDate);
    const timeDiff = eventDateTime.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return daysDiff;
  };

  // Helper function to format countdown text
  const getCountdownText = (days) => {
    if (days < 0) return 'Đã qua';
    if (days === 0) return 'Hôm nay';
    if (days === 1) return '1 ngày nữa';
    if (days < 7) return `${days} ngày nữa`;
    if (days < 14) return `${Math.floor(days / 7)} tuần nữa`;
    if (days < 30) return `${Math.floor(days / 7)} tuần nữa`;
    return `${Math.floor(days / 30)} tháng nữa`;
  };

  // Filter and sort events to show only upcoming ones
  const getUpcomingEvents = () => {
    if (selectedDate) {
      // If a specific date is selected, show events for that date
      return events.filter((event) => {
        const eventDate = new Date(event.date);
        return eventDate.toDateString() === selectedDate.toDateString();
      });
    } else {
      // Show only upcoming events, sorted by date (closest first)
      return events
        .filter((event) => getDaysUntilEvent(event.date) >= 0)
        .sort((a, b) => new Date(a.date) - new Date(b.date));
    }
  };

  const displayEvents = getUpcomingEvents();

  const getEventTypeLabel = (type) => {
    const typeLabels = {
      birthday: 'Sinh nhật',
      memorial: 'Giỗ',
      wedding: 'Đám cưới',
      other: 'Khác',
    };
    return typeLabels?.[type] || 'Khác';
  };

  const getEventTypeColor = (type) => {
    const typeColors = {
      birthday: 'bg-accent/20 text-accent border-accent/30',
      memorial: 'bg-secondary/20 text-secondary border-secondary/30',
      wedding: 'bg-cosmic-energy/20 text-cosmic-energy border-cosmic-energy/30',
      other: 'bg-nebula-accent/20 text-nebula-accent border-nebula-accent/30',
    };
    return typeColors?.[type] || 'bg-muted/20 text-muted-foreground border-muted/30';
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    const date = new Date(year, parseInt(month) - 1, day);
    return date?.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    return timeStr;
  };

  return (
    <motion.div
      className="floating-content rounded-xl p-4 backdrop-blur-lg"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar size={16} className="text-accent" />
          <h3 className="text-lg font-medium text-cosmic-glow">
            {selectedDate ? 'Sự kiện trong ngày' : 'Sự kiện sắp tới'}
          </h3>
        </div>
        {selectedDate && (
          <motion.button
            onClick={onClearSelection}
            className="p-1 rounded-lg hover:bg-muted/20 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <X size={16} className="text-muted-foreground" />
          </motion.button>
        )}
      </div>
      {/* Selected Date Info */}
      {selectedDate && (
        <motion.div
          className="mb-4 p-3 rounded-lg bg-accent/5 border border-accent/20"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-accent" />
            <span className="text-sm text-accent font-medium">
              {new Date(
                selectedDate.getFullYear(),
                selectedDate.getMonth(),
                selectedDate.getDate()
              )?.toLocaleDateString('vi-VN', {
                weekday: 'long',
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              })}
            </span>
          </div>
        </motion.div>
      )}
      {/* Events List */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {displayEvents?.length > 0 ? (
          displayEvents?.map((event, index) => {
            const daysUntil = getDaysUntilEvent(event.date);
            return (
              <motion.div
                key={event?.id}
                className="p-4 rounded-lg bg-card/50 border mystical-border hover:border-accent/40 transition-all duration-300 group hover:cosmic-glow-hover cursor-pointer"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
              >
                {/* Event Header */}
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-foreground group-hover:text-cosmic-glow transition-colors">
                    {event?.name}
                  </h4>
                  <div className="flex items-center gap-1">
                    <Bell size={12} className="text-accent" />
                    <span className="text-xs text-accent font-medium">
                      {getCountdownText(daysUntil)}
                    </span>
                  </div>
                </div>

                {/* Event Details */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-block px-2 py-1 rounded-full text-xs font-medium border ${getEventTypeColor(event?.type)}`}
                    >
                      {getEventTypeLabel(event?.type)}
                    </span>
                    <div className="text-sm text-muted-foreground">
                      <div>{formatDate(event?.date)}</div>
                      {event?.time && (
                        <div className="text-xs p-2 opacity-75">{formatTime(event?.time)}</div>
                      )}
                    </div>
                  </div>

                  {event?.description && (
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {event?.description}
                    </p>
                  )}
                </div>
              </motion.div>
            );
          })
        ) : (
          <motion.div
            className="text-center py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-muted-foreground mb-2">
              <Calendar size={32} className="mx-auto opacity-30" />
            </div>
            <p className="text-muted-foreground">
              {selectedDate ? 'Không có sự kiện nào trong ngày này' : 'Không có sự kiện sắp tới'}
            </p>
          </motion.div>
        )}
      </div>
      {/* Events Count */}
      {displayEvents?.length > 0 && (
        <motion.div
          className="mt-4 pt-3 border-t border-muted/20 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <span className="text-xs text-muted-foreground">
            {displayEvents?.length} sự kiện {selectedDate ? 'trong ngày' : 'sắp tới'}
          </span>
        </motion.div>
      )}
    </motion.div>
  );
};

export default EventList;
