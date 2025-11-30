import React, { useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
} from 'reactflow';
import 'reactflow/dist/style.css';

import Header from '../../components/ui/Header';
import Footer from '../../components/ui/Footer';
import FamilyMemberNode from './components/FamilyMemberNode';
import MarriageEdge from './components/MarriageEdge';

// Custom node types
const nodeTypes = {
  familyMember: FamilyMemberNode,
};

// Custom edge types
const edgeTypes = {
  marriage: MarriageEdge,
};

const FamilyTreePage = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const onConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  // Initialize nodes and edges
  useEffect(() => {
    // Simple family test data with child
    const familyData = {
      people: [
        {
          id: 'person_1',
          name: 'Trần Hoài Đức',
          gender: 'male',
          birthYear: 1995,
          generation: 1,
          status: 'active',
          avatar:
            'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
        },
        {
          id: 'person_2',
          name: 'Lê Thùy Trang',
          gender: 'female',
          birthYear: 2000,
          generation: 1,
          status: 'active',
          avatar:
            'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?w=100&h=100&fit=crop&crop=face',
        },
        {
          id: 'person_3',
          name: 'Trần Nguyễn Nhật Hạ',
          gender: 'other',
          birthYear: 2023,
          status: 'active',
          generation: 2,
          avatar:
            'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=100&h=100&fit=crop&crop=face',
        },
      ],
      marriages: [
        {
          id: 'marriage_1',
          husband: 'person_1',
          wife: 'person_2',
          marriageYear: 2022,
          status: 'active',
          children: ['person_3'],
        },
      ],
    };

    // Generate React Flow nodes and edges from family data
    const generateFamilyTree = (data) => {
      const nodes = [];
      const edges = [];

      // Create nodes for people with proper positioning
      const processedPeople = new Set();

      // Process marriages to position spouses and children correctly
      data.marriages.forEach((marriage, marriageIndex) => {
        if (marriage.status === 'active') {
          const husband = data.people.find((p) => p.id === marriage.husband);
          const wife = data.people.find((p) => p.id === marriage.wife);

          if (husband && wife) {
            const currentYear = new Date().getFullYear();
            const baseX = marriageIndex * 500 + 200;
            const parentY = 100;

            // Position husband (left)
            if (!processedPeople.has(husband.id)) {
              nodes.push({
                id: husband.id,
                type: 'familyMember',
                position: { x: baseX, y: parentY },
                data: {
                  ...husband,
                  age: currentYear - husband.birthYear,
                  generation: husband.generation,
                },
              });
              processedPeople.add(husband.id);
            }

            // Position wife (right) - same Y level as husband
            if (!processedPeople.has(wife.id)) {
              nodes.push({
                id: wife.id,
                type: 'familyMember',
                position: { x: baseX + 200, y: parentY }, // Same Y as husband
                data: {
                  ...wife,
                  age: currentYear - wife.birthYear,
                  generation: wife.generation,
                },
              });
              processedPeople.add(wife.id);
            }

            // Position children below parents
            if (marriage.children && marriage.children.length > 0) {
              marriage.children.forEach((childId, childIndex) => {
                const child = data.people.find((p) => p.id === childId);
                if (child && !processedPeople.has(child.id)) {
                  nodes.push({
                    id: child.id,
                    type: 'familyMember',
                    position: {
                      x: baseX + 100 + childIndex * 150, // Center between parents
                      y: parentY + 200, // Below parents
                    },
                    data: {
                      ...child,
                      age: currentYear - child.birthYear,
                      generation: child.generation,
                    },
                  });
                  processedPeople.add(child.id);
                }
              });
            }
          }
        }
      });

      // Add any remaining people not in marriages
      data.people.forEach((person, index) => {
        if (!processedPeople.has(person.id)) {
          const currentYear = new Date().getFullYear();
          nodes.push({
            id: person.id,
            type: 'familyMember',
            position: {
              x: index * 300 + 600, // Separate area for unmarried people
              y: 200,
            },
            data: {
              ...person,
              age: currentYear - person.birthYear,
              generation: person.generation || 'Độc thân',
            },
          });
        }
      });

      // Create marriage connections
      data.marriages.forEach((marriage) => {
        if (marriage.status === 'active') {
          edges.push({
            id: `marriage_${marriage.id}`,
            source: marriage.husband,
            target: marriage.wife,
            type: 'marriage',
          });
        }
      });

      return { nodes, edges };
    };

    const { nodes: generatedNodes, edges: generatedEdges } = generateFamilyTree(familyData);
    setNodes(generatedNodes);
    setEdges(generatedEdges);
  }, [setNodes, setEdges]);

  // Set page title and meta
  useEffect(() => {
    document.title = 'Cây Gia Phả - RiO Universe';
    document.documentElement.style.scrollBehavior = 'smooth';

    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Main Content */}
      <main className="pt-16">
        {/* Hero Section */}
        <motion.section
          className="py-12 px-6 text-center relative overflow-hidden"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Background Effects */}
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

        {/* Family Tree Container */}
        <motion.section
          className="relative h-[80vh] bg-gradient-to-br from-primary/20 via-transparent to-accent/20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          {/* Floating Particles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1.5 h-1.5 bg-accent rounded-full opacity-40"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [-30, 30, -30],
                  x: [-20, 20, -20],
                  opacity: [0.2, 0.6, 0.2],
                }}
                transition={{
                  duration: 6 + Math.random() * 4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: Math.random() * 3,
                }}
              />
            ))}
          </div>

          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
            fitView
            className="cosmic-flow"
          >
            <Controls
              className="cosmic-controls"
              style={{
                button: {
                  backgroundColor: 'rgba(37, 36, 76, 0.8)',
                  borderColor: 'rgba(187, 152, 255, 0.3)',
                  color: '#f8f9fa',
                },
              }}
            />
            <MiniMap
              className="cosmic-minimap"
              style={{
                backgroundColor: 'rgba(37, 36, 76, 0.8)',
                border: '1px solid rgba(187, 152, 255, 0.3)',
              }}
              nodeColor={(node) => {
                const gender = node.data?.gender;
                if (gender === 'male') return '#60a5fa';
                if (gender === 'female') return '#f472b6';
                return '#a78bfa';
              }}
            />
            <Background variant="dots" gap={20} size={1} color="#BB98FF" />
          </ReactFlow>
        </motion.section>
      </main>

      <Footer />
    </div>
  );
};

export default FamilyTreePage;
