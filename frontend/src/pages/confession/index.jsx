import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ConfessionForm from './components/ConfessionForm';
import ConfessionFilters from './components/ConfessionFilters';
import ConfessionPlanet from './components/ConfessionPlanet';
import EditConfession from './components/EditConfession';
import Header from 'components/ui/Header';
import Footer from 'components/ui/Footer';

const ConfessionEmotionalPlanets = () => {
  const [confessions, setConfessions] = useState([]);
  const [filteredConfessions, setFilteredConfessions] = useState([]);
  const [editingConfession, setEditingConfession] = useState(null);
  const [filters, setFilters] = useState({
    display: 'all', // all, public, anonymous
    sort: 'newest', // newest, oldest
  });

  // Mock initial data
  useEffect(() => {
    const mockConfessions = [
      {
        id: 1,
        name: 'Minh Anh',
        content:
          'Ba mẹ luôn là bến đỗ bình yên trong tâm hồn mình. Cảm ơn ba mẹ đã luôn ủng hộ và yêu thương con vô điều kiện.',
        isAnonymous: false,
        date: '2025-10-09',
        timestamp: Date.now() - 3600000,
      },
      {
        id: 2,
        name: 'Ẩn danh',
        content:
          'Ba mẹ không hiểu mình, nhưng mình vẫn yêu thương và trân trọng những gì ba mẹ đã làm cho mình.',
        isAnonymous: true,
        date: '2025-10-08',
        timestamp: Date.now() - 86400000,
      },
      {
        id: 3,
        name: 'Thu Hà',
        content: 'Những ngày qua thật khó khăn, nhưng tôi tin rằng sau cơn mưa sẽ có cầu vồng.',
        isAnonymous: false,
        date: '2025-10-07',
        timestamp: Date.now() - 172800000,
      },
    ];
    setConfessions(mockConfessions);
    setFilteredConfessions(mockConfessions);
  }, []);

  // Set page title
  useEffect(() => {
    document.title = 'RiO Universe - Confession Tâm Sự';
  }, []);

  // Filter confessions
  useEffect(() => {
    let filtered = [...confessions];

    // Apply display filter
    if (filters?.display === 'public') {
      filtered = filtered?.filter((confession) => !confession?.isAnonymous);
    } else if (filters?.display === 'anonymous') {
      filtered = filtered?.filter((confession) => confession?.isAnonymous);
    }

    // Apply sort filter
    if (filters?.sort === 'newest') {
      filtered?.sort((a, b) => b?.timestamp - a?.timestamp);
    } else if (filters?.sort === 'oldest') {
      filtered?.sort((a, b) => a?.timestamp - b?.timestamp);
    }

    setFilteredConfessions(filtered);
  }, [filters, confessions]);

  const handleAddConfession = (newConfession) => {
    const confession = {
      id: Date.now(),
      ...newConfession,
      date: new Date()?.toISOString()?.split('T')?.[0],
      timestamp: Date.now(),
    };
    setConfessions((prev) => [confession, ...prev]);
  };

  const handleDeleteConfession = (id) => {
    setConfessions((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateConfession = (updatedConfession) => {
    setConfessions((prev) =>
      prev.map((item) =>
        item.id === updatedConfession.id ? { ...item, ...updatedConfession } : item
      )
    );
    // Modal will be closed by component after notification
  };

  return (
    <div className="h-screen overflow-y-auto no-scrollbar text-foreground relative overflow-x-hidden">
      {/* Header */}
      <Header />
      {/* Main Content */}
      <main className="relative z-10 px-6 py-12">
        <div className="max-w-7xl mx-auto">

          <AnimatePresence mode="wait">
            {editingConfession ? (
              <motion.div
                key="edit-page"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <EditConfession
                  confession={editingConfession}
                  onUpdate={handleUpdateConfession}
                  onBack={() => setEditingConfession(null)}
                />
              </motion.div>
            ) : (
              <motion.div
                key="list-page"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {/* Page Title */}
                <motion.div
                  className="text-4xl md:text-5xl lg:text-6xl font-bold text-cosmic-glow font-accent text-center mb-8 mt-4"
                  initial={{ opacity: 0, y: 0.8 }}
                  animate={{ opacity: 1, y: 1 }}
                  transition={{ duration: 1.5, delay: 0.3, ease: 'easeOut' }}
                >
                  <span className="bg-gradient-to-r from-secondary via-accent to-secondary bg-clip-text text-transparent">
                    Những hành tinh cảm xúc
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
                  Nơi lưu giữ những lời tâm sự thầm kín giữa vũ trụ bao la.
                </motion.p>

                {/* Confession Form */}
                <motion.div
                  className="mb-12"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  <ConfessionForm onSubmit={handleAddConfession} />
                </motion.div>

                {/* Filters */}
                <motion.div
                  className="mb-8"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                >
                  <ConfessionFilters filters={filters} onFiltersChange={setFilters} />
                </motion.div>

                {/* Confession Planets Grid */}
                <motion.div
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.6 }}
                >
                  {filteredConfessions?.map((confession, index) => (
                    <motion.div
                      key={confession?.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                    >
                      <ConfessionPlanet
                        confession={confession}
                        onDelete={handleDeleteConfession}
                        onEdit={() => setEditingConfession(confession)}
                      />
                    </motion.div>
                  ))}
                </motion.div>

                {/* No Results Message */}
                {filteredConfessions?.length === 0 && (
                  <motion.div
                    className="text-center py-12"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8 }}
                  >
                    <p className="text-muted-foreground text-lg">
                      Chưa có hành tinh cảm xúc nào trong không gian này...
                    </p>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </main>
      {/* Footer */}
      <Footer />
    </div>
  );
};

export default ConfessionEmotionalPlanets;
