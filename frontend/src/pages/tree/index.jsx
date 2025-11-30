import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import './styles/cosmic-family-tree.css';
import Header from '../../components/ui/Header';
import Footer from '../../components/ui/Footer';
import FamilyTreeChart from './components/FamilyTreeChart';

const FamilyTreePage = () => {
  const [isTreeLoaded, setIsTreeLoaded] = useState(false);

  useEffect(() => {
    document.title = 'Cây Gia Phả';
  }, []);

  // Mock family data
  const familyData = [
    {
      id: '1',
      data: {
        'first name': 'Trần Hoài',
        'last name': 'Đức',
        birthday: '1985',
        gender: 'M',
        avatar:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
        generation: 1,
      },
      rels: { spouses: ['2'], children: ['3'] },
    },
    {
      id: '2',
      data: {
        'first name': 'Nguyễn Thu',
        'last name': 'Hà',
        birthday: '1988',
        gender: 'F',
        avatar:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
        generation: 1,
      },
      rels: { spouses: ['1'], children: ['3'] },
    },
    {
      id: '3',
      data: {
        'first name': 'Trần Minh',
        'last name': 'An',
        birthday: '2015',
        gender: 'F',
        avatar:
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=100&h=100&fit=crop&crop=face',
        generation: 2,
      },
      rels: { parents: ['1', '2'] },
    },
  ];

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
              Khởi nguyên của vũ trụ
            </span>
            <div className="w-48 h-px bg-gradient-to-r from-transparent via-accent to-transparent mx-auto mt-2"></div>
          </motion.div>
          {/* Subtitle */}
          <motion.p
            className="text-lg md:text-xl text-primary-foreground font-light opacity-80 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Lưu trữ lịch sử trăm năm của gia tộc.
          </motion.p>

          <motion.section
            className="relative min-h-screen bg-gradient-to-br from-primary/20 via-transparent to-accent/20 px-6 py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
          >
            <div className="relative z-10 w-full h-[calc(100vh-200px)] min-h-[800px] bg-card/30 backdrop-blur-sm rounded-2xl border border-accent/20 overflow-visible">
              {!isTreeLoaded && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  />
                </div>
              )}

              <FamilyTreeChart data={familyData} onLoaded={() => setIsTreeLoaded(true)} />
            </div>
          </motion.section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FamilyTreePage;
