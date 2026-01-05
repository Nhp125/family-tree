import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import FilterToolbar from './components/FilterToolbar';
import StatisticsTable from './components/StatisticsTable';
import AchievementCard from './components/AchievementCard';
import AchievementDetailModal from './components/AchievementDetailModal';
import AddAchievementForm from './components/AddAchievementForm';
import EditAchievementForm from './components/EditAchievementForm';
import Footer from 'components/ui/Footer';
import Header from 'components/ui/Header';
import { getMembers } from 'services/memberService';
import achievementService from 'services/achievementService';

const FamilyAchievementsDashboard = () => {
    const [achievements, setAchievements] = useState([]);
    const [filteredAchievements, setFilteredAchievements] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [selectedAchievement, setSelectedAchievement] = useState(null);
    const [editingAchievement, setEditingAchievement] = useState(null);
    const [filters, setFilters] = useState({
        name: '',
        category: '',
        generation: '',
        fromYear: '',
        toYear: ''
    });

    // Load achievements from backend and build generation mapping on client
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [achievementsData, members] = await Promise.all([
                    achievementService.getFamilyAchievements({
                        name: filters.name,
                        category: filters.category,
                        fromYear: filters.fromYear,
                        toYear: filters.toYear,
                    }),
                    // Load members once to resolve generation for achievements by name
                    getMembers(localStorage.getItem('currentFamilyId') || '', {}),
                ]);

                const nameToGeneration = new Map();
                members?.forEach((m) => {
                    if (m.name && m.generation != null) {
                        nameToGeneration.set(m.name, String(m.generation));
                    }
                });

                const mapped = (achievementsData || []).map((a) => ({
                    id: a.id,
                    name: a.achievedBy,
                    title: a.title,
                    description: a.description,
                    category: a.category,
                    date: a.achievedAt?.split('T')?.[0] || '',
                    generation: nameToGeneration.get(a.achievedBy) || '',
                    images: a.images || [],
                  }));

                setAchievements(mapped);
                setFilteredAchievements(mapped);
            } catch (error) {
                console.error('Failed to load achievements:', error);
            }
        };

        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Set page title
    useEffect(() => {
        document.title = 'RiO Universe - Thành tích dòng họ';
    }, []);

    // Filter achievements based on criteria (generation stays client-side)
    useEffect(() => {
        let filtered = achievements;

        if (filters?.generation) {
            filtered = filtered?.filter(achievement =>
                achievement?.generation === filters?.generation
            );
        }

        setFilteredAchievements(filtered);
    }, [filters, achievements]);

    //  Handler để thêm achievement mới
    const handleAddAchievement = async (newAchievement) => {
        const { images, ...rest } = newAchievement || {};

        const payload = {
            title: rest.title,
            description: rest.description || undefined,
            category: rest.category,
            achievedBy: rest.name,
            achievedAt: rest.date,
        };

        try {
            // Step 1: create achievement with JSON payload
            let created = await achievementService.createFamilyAchievement(payload);

            // Step 2: if there are image files, upload them via /achievements/:id/images
            if (Array.isArray(images) && images.length > 0 && created?.id) {
                const formData = new FormData();
                images.forEach((file) => {
                    if (file instanceof File) {
                        formData.append('images', file);
                    }
                });

                if ([...formData.keys()].length > 0) {
                    created = await achievementService.appendImages(created.id, formData);
                }
            }

            const mapped = {
                id: created.id,
                name: created.achievedBy,
                title: created.title,
                description: created.description,
                category: created.category,
                date: created.achievedAt?.split('T')?.[0] || '',
                generation: rest.generation || '',
                images: created.images || [],
            };
            setAchievements(prev => [...prev, mapped]);
        } catch (error) {
            console.error('Error creating achievement:', error);
        }
    };

    // Handler để cập nhật achievement
    const handleEditAchievement = async (updatedData) => {
        const { images, id, ...rest } = updatedData || {};

        const payload = {
            title: rest.title,
            description: rest.description || undefined,
            category: rest.category,
            achievedBy: rest.name,
            achievedAt: rest.date,
        };

        try {
            // Step 1: update base fields via JSON
            let updated = await achievementService.updateFamilyAchievement(id, payload);

            // Step 2: upload any new image files (keep existing URLs untouched)
            const newFiles = Array.isArray(images)
                ? images.filter((file) => file instanceof File)
                : [];

            if (newFiles.length > 0 && updated?.id) {
                const formData = new FormData();
                newFiles.forEach((file) => {
                    formData.append('images', file);
                });
                updated = await achievementService.appendImages(updated.id, formData);
            }

            const mapped = {
                id: updated.id,
                name: updated.achievedBy,
                title: updated.title,
                description: updated.description,
                category: updated.category,
                date: updated.achievedAt?.split('T')?.[0] || '',
                generation: rest.generation || '',
                images: updated.images || [],
            };
            setAchievements(prev =>
                prev.map(achievement =>
                    achievement.id === mapped.id ? mapped : achievement
                )
            );
        } catch (error) {
            console.error('Error updating achievement:', error);
        }
    };

    // Handler để xóa achievement
    const handleDeleteAchievement = async (id) => {
        try {
            await achievementService.deleteFamilyAchievement(id);
            setAchievements(prev => prev.filter(a => a.id !== id));
            if (selectedAchievement?.id === id) {
                setSelectedAchievement(null);
            }
        } catch (error) {
            console.error('Error deleting achievement:', error);
        }
    };

    const getStatistics = () => {
        if (!filters?.fromYear && !filters?.toYear) return null;

        const stats = {};
        filteredAchievements?.forEach(achievement => {
            if (stats?.[achievement?.category]) {
                stats[achievement?.category]++;
            } else {
                stats[achievement?.category] = 1;
            }
        });

        return Object?.entries(stats)?.map(([category, count]) => ({
            category,
            count
        }));
    };

    return (
        <div className="min-h-screen text-foreground relative overflow-x-hidden">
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
                        transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
                    >
                        <span className="bg-gradient-to-r from-secondary via-accent to-secondary bg-clip-text text-transparent">
                            Thành tích dòng họ RiO
                        </span>
                        <div className="w-48 h-px bg-gradient-to-r from-transparent via-accent to-transparent mx-auto mt-2"></div>
                    </motion.div>

                    {/* Filter Toolbar */}
                    <motion.div
                        className="mb-8"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                    >
                        <FilterToolbar filters={filters} onFiltersChange={setFilters} />
                    </motion.div>

                    {/* Statistics Table */}
                    {getStatistics() && (
                        <motion.div
                            className="mb-12"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.4 }}
                        >
                            <StatisticsTable statistics={getStatistics()} />
                        </motion.div>
                    )}

                    {/* Achievements Grid */}
                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.8, delay: 0.6 }}
                    >
                        {filteredAchievements?.map((achievement, index) => (
                            <motion.div
                                key={achievement?.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: index * 0.1 }}
                            >
                                <AchievementCard
                                    achievement={achievement}
                                    onClick={() => setSelectedAchievement(achievement)}
                                    onDelete={handleDeleteAchievement}
                                    onEdit={setEditingAchievement}
                                />
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* No Results Message */}
                    {filteredAchievements?.length === 0 && (
                        <motion.div
                            className="text-center py-12"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.8 }}
                        >
                            <p className="text-muted-foreground text-lg">
                                Không tìm thấy thành tích nào phù hợp với tiêu chí tìm kiếm
                            </p>
                        </motion.div>
                    )}
                </div>
            </main>

            {/* Add Achievement Button */}
            <motion.button
                className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-cosmic-energy to-accent rounded-full flex items-center justify-center cosmic-glow-hover transition-all duration-300 z-50"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 1 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowForm(true)}
            >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
            </motion.button>

            {/* Modals */}
            <AnimatePresence>
                {/* Add Achievement Form */}
                {showForm && (
                    <AddAchievementForm
                        onSubmit={handleAddAchievement}
                        onCancel={() => setShowForm(false)}
                    />
                )}

                {/* Edit Achievement Form */}
                {editingAchievement && (
                    <EditAchievementForm
                        achievement={editingAchievement}
                        onSubmit={handleEditAchievement}
                        onCancel={() => setEditingAchievement(null)}
                    />
                )}

                {/* Achievement Detail Modal */}
                {selectedAchievement && (
                    <AchievementDetailModal
                        achievement={selectedAchievement}
                        onClose={() => setSelectedAchievement(null)}
                        onEdit={handleEditAchievement}
                    />
                )}
            </AnimatePresence>

            {/* Footer */}
            <Footer />
        </div>
    );
};

export default FamilyAchievementsDashboard;