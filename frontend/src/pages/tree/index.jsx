import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import './styles/cosmic-family-tree.css';
import Header from '../../components/ui/Header';
import Footer from '../../components/ui/Footer';
import AddMemberForm from '../members/components/AddMemberForm';
import FamilyTreeChart from './components/FamilyTreeChart';

const FamilyTreePage = () => {
  const [isTreeLoaded, setIsTreeLoaded] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [formInitialData, setFormInitialData] = useState(null);

  useEffect(() => {
    document.title = 'Cây Gia Phả';
  }, []);


  const handleNodeAction = (action, nodeId) => {
    console.log(`Action: ${action}, ID: ${nodeId}`);

    
    const targetMember = familyData.find(m => m.id === nodeId);
    if (!targetMember) return;

    const currentName = targetMember.data.name;
    const currentGender = targetMember.data.gender; // 'M' or 'F'

    let relationType = '';
    
    if (action === 'add_child') {
      
      relationType = 'Con';
    } else if (action === 'add_spouse') {
      
      if (currentGender === 'M') relationType = 'Vợ';       
      else if (currentGender === 'F') relationType = 'Chồng'; 
      else relationType = 'Vợ/Chồng';
    }

    
    setFormInitialData({
      oldMemberName: currentName, 
      relation: relationType      
    });

    
    setShowAddForm(true);
  };
  

const handleSaveMember = (data) => {
      console.log("Đã bấm lưu! Dữ liệu form:", data);
  };


  // Mock family data
  // Tổ tiên
  const familyData = [
    {
      id: 'ancestor1',
      data: {
        name: 'Trần Văn Minh',
        birthday: '1920',
        deathYear: 2010,
        gender: 'M',
        avatar:
          'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
        generation: 0,
      },
      rels: { spouses: ['ancestor2'], children: ['1', 'uncle1'] },
    },
    {
      id: 'ancestor2',
      data: {
        name: 'Lê Thị Hoa',
        birthday: '1925',
        deathYear: 2015,
        gender: 'F',
        avatar:
          'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face',
        generation: 0,
      },
      rels: { spouses: ['ancestor1'], children: ['1', 'uncle1'] },
    },

    // Thế hệ cha mẹ - Đời 1
    {
      id: '1',
      data: {
        name: 'Trần Hoài Đức',
        birthday: '1985',
        gender: 'M',
        avatar:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
        generation: 1,
      },
      rels: {
        parents: ['ancestor1', 'ancestor2'],
        spouses: ['2'],
        children: ['3', '4'],
      },
    },
    {
      id: '2',
      data: {
        name: 'Nguyễn Thu Hà',
        birthday: '1988',
        gender: 'F',
        avatar:
          'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
        generation: 1,
      },
      rels: { spouses: ['1'], children: ['3', '4'] },
    },
    // Chú/Bác
    {
      id: 'uncle1',
      data: {
        name: 'Trần Văn Nam',
        birthday: '1982',
        gender: 'M',
        avatar:
          'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
        generation: 1,
      },
      rels: {
        parents: ['ancestor1', 'ancestor2'],
        spouses: ['aunt1'],
        children: ['cousin1', 'cousin2'],
      },
    },
    {
      id: 'aunt1',
      data: {
        name: 'Phạm Thị Lan',
        birthday: '1984',
        gender: 'F',
        avatar:
          'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
        generation: 1,
      },
      rels: { spouses: ['uncle1'], children: ['cousin1', 'cousin2'] },
    },

    // Thế hệ con cái - Đời 2
    {
      id: '3',
      data: {
        name: 'Trần Minh An',
        birthday: '2015',
        gender: 'F',
        avatar:
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=100&h=100&fit=crop&crop=face',
        generation: 2,
      },
      rels: { parents: ['1', '2'] },
    },
    {
      id: '4',
      data: {
        name: 'Trần Gia Bảo',
        birthday: '2018',
        gender: 'M',
        avatar:
          'https://images.unsplash.com/photo-1503023345310-bd7c1de61c7d?w=100&h=100&fit=crop&crop=face',
        generation: 2,
      },
      rels: { parents: ['1', '2'] },
    },
    // Anh chị em họ
    {
      id: 'cousin1',
      data: {
        name: 'Trần Ngọc Mai',
        birthday: '2012',
        gender: 'F',
        avatar:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
        generation: 2,
      },
      rels: { parents: ['uncle1', 'aunt1'] },
    },
    {
      id: 'cousin2',
      data: {
        name: 'Trần Đức Anh',
        birthday: '2014',
        gender: 'M',
        avatar:
          'https://images.unsplash.com/photo-1552058544-f2b08422138a?w=100&h=100&fit=crop&crop=face',
        generation: 2,
      },
      rels: { parents: ['uncle1', 'aunt1'] },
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

              {/* --- CHANGE: Added onNodeAction prop to receive events from chart --- */}
              <FamilyTreeChart 
                data={familyData} 
                onLoaded={() => setIsTreeLoaded(true)} 
                onNodeAction={handleNodeAction} 
              />
            </div>
          </motion.section>
        </div>
      </main>
      {showAddForm && (
        <AddMemberForm 
            initialData={formInitialData}      
            onSubmit={handleSaveMember}        
            onCancel={() => setShowAddForm(false)}
        />
      )}
      <Footer />
    </div>
  );
};

export default FamilyTreePage;