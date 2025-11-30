import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import './styles/cosmic-family-tree.css';
import Header from '../../components/ui/Header';
import Footer from '../../components/ui/Footer';
import FamilyTreeChart from './components/FamilyTreeChart';

const FamilyTreePage = () => {
  const [isTreeLoaded, setIsTreeLoaded] = useState(false);

  useEffect(() => {
    document.title = 'Cây Gia Phả - RiO Universe';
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
          'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face',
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
        gender: 'M',
        avatar:
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=100&h=100&fit=crop&crop=face',
        generation: 2,
      },
      rels: { parents: ['1', '2'] },
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main className="pt-16">
        <motion.section
          className="py-12 px-6 text-center relative overflow-hidden"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="absolute inset-0">
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-secondary/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl"></div>
          </div>

          <div className="relative z-10 max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold font-accent mb-6">
              <span className="bg-gradient-to-r from-secondary via-accent to-cosmic-energy bg-clip-text text-transparent">
                Khởi nguồn của vũ trụ
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Lưu trữ lịch sử trăm năm của gia tộc
            </p>
          </div>
        </motion.section>

        <motion.section
          className="relative min-h-screen bg-gradient-to-br from-primary/20 via-transparent to-accent/20 px-6 py-12"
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
      </main>

      <Footer />
    </div>
  );
};

export default FamilyTreePage;
