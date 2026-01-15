import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ConfessionForm from './components/ConfessionForm';
import ConfessionFilters from './components/ConfessionFilters';
import ConfessionPlanet from './components/ConfessionPlanet';
import EditConfession from './components/EditConfession';
import Header from 'components/ui/Header';
import Footer from 'components/ui/Footer';
import {
  createConfession,
  updateConfession,
  deleteConfession,
  getConfessions,
} from 'services/confessionService';
import {
  getCurrentFamilyId,
  initializeFamilyId,
  getFamilyById,
} from '../../services/familyService';
import { useSocket } from '../../contexts/SocketContext';

const ConfessionEmotionalPlanets = () => {
  const { socket } = useSocket();
  const [confessions, setConfessions] = useState([]);
  const [filteredConfessions, setFilteredConfessions] = useState([]);
  const [editingConfession, setEditingConfession] = useState(null);
  const [filters, setFilters] = useState({
    display: 'all', // all, public, anonymous
    sort: 'newest', // newest, oldest
  });
  const [familyId, setFamilyId] = useState(null);
  const [familyAdmin, setFamilyAdmin] = useState(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  // Set page title
  useEffect(() => {
    document.title = 'RiO Universe - Confession Tâm Sự';
  }, []);

  // Load familyId from familyService
  useEffect(() => {
    const loadFamilyId = async () => {
      let id = getCurrentFamilyId();
      if (!id) {
        try {
          id = await initializeFamilyId();
        } catch (error) {
          console.error('Failed to initialize family ID:', error);
        }
      }
      if (id) {
        setFamilyId(id);
      }
    };
    loadFamilyId();
  }, []);

  // Load family admin when familyId is set
  useEffect(() => {
    const loadFamilyAdmin = async () => {
      if (!familyId) return;
      try {
        const family = await getFamilyById(familyId);
        setFamilyAdmin(family.adminId);
      } catch (error) {
        console.error('Failed to load family admin:', error);
      }
    };
    loadFamilyAdmin();
  }, [familyId]);

  const fetchConfessions = async () => {
    if (!familyId) return;
    setLoading(true);
    try {
      const params = {
        sort: filters.sort === 'oldest' ? 'asc' : 'desc',
        page: page,
        limit: limit,
      };
      if (filters.display === 'public' || filters.display === 'anonymous') {
        params.display = filters.display;
      }

      const result = await getConfessions(familyId, params);
      setConfessions(result.data || []);
      setFilteredConfessions(result.data || []);
      setTotalPages(result.totalPages || 1);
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

  // Listen for real-time confession updates via socket
  useEffect(() => {
    if (!socket || !familyId) return;

    const handleConfessionCreated = (newConfession) => {
      console.log('Socket: confession created', newConfession);

      // Check if confession matches current filter
      const matchesFilter =
        filters.display === 'all' ||
        (filters.display === 'anonymous' && newConfession.isAnonymous) ||
        (filters.display === 'public' && !newConfession.isAnonymous);

      if (matchesFilter) {
        setConfessions((prev) => {
          // Check if already exists (avoid duplicates)
          if (prev.some((c) => c.id === newConfession.id)) return prev;

          // Add to beginning or end based on sort order
          if (filters.sort === 'newest') {
            return [newConfession, ...prev];
          } else {
            return [...prev, newConfession];
          }
        });
        setFilteredConfessions((prev) => {
          if (prev.some((c) => c.id === newConfession.id)) return prev;

          if (filters.sort === 'newest') {
            return [newConfession, ...prev];
          } else {
            return [...prev, newConfession];
          }
        });
      }
    };

    const handleConfessionUpdated = (updatedConfession) => {
      console.log('Socket: confession updated', updatedConfession);

      setConfessions((prev) =>
        prev.map((c) => (c.id === updatedConfession.id ? updatedConfession : c))
      );
      setFilteredConfessions((prev) =>
        prev.map((c) => (c.id === updatedConfession.id ? updatedConfession : c))
      );
    };

    const handleConfessionDeleted = ({ id }) => {
      console.log('Socket: confession deleted', id);

      setConfessions((prev) => prev.filter((c) => c.id !== id));
      setFilteredConfessions((prev) => prev.filter((c) => c.id !== id));
    };

    // Register event listeners
    socket.on('confession:created', handleConfessionCreated);
    socket.on('confession:updated', handleConfessionUpdated);
    socket.on('confession:deleted', handleConfessionDeleted);

    // Cleanup
    return () => {
      socket.off('confession:created', handleConfessionCreated);
      socket.off('confession:updated', handleConfessionUpdated);
      socket.off('confession:deleted', handleConfessionDeleted);
    };
  }, [socket, familyId, filters.display, filters.sort]);

  const handleAddConfession = async (newConfession) => {
    if (!familyId) {
      console.error('No familyId available');
      return;
    }
    try {
      await createConfession(familyId, {
        content: newConfession.content,
        isAnonymous: newConfession.isAnonymous,
        name: newConfession.name, // Send custom display name
      });
      await fetchConfessions();
    } catch (error) {
      console.error('Create confession error:', error);
      throw error;
    }
  };

  const handleDeleteConfession = async (id) => {
    if (!familyId) {
      const error = new Error('Bạn chưa tham gia cây gia đình nào');
      console.error('No familyId available');
      throw error;
    }
    try {
      await deleteConfession(familyId, id);
      await fetchConfessions();
    } catch (error) {
      console.error('Delete confession error:', error);
      // Re-throw error to let ConfessionPlanet handle it
      throw error;
    }
  };

  const handleUpdateConfession = async (updatedConfession) => {
    if (!familyId) {
      console.error('No familyId available');
      return;
    }
    try {
      await updateConfession(familyId, updatedConfession.id, {
        content: updatedConfession.content,
        isAnonymous: updatedConfession.isAnonymous,
        name: updatedConfession.name, // Send custom display name
      });
      await fetchConfessions();
    } catch (error) {
      console.error('Update confession error:', error);
      throw error;
    }
  };

  return (
    <div className="min-h-screen text-foreground relative overflow-x-hidden">
      {/* Header */}
      <Header />
      {/* Main Content */}
      <main className="relative z-10 px-6 py-12">
        <div className="max-w-7xl mx-auto">
          <motion.div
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
                    familyAdmin={familyAdmin}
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
      {/* Footer */}
      <Footer />
    </div>
  );
};

export default ConfessionEmotionalPlanets;
