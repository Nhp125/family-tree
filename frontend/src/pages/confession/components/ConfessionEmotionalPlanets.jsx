import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ConfessionForm from './ConfessionForm';
import ConfessionFilters from './ConfessionFilters';
import ConfessionPlanet from './ConfessionPlanet';
import EditConfession from './EditConfession';
import confessionService from 'services/confessionService';

const ConfessionEmotionalPlanets = ({ familyId }) => {
  const [confessions, setConfessions] = useState([]);
  const [filteredConfessions, setFilteredConfessions] = useState([]);
  const [editingConfession, setEditingConfession] = useState(null);
  const [filters, setFilters] = useState({
    display: 'all', // all, public, anonymous
    sort: 'newest', // newest, oldest
  });
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = 'RiO Universe - Confession Tâm Sự';
  }, []);

  const fetchConfessions = async () => {
    if (!familyId) return;
    setLoading(true);
    try {
      const sortOrder = filters.sort === 'oldest' ? 'asc' : 'desc';
      const response = await confessionService.getConfessions(familyId, {
        display: filters.display,
        sort: sortOrder,
        page,
        limit,
      });

      const items = response?.data || [];
      setConfessions(items);
      setFilteredConfessions(items);
      setTotalPages(response?.totalPages || 1);
    } catch (e) {
      console.error('Fetch confessions failed:', e);
      setConfessions([]);
      setFilteredConfessions([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [familyId, filters.display, filters.sort, page]);

  const handleAddConfession = async (newConfession) => {
    if (!familyId) return false;
    try {
      await confessionService.createConfession(familyId, {
        content: newConfession.content,
        isAnonymous: newConfession.isAnonymous,
        name: newConfession.name,
      });

      await fetchConfessions();
      return true;
    } catch (error) {
      console.error('Create confession failed:', error);
      return false;
    }
  };

  const handleDeleteConfession = async (id) => {
    if (!familyId || !id) return;
    try {
      await confessionService.deleteConfession(familyId, id);
      setConfessions((prev) => prev.filter((item) => item.id !== id));
      setFilteredConfessions((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.error('Delete confession failed:', error);
    }
  };

  const handleUpdateConfession = async (updatedConfession) => {
    if (!familyId || !updatedConfession?.id) return;

    try {
      const response = await confessionService.updateConfession(
        familyId,
        updatedConfession.id,
        {
          content: updatedConfession.content,
          isAnonymous: updatedConfession.isAnonymous,
          name: updatedConfession.name,
        }
      );

      const updated = response?.data || updatedConfession;

      setConfessions((prev) =>
        prev.map((item) => (item.id === updated.id ? { ...item, ...updated } : item))
      );
      setFilteredConfessions((prev) =>
        prev.map((item) => (item.id === updated.id ? { ...item, ...updated } : item))
      );
    } catch (error) {
      console.error('Update confession failed:', error);
      throw error;
    }
  };

  return (
    <div className="min-h-screen text-foreground relative overflow-x-hidden">
      <main className="relative z-10 px-6 py-12">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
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

            <motion.p
              className="text-lg md:text-xl text-primary-foreground font-light opacity-80 text-center mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.8 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              Nơi lưu giữ những lời tâm sự thầm kín giữa vũ trụ bao la.
            </motion.p>

            <motion.div
              className="mb-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <ConfessionForm onSubmit={handleAddConfession} />
            </motion.div>

            <motion.div
              className="mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <ConfessionFilters filters={filters} onFiltersChange={setFilters} />
            </motion.div>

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

            {filteredConfessions?.length === 0 && !loading && (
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
        </div>
      </main>

      <AnimatePresence>
        {editingConfession && (
          <EditConfession
            confession={editingConfession}
            onUpdate={handleUpdateConfession}
            onBack={() => setEditingConfession(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default ConfessionEmotionalPlanets;
