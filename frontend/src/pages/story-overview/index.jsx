import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import Header from '../../components/ui/Header';
import HeroSection from './components/HeroSection';
import StorySection from './components/StorySection';
import ExplorationGateway from './components/ExplorationGateway';
import Creator from './components/Creator';
import AmbientLayer from './components/AmbientLayer';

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
    <div className="min-h-screen bg-background text-foreground relative overflow-x-hidden">
      {/* Ambient Experience Layer */}
      <AmbientLayer />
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
      <footer className="relative z-10 py-12 px-6 border-t mystical-border bg-background/80 backdrop-blur-cosmic flex items-center min-h-[300px]">
        <div className="max-w-6xl mx-auto w-full">
          <div className="text-center space-y-6">
            {/* Footer Logo */}
            <motion.div
              className="flex items-center justify-center space-x-3"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-secondary to-accent flex items-center justify-center cosmic-glow">
                <svg 
                  width="20" 
                  height="20" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  className="text-primary"
                >
                  <circle cx="12" cy="12" r="3" fill="currentColor" />
                  <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1" opacity="0.6" />
                  <path d="M12 2v4M12 18v4M22 12h-4M6 12H2" stroke="currentColor" strokeWidth="1" opacity="0.8" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-foreground font-accent">
                RiO Universe
              </h3>
            </motion.div>

            {/* Footer Description */}
            <motion.p
              className="text-muted-foreground max-w-2xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              Nơi mỗi gia đình trở thành một vũ trụ riêng biệt, với những ngôi sao tỏa sáng 
              và những hành tinh quay quanh nhau trong quỹ đạo của tình yêu thương.
            </motion.p>

            {/* Footer Links */}
            <motion.div
              className="flex flex-wrap justify-center gap-6 text-sm"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <a href="/privacy" className="text-muted-foreground hover:text-accent transition-colors duration-300">
                Chính sách bảo mật
              </a>
              <a href="/terms" className="text-muted-foreground hover:text-accent transition-colors duration-300">
                Điều khoản sử dụng
              </a>
              <a href="/contact" className="text-muted-foreground hover:text-accent transition-colors duration-300">
                Liên hệ
              </a>
              <a href="/about" className="text-muted-foreground hover:text-accent transition-colors duration-300">
                Về chúng tôi
              </a>
            </motion.div>

            {/* Copyright */}
            <motion.div
              className="mt-8 pt-6 border-t mystical-border bg-background/40 rounded-lg px-6 py-4"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <p className="text-sm text-muted-foreground">
                © {new Date()?.getFullYear()} RiO Universe. Tất cả quyền được bảo lưu.
              </p>
              <p className="text-xs text-muted-foreground/80 mt-2">
                Được tạo ra với ❤️ bởi Chòm Sao Sáng Tạo
              </p>
            </motion.div>
          </div>
        </div>
      </footer>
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