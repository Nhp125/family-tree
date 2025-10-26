import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import FilterToolbar from './components/FilterToolbar';
import StatisticsTable from './components/StatisticsTable';
import AchievementCard from './components/MemberCard';
import AddAchievementForm from './components/AddMemberForm';
import Footer from 'components/ui/Footer';
import Header from 'components/ui/Header';

const FamilyMembersDashboard = () => {
  const [members, setMembers] = useState([]);
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState({
    name: '',
    gender: '',
    generation: '',
    status: '',
    maritalStatus: '',
    ageRange: '',
    fromYear: '',
    toYear: '',
  });

  // Mock data for members
  useEffect(() => {
    const mockMembers = [
      {
        id: 1,
        name: 'Nguyễn Văn Nam',
        gender: 'male',
        birthYear: 1940,
        deathYear: 2010,
        marriageYear: 1965,
        maritalStatus: 'married',
        hometown: 'Hà Nội',
        generation: 1,
        avatar:
          'https://scontent.fsgn5-15.fna.fbcdn.net/v/t39.30808-6/571211553_1193714436142731_1999655062818786216_n.jpg?stp=dst-jpg_p526x296_tt6&_nc_cat=1&ccb=1-7&_nc_sid=127cfc&_nc_ohc=Eik55ntRh7AQ7kNvwG05PyU&_nc_oc=AdkMz0ud_m_HXOgs7Q3d73mh78dcRu2VgN1EX3EO6b-qQVvDQIE1A4CpxIVuh3m4cHM&_nc_zt=23&_nc_ht=scontent.fsgn5-15.fna&_nc_gid=-OJL5GzbyJeiodPwgXqtTg&oh=00_AffLiugMZ9ULwHM40nQezhFe3On2PbLIqY6GDHLIE-kuUA&oe=6903B6CA',
      },
      {
        id: 2,
        name: 'Trần Thị Hoa',
        gender: 'female',
        birthYear: 1945,
        deathYear: null,
        marriageYear: 1968,
        maritalStatus: 'married',
        hometown: 'Hải Phòng',
        generation: 1,
        avatar:
          'https://scontent.fsgn5-15.fna.fbcdn.net/v/t39.30808-6/571211553_1193714436142731_1999655062818786216_n.jpg?stp=dst-jpg_p526x296_tt6&_nc_cat=1&ccb=1-7&_nc_sid=127cfc&_nc_ohc=Eik55ntRh7AQ7kNvwG05PyU&_nc_oc=AdkMz0ud_m_HXOgs7Q3d73mh78dcRu2VgN1EX3EO6b-qQVvDQIE1A4CpxIVuh3m4cHM&_nc_zt=23&_nc_ht=scontent.fsgn5-15.fna&_nc_gid=-OJL5GzbyJeiodPwgXqtTg&oh=00_AffLiugMZ9ULwHM40nQezhFe3On2PbLIqY6GDHLIE-kuUA&oe=6903B6CA',
      },
      {
        id: 3,
        name: 'Nguyễn Minh Hoàng',
        gender: 'male',
        birthYear: 1970,
        deathYear: null,
        marriageYear: 1995,
        maritalStatus: 'married',
        hometown: 'Hà Nội',
        generation: 2,
        avatar:
          'https://scontent.fsgn5-15.fna.fbcdn.net/v/t39.30808-6/571211553_1193714436142731_1999655062818786216_n.jpg?stp=dst-jpg_p526x296_tt6&_nc_cat=1&ccb=1-7&_nc_sid=127cfc&_nc_ohc=Eik55ntRh7AQ7kNvwG05PyU&_nc_oc=AdkMz0ud_m_HXOgs7Q3d73mh78dcRu2VgN1EX3EO6b-qQVvDQIE1A4CpxIVuh3m4cHM&_nc_zt=23&_nc_ht=scontent.fsgn5-15.fna&_nc_gid=-OJL5GzbyJeiodPwgXqtTg&oh=00_AffLiugMZ9ULwHM40nQezhFe3On2PbLIqY6GDHLIE-kuUA&oe=6903B6CA',
      },
      {
        id: 4,
        name: 'Lê Thùy Linh',
        gender: 'female',
        birthYear: 1975,
        deathYear: null,
        marriageYear: 1998,
        maritalStatus: 'married',
        hometown: 'Hồ Chí Minh',
        generation: 2,
        avatar:
          'https://scontent.fsgn5-15.fna.fbcdn.net/v/t39.30808-6/571211553_1193714436142731_1999655062818786216_n.jpg?stp=dst-jpg_p526x296_tt6&_nc_cat=1&ccb=1-7&_nc_sid=127cfc&_nc_ohc=Eik55ntRh7AQ7kNvwG05PyU&_nc_oc=AdkMz0ud_m_HXOgs7Q3d73mh78dcRu2VgN1EX3EO6b-qQVvDQIE1A4CpxIVuh3m4cHM&_nc_zt=23&_nc_ht=scontent.fsgn5-15.fna&_nc_gid=-OJL5GzbyJeiodPwgXqtTg&oh=00_AffLiugMZ9ULwHM40nQezhFe3On2PbLIqY6GDHLIE-kuUA&oe=6903B6CA',
      },
      {
        id: 5,
        name: 'Phạm Đức Minh',
        gender: 'male',
        birthYear: 1995,
        deathYear: null,
        marriageYear: null,
        maritalStatus: 'single',
        hometown: 'Đà Nẵng',
        generation: 3,
        avatar:
          'https://scontent.fsgn5-15.fna.fbcdn.net/v/t39.30808-6/571211553_1193714436142731_1999655062818786216_n.jpg?stp=dst-jpg_p526x296_tt6&_nc_cat=1&ccb=1-7&_nc_sid=127cfc&_nc_ohc=Eik55ntRh7AQ7kNvwG05PyU&_nc_oc=AdkMz0ud_m_HXOgs7Q3d73mh78dcRu2VgN1EX3EO6b-qQVvDQIE1A4CpxIVuh3m4cHM&_nc_zt=23&_nc_ht=scontent.fsgn5-15.fna&_nc_gid=-OJL5GzbyJeiodPwgXqtTg&oh=00_AffLiugMZ9ULwHM40nQezhFe3On2PbLIqY6GDHLIE-kuUA&oe=6903B6CA',
      },
      {
        id: 6,
        name: 'Hoàng Thị Mai',
        gender: 'female',
        birthYear: 1998,
        deathYear: null,
        marriageYear: 2020,
        maritalStatus: 'married',
        hometown: 'Cần Thơ',
        generation: 3,
        avatar:
          'https://scontent.fsgn5-15.fna.fbcdn.net/v/t39.30808-6/571211553_1193714436142731_1999655062818786216_n.jpg?stp=dst-jpg_p526x296_tt6&_nc_cat=1&ccb=1-7&_nc_sid=127cfc&_nc_ohc=Eik55ntRh7AQ7kNvwG05PyU&_nc_oc=AdkMz0ud_m_HXOgs7Q3d73mh78dcRu2VgN1EX3EO6b-qQVvDQIE1A4CpxIVuh3m4cHM&_nc_zt=23&_nc_ht=scontent.fsgn5-15.fna&_nc_gid=-OJL5GzbyJeiodPwgXqtTg&oh=00_AffLiugMZ9ULwHM40nQezhFe3On2PbLIqY6GDHLIE-kuUA&oe=6903B6CA',
      },
      {
        id: 7,
        name: 'Nguyễn An Khang',
        gender: 'other',
        birthYear: 2000,
        deathYear: null,
        marriageYear: null,
        maritalStatus: 'single',
        hometown: 'Huế',
        generation: 4,
        avatar:
          'https://scontent.fsgn5-15.fna.fbcdn.net/v/t39.30808-6/571211553_1193714436142731_1999655062818786216_n.jpg?stp=dst-jpg_p526x296_tt6&_nc_cat=1&ccb=1-7&_nc_sid=127cfc&_nc_ohc=Eik55ntRh7AQ7kNvwG05PyU&_nc_oc=AdkMz0ud_m_HXOgs7Q3d73mh78dcRu2VgN1EX3EO6b-qQVvDQIE1A4CpxIVuh3m4cHM&_nc_zt=23&_nc_ht=scontent.fsgn5-15.fna&_nc_gid=-OJL5GzbyJeiodPwgXqtTg&oh=00_AffLiugMZ9ULwHM40nQezhFe3On2PbLIqY6GDHLIE-kuUA&oe=6903B6CA',
      },
      {
        id: 8,
        name: 'Trần Văn Dũng',
        gender: 'male',
        birthYear: 1920,
        deathYear: 1995,
        marriageYear: 1942,
        maritalStatus: 'married',
        hometown: 'Nam Định',
        generation: 1,
        avatar: null, // No avatar to test fallback
      },
    ];
    setMembers(mockMembers);
    setFilteredMembers(mockMembers);
  }, []);

  // Set page title
  useEffect(() => {
    document.title = 'RiO Universe - Thành viên gia phả';
  }, []);

  // Filter members based on criteria
  useEffect(() => {
    let filtered = members;

    if (filters?.name) {
      filtered = filtered?.filter((member) =>
        member?.name?.toLowerCase()?.includes(filters?.name?.toLowerCase())
      );
    }

    if (filters?.gender) {
      filtered = filtered?.filter((member) => member?.gender === filters?.gender);
    }

    if (filters?.generation) {
      filtered = filtered?.filter((member) => member?.generation === parseInt(filters?.generation));
    }

    if (filters?.status) {
      if (filters?.status === 'alive') {
        filtered = filtered?.filter((member) => !member?.deathYear);
      } else if (filters?.status === 'deceased') {
        filtered = filtered?.filter((member) => member?.deathYear);
      }
    }

    if (filters?.maritalStatus) {
      filtered = filtered?.filter((member) => member?.maritalStatus === filters?.maritalStatus);
    }

    if (filters?.ageRange) {
      const currentYear = new Date().getFullYear();
      filtered = filtered?.filter((member) => {
        const age = currentYear - member.birthYear;
        switch (filters.ageRange) {
          case 'under18':
            return age < 18;
          case '18-35':
            return age >= 18 && age <= 35;
          case '36-50':
            return age >= 36 && age <= 50;
          case '51-70':
            return age >= 51 && age <= 70;
          case 'over70':
            return age > 70;
          default:
            return true;
        }
      });
    }

    if (filters?.fromYear || filters?.toYear) {
      filtered = filtered?.filter((member) => {
        const fromYear = filters?.fromYear ? parseInt(filters.fromYear) : 0;
        const toYear = filters?.toYear ? parseInt(filters.toYear) : new Date().getFullYear();
        return member.birthYear >= fromYear && member.birthYear <= toYear;
      });
    }

    setFilteredMembers(filtered);
  }, [filters, members]);

  const handleAddMember = (newMember) => {
    const member = {
      ...newMember,
      id: Date.now(),
      avatar: null,
    };
    setMembers((prev) => [...prev, member]);
    setShowForm(false);
  };

  const getStatistics = () => {
    if (filters?.fromYear || filters?.toYear) {
      const fromYear = filters?.fromYear
        ? parseInt(filters.fromYear)
        : Math.min(...members.map((m) => m.birthYear));
      const toYear = filters?.toYear
        ? parseInt(filters.toYear)
        : Math.max(...members.map((m) => m.birthYear));

      const yearStats = [];
      let stt = 1;

      for (let year = fromYear; year <= toYear; year++) {
        const births = members.filter((m) => m.birthYear === year).length;
        const marriages = members.filter((m) => m.marriageYear === year).length;
        const deaths = members.filter((m) => m.deathYear === year).length;

        if (births > 0 || marriages > 0 || deaths > 0) {
          yearStats.push({
            stt: stt++,
            year: year,
            births: births,
            marriages: marriages,
            deaths: deaths,
          });
        }
      }

      return yearStats;
    }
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
            transition={{ duration: 1.5, delay: 0.3, ease: 'easeOut' }}
          >
            <span className="bg-gradient-to-r from-secondary via-accent to-secondary bg-clip-text text-transparent">
              Thành viên gia phả RiO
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
          {(filters?.fromYear || filters?.toYear) && getStatistics() && (
            <motion.div
              className="mb-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <StatisticsTable statistics={getStatistics()} />
            </motion.div>
          )}

          {/* Members Grid */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            {filteredMembers?.map((member, index) => (
              <motion.div
                key={member?.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <AchievementCard member={member} />
              </motion.div>
            ))}
          </motion.div>

          {/* No Results Message */}
          {filteredMembers?.length === 0 && (
            <motion.div
              className="text-center py-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
            >
              <p className="text-muted-foreground text-lg">
                Không tìm thấy thành viên nào phù hợp với tiêu chí tìm kiếm
              </p>
            </motion.div>
          )}
        </div>
      </main>
      {/* Add Member Button */}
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
      {/* Add Member Form Modal */}
      <AnimatePresence>
        {showForm && (
          <AddAchievementForm onSubmit={handleAddMember} onCancel={() => setShowForm(false)} />
        )}
      </AnimatePresence>
      {/* Footer */}
      <Footer />
    </div>
  );
};

export default FamilyMembersDashboard;
