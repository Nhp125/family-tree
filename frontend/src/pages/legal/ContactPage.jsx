import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Footer from '../../components/ui/Footer';
import ScrollToTopButton from '../../components/ui/ScrollToTopButton';
import { Mail, Phone, MapPin, Clock, Send, MessageCircle } from 'lucide-react';

const ContactPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    document.title = 'Liên hệ - RiO Universe';
    window.scrollTo(0, 0);
    
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  const contactInfo = [
    {
      icon: Mail,
      title: 'Email',
      content: 'support@riouniverse.com',
      description: 'Gửi email cho chúng tôi bất cứ lúc nào'
    },
    {
      icon: Phone,
      title: 'Điện thoại',
      content: '+84 123 456 789',
      description: 'Thứ 2 - Thứ 6, 9:00 - 18:00'
    },
    {
      icon: MapPin,
      title: 'Địa chỉ',
      content: 'TP. Hồ Chí Minh, Việt Nam',
      description: 'Văn phòng chính'
    },
    {
      icon: Clock,
      title: 'Giờ làm việc',
      content: 'Thứ 2 - Thứ 6',
      description: '9:00 AM - 6:00 PM (GMT+7)'
    }
  ];

  return (
    <div className="min-h-screen text-foreground relative overflow-x-hidden">
      <Header />
      
      <main className="relative z-10 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-6">
          {/* Page Header */}
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-accent/20 to-secondary/20 border mystical-border mb-6">
              <MessageCircle className="w-8 h-8 text-accent" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold cosmic-gradient-text mb-4">
              Liên hệ với chúng tôi
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn. Hãy liên hệ với chúng tôi qua các kênh dưới đây.
            </p>
          </motion.div>

          {/* Contact Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            {contactInfo.map((info, index) => (
              <motion.div
                key={index}
                className="floating-content rounded-2xl p-6 cosmic-glow-hover backdrop-blur-cosmic"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-accent/20 to-secondary/20 flex items-center justify-center border border-accent/30">
                    <info.icon className="w-6 h-6 text-accent" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-foreground mb-1">
                      {info.title}
                    </h3>
                    <p className="text-accent font-medium mb-1">
                      {info.content}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {info.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Contact Form */}
          <motion.div
            className="floating-content rounded-2xl p-8 cosmic-glow-hover backdrop-blur-cosmic"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <Send className="w-6 h-6 text-accent" />
              <h2 className="text-2xl font-semibold text-foreground">
                Gửi tin nhắn cho chúng tôi
              </h2>
            </div>
            
            <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Họ và tên
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập họ tên của bạn"
                    className="w-full px-4 py-3 rounded-lg bg-input border border-accent/30 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="Nhập email của bạn"
                    className="w-full px-4 py-3 rounded-lg bg-input border border-accent/30 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Chủ đề
                </label>
                <input
                  type="text"
                  placeholder="Chủ đề tin nhắn"
                  className="w-full px-4 py-3 rounded-lg bg-input border border-accent/30 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Nội dung
                </label>
                <textarea
                  rows={5}
                  placeholder="Nhập nội dung tin nhắn của bạn..."
                  className="w-full px-4 py-3 rounded-lg bg-input border border-accent/30 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-300 resize-none"
                />
              </div>
              
              <motion.button
                type="submit"
                className="w-full md:w-auto px-8 py-3 rounded-full text-white font-medium transition-all duration-300"
                style={{
                  background: 'linear-gradient(90deg, #BB98FF, #7262FF, #72E9FB)',
                  backgroundSize: '200% 100%',
                  boxShadow: '0 0 15px rgba(114, 98, 255, 0.5)',
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="flex items-center justify-center gap-2">
                  <Send className="w-4 h-4" />
                  Gửi tin nhắn
                </span>
              </motion.button>
            </form>
          </motion.div>

          {/* Back Button */}
          <motion.div
            className="text-center mt-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center space-x-2 text-muted-foreground hover:text-accent transition-colors duration-300"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-current">
                <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Quay lại</span>
            </button>
          </motion.div>
        </div>
      </main>

      <Footer />
      <ScrollToTopButton />
    </div>
  );
};

export default ContactPage;
