import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Header from '../../components/ui/Header';
import CalendarView from './components/CalendarView';
import EventFilters from './components/EventFilters';
import EventList from './components/EventList';
import AddEventForm from './components/AddEventForm';
import EditEvent from './components/EditEvent';
import { Plus } from 'lucide-react';
import Footer from '../../components/ui/Footer';

const CalendarEventsStellarMemory = () => {
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [filters, setFilters] = useState({
    eventType: 'all',
    dateFrom: '',
    dateTo: '',
  });

  // Mock initial events data
  useEffect(() => {
    const mockEvents = [
      {
        id: 1,
        name: 'Sinh nhật cháu Minh',
        type: 'birthday',
        date: '2025-12-29',
        time: '15:00',
        reminder: '1',
        description: 'Sinh nhật lần thứ 8 của cháu Minh trong dòng họ RiO',
      },
      {
        id: 2,
        name: 'Ngày giỗ ông nội',
        type: 'memorial',
        date: '2025-12-29',
        time: '08:00',
        reminder: '3',
        description: 'Tưởng nhớ ông nội - người sáng lập dòng họ RiO',
      },
      {
        id: 3,
        name: 'Đám cưới chú Hải',
        type: 'wedding',
        date: '2025-12-29',
        time: '16:30',
        reminder: '7',
        description: 'Lễ cưới của chú Hải và cô dâu Thu Hương',
      },
      {
        id: 4,
        name: 'Họp mặt gia đình',
        type: 'other',
        date: '2025-12-01',
        time: '10:00',
        reminder: '14',
        description: 'Họp mặt định kỳ cuối năm của dòng họ RiO',
      },
    ];
    setEvents(mockEvents);
  }, []);

  // Set page title
  useEffect(() => {
    document.title = 'RiO Universe - Lịch & Sự kiện';
  }, []);

  // Get events for selected date
  const getEventsForDate = (date) => {
    if (!date) return [];
    const dateStr = date?.toISOString()?.split('T')?.[0];
    return events?.filter((event) => event?.date === dateStr);
  };

  // Get filtered events
  const getFilteredEvents = () => {
    let filtered = [...events];

    // Filter by event type
    if (filters?.eventType !== 'all') {
      filtered = filtered?.filter((event) => event?.type === filters?.eventType);
    }

    // Filter by date range
    if (filters?.dateFrom) {
      filtered = filtered?.filter((event) => event?.date >= filters?.dateFrom);
    }
    if (filters?.dateTo) {
      filtered = filtered?.filter((event) => event?.date <= filters?.dateTo);
    }

    return filtered;
  };

  const handleAddEvent = (newEvent) => {
    const event = {
      id: Date.now(),
      ...newEvent,
    };
    setEvents((prev) => [...prev, event]);
    // Modal will be closed by component after notification
  };

  const handleUpdateEvent = (updatedEvent) => {
    setEvents((prev) =>
      prev.map((event) => (event.id === updatedEvent.id ? updatedEvent : event))
    );
    // Modal will be closed by component after notification
  };

  const handleDeleteEvent = (id) => {
    setEvents((prev) => prev.filter((event) => event.id !== id));
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
  };

  return (
    <div className="h-screen overflow-y-auto no-scrollbar text-foreground relative overflow-x-hidden">
      {/* Header */}
      <Header />
      {/* Main Content */}
      <main className="relative z-10 px-6 py-12">
        <div className="max-w-7xl mx-auto">
          {/* Page Title */}
          <motion.div
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-cosmic-glow font-accent text-center mb-8 mt-4"
            initial={{ opacity: 0, y: 0.8 }}
            animate={{ opacity: 1, y: 1 }}
            transition={{ duration: 1.5, delay: 0.3, ease: 'easeOut' }}
          >
            <span className="bg-gradient-to-r from-secondary via-accent to-secondary bg-clip-text text-transparent">
              Những vì sao ghi nhớ kí ức
            </span>
            <div className="w-48 h-px bg-gradient-to-r from-transparent via-accent to-transparent mx-auto mt-2"></div>
          </motion.div>
          {/* Subtitle */}
          <motion.p
            className="text-lg md:text-xl text-primary-foreground font-light opacity-80 text-center mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Nơi thời gian và ký ức của dòng họ RiO giao hòa.
          </motion.p>

          {/* Calendar and Events Layout */}
          <div className="grid lg:grid-cols-3 gap-8 mb-12 mt-8">
            {/* Calendar Section */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <CalendarView
                  currentDate={currentDate}
                  onDateChange={setCurrentDate}
                  events={events}
                  onDateClick={handleDateClick}
                  selectedDate={selectedDate}
                />
              </motion.div>
            </div>

            {/* Events Section */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
              >
                {/* Event Filters */}
                <EventFilters filters={filters} onFiltersChange={setFilters} />

                {/* Event List */}
                <EventList
                  events={selectedDate ? getEventsForDate(selectedDate) : getFilteredEvents()}
                  selectedDate={selectedDate}
                  onClearSelection={() => setSelectedDate(null)}
                  onEdit={setEditingEvent}
                  onDelete={handleDeleteEvent}
                />
              </motion.div>
            </div>
          </div>
        </div>
      </main>
      {/* Add Event Button */}
      <motion.button
        className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-cosmic-energy to-accent rounded-full flex items-center justify-center cosmic-glow-hover transition-all duration-300 z-50"
        onClick={() => setShowAddForm(true)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.8 }}
      >
        <Plus size={24} />
      </motion.button>
      {/* Add Event Form */}
      {showAddForm && (
        <AddEventForm onSubmit={handleAddEvent} onClose={() => setShowAddForm(false)} />
      )}
      {/* Edit Event Form */}
      {editingEvent && (
        <EditEvent
          event={editingEvent}
          onSubmit={handleUpdateEvent}
          onClose={() => setEditingEvent(null)}
        />
      )}
      {/* Footer */}
      <Footer />
    </div>
  );
};

export default CalendarEventsStellarMemory;
