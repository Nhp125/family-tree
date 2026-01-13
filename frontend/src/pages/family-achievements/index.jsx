import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import FilterToolbar from './components/FilterToolbar';
import StatisticsTable from './components/StatisticsTable';
import AchievementCard from './components/AchievementCard';
import AchievementDetailModal from './components/AchievementDetailModal';
import AddAchievementForm from './components/AddAchievementForm';
import EditAchievementForm from './components/EditAchievementForm';
import Footer from 'components/ui/Footer';
import Header from 'components/ui/Header';
import achievementService from '../../services/achievementService';
import { getMembers } from '../../services/memberService';
import { getCurrentFamilyId } from '../../services/familyService';

const FamilyAchievementsDashboard = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [achievements, setAchievements] = useState([]);
    const [filteredAchievements, setFilteredAchievements] = useState([]);
    const [members, setMembers] = useState([]);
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

    // Load achievements & members from backend (initially without server-side filters)
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [achievementsData, familyId] = await Promise.all([
                    achievementService.getFamilyAchievements(),
                    Promise.resolve(getCurrentFamilyId()),
                ]);

                let membersData = [];
                if (familyId) {
                    try {
                        membersData = await getMembers(familyId);
                    } catch (memberError) {
                        console.error('Failed to load members for achievements page', memberError);
                    }
                }

                const mapped = achievementsData.map((item) => ({
                    id: item.id,
                    name: item.achievedBy || 'Thành tích gia đình',
                    achievedById: item.achievedById || null,
                    achievedBy: item.achievedBy || null,
                    category: item.category,
                    description: item.description,
                    date: item.achievedAt,
                    generation: item.achievedByMember?.generation
                        ? String(item.achievedByMember.generation)
                        : '',
                    gender: item.achievedByMember?.gender || undefined,
                    images: item.images || [],
                    likes: item.likes || [],
                }));
                setAchievements(mapped);
                setFilteredAchievements(mapped);
                setMembers(membersData || []);

                // Auto-open achievement from query param
                const openId = searchParams.get('open');
                if (openId && mapped.length > 0) {
                    const toOpen = mapped.find(a => a.id === openId);
                    if (toOpen) {
                        setSelectedAchievement(toOpen);
                        // Clear the query param
                        setSearchParams({}, { replace: true });
                    }
                }
            } catch (error) {
                console.error('Failed to load achievements', error);
            }
        };

        fetchData();
    }, [searchParams, setSearchParams]);

    // Set page title
    useEffect(() => {
        document.title = 'RiO Universe - Thành tích dòng họ';
    }, []);

    // Filter achievements based on criteria
    useEffect(() => {
        let filtered = achievements;

        if (filters?.name) {
            filtered = filtered?.filter(achievement =>
                achievement?.name?.toLowerCase()?.includes(filters?.name?.toLowerCase())
            );
        }

        if (filters?.category) {
            filtered = filtered?.filter(achievement =>
                achievement?.category === filters?.category
            );
        }

        if (filters?.generation) {
            filtered = filtered?.filter(achievement =>
                achievement?.generation === filters?.generation
            );
        }

        if (filters?.fromYear || filters?.toYear) {
            filtered = filtered?.filter(achievement => {
                const year = parseInt(achievement?.date?.split('-')?.[0]);
                const from = filters?.fromYear ? parseInt(filters?.fromYear) : 0;
                const to = filters?.toYear ? parseInt(filters?.toYear) : 9999;
                return year >= from && year <= to;
            });
        }

        setFilteredAchievements(filtered);
    }, [filters, achievements]);

    //  Handler để thêm achievement mới (Flow A: upload ảnh trước, rồi tạo achievement)
    const handleAddAchievement = async (newAchievement) => {
        try {
            // 1. Upload ảnh trước nếu có
            let imageUrls = [];
            if (newAchievement.images && newAchievement.images.length > 0) {
                imageUrls = await achievementService.uploadAchievementImages(newAchievement.images);
            }

            // 2. Build payload tạo achievement
            const payload = {
                title: newAchievement.title,
                description: newAchievement.description,
                category: newAchievement.category,
                customCategory: undefined,
                achievedById: newAchievement.achievedById || null,
                achievedByTextForFamily: newAchievement.achievedById
                    ? undefined
                    : (newAchievement.achievedByTextForFamily || newAchievement.name),
                achievedAt:
                    newAchievement.date || new Date().toISOString().split('T')[0],
                images: imageUrls,
            };

            // 3. Gọi API create
            const created = await achievementService.createAchievement(payload);

            const mapped = {
                id: created.id,
                name: created.achievedBy || 'Thành tích gia đình',
                category: created.category,
                description: created.description,
                date: created.achievedAt,
                generation: created.achievedByMember?.generation
                    ? String(created.achievedByMember.generation)
                    : '',
                gender: created.achievedByMember?.gender || undefined,
                images: created.images || [],
                likes: created.likes || [],
            };

            setAchievements((prev) => [...prev, mapped]);
        } catch (error) {
            console.error('Failed to add achievement', error);
            // TODO: show toast or user-friendly error message
        }
    };

    // Handler để cập nhật achievement (Flow A cho ảnh: giữ URL cũ + upload ảnh mới nếu có)
    const handleEditAchievement = async (updatedData) => {
        try {
            const existingUrls = (updatedData.images || []).filter((img) => typeof img === 'string');
            const newFiles = (updatedData.images || []).filter((img) => img instanceof File);

            let newImageUrls = [];
            if (newFiles.length > 0) {
                newImageUrls = await achievementService.uploadAchievementImages(newFiles);
            }

            const allImages = [...existingUrls, ...newImageUrls];

            const payload = {
                title: updatedData.title,
                description: updatedData.description,
                category: updatedData.category,
                customCategory: undefined,
                achievedById: updatedData.achievedById || null,
                achievedByTextForFamily: updatedData.achievedById
                    ? undefined
                    : (updatedData.achievedByTextForFamily || updatedData.name),
                achievedAt:
                    updatedData.date || new Date().toISOString().split('T')[0],
                images: allImages,
            };

            const updated = await achievementService.updateAchievement(updatedData.id, payload);

            const mapped = {
                id: updated.id,
                name: updated.achievedBy || 'Thành tích gia đình',
                category: updated.category,
                description: updated.description,
                date: updated.achievedAt,
                generation: updated.achievedByMember?.generation
                    ? String(updated.achievedByMember.generation)
                    : '',
                gender: updated.achievedByMember?.gender || undefined,
                images: updated.images || [],
                likes: updated.likes || [],
            };

            setAchievements((prev) => prev.map((a) => (a.id === mapped.id ? mapped : a)));
        } catch (error) {
            console.error('Failed to update achievement', error);
            // TODO: show toast or user-friendly error message
        }
    };

    // Handler để xóa achievement
    const handleDeleteAchievement = async (id) => {
        try {
            await achievementService.deleteAchievement(id);

            setAchievements((prev) => prev.filter((a) => a.id !== id));
            if (selectedAchievement?.id === id) {
                setSelectedAchievement(null);
            }
        } catch (error) {
            console.error('Failed to delete achievement', error);
            // TODO: show toast or user-friendly error message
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
                        members={members}
                        onSubmit={handleAddAchievement}
                        onCancel={() => setShowForm(false)}
                    />
                )}

                {/* Edit Achievement Form */}
                {editingAchievement && (
                    <EditAchievementForm
                        achievement={editingAchievement}
                        members={members}
                        onSubmit={handleEditAchievement}
                        onCancel={() => setEditingAchievement(null)}
                    />
                )}

                {/* Achievement Detail Modal */}
                {selectedAchievement && (
                    <AchievementDetailModal
                        achievement={selectedAchievement}
                        members={members}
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