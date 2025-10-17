import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Footer = () => {
  return (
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
            <Link to="/privacy" className="text-muted-foreground hover:text-accent transition-colors duration-300">
              Chính sách bảo mật
            </Link>
            <Link to="/terms" className="text-muted-foreground hover:text-accent transition-colors duration-300">
              Điều khoản sử dụng
            </Link>
            <Link to="/contact" className="text-muted-foreground hover:text-accent transition-colors duration-300">
              Liên hệ
            </Link>
            <Link to="/about" className="text-muted-foreground hover:text-accent transition-colors duration-300">
              Về chúng tôi
            </Link>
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
  );
};

export default Footer;