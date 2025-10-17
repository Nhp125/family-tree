import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import Header from '../../components/ui/Header';
import Footer from '../../components/ui/Footer';
import HeroSection from './components/HeroSection';
import StorySection from './components/StorySection';
import ExplorationGateway from './components/ExplorationGateway';
import Creator from './components/Creator';

const CosmicJourneyExperience = () => {
  useEffect(() => {
    // Smooth scrolling behavior
    document.documentElement.style.scrollBehavior = 'smooth';
    
    // Set page title
    document.title = 'Vũ trụ RiO - Hành Trình Vũ Trụ Gia Đình';
    
    // Meta description for SEO
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription?.setAttribute('content', 'Khám phá vũ trụ gia đình cùng RiO - nơi mỗi thành viên là một ngôi sao tỏa sáng trong thiên hà của tình yêu thương.');
    }

    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  return (
    <div className="min-h-screen text-foreground relative overflow-x-hidden">
      {/* Header Navigation */}
      <Header />
      {/* Main Content */}
      <main className="relative z-10">
        {/* Hero Section - Cosmic Entry Portal */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5 }}
        >
          <HeroSection />
        </motion.div>

        {/* Story Section - Central Story Sanctuary */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, threshold: 0.1 }}
          transition={{ duration: 1.2 }}
        >
          <StorySection />
        </motion.div>

        {/* Exploration Gateway */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, threshold: 0.1 }}
          transition={{ duration: 1.2 }}
        >
          <ExplorationGateway />
        </motion.div>

        {/* Creator Constellation */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, threshold: 0.1 }}
          transition={{ duration: 1.2 }}
        >
          <Creator />
        </motion.div>
      </main>
      {/* Footer */}
      <Footer />
      {/* Scroll to Top Button */}
      <motion.button
        className="fixed bottom-8 right-8 z-50 w-12 h-12 bg-gradient-to-br from-cosmic-energy to-accent rounded-full flex items-center justify-center cosmic-glow-hover transition-all duration-300"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          className="text-primary-foreground"
        >
          <path
            d="M12 19V5M5 12L12 5L19 12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.button>
    </div>
  );
};

export default CosmicJourneyExperience;