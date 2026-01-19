import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Footer from '../../components/ui/Footer';
import ScrollToTopButton from '../../components/ui/ScrollToTopButton';
import { Users, Target, Heart, Sparkles, Star, Rocket } from 'lucide-react';

const AboutPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    document.title = 'Về chúng tôi - RiO Universe';
    window.scrollTo(0, 0);
    
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  const values = [
    {
      icon: Heart,
      title: 'Tình yêu gia đình',
      description: 'Chúng tôi tin rằng gia đình là nền tảng quan trọng nhất, nơi nuôi dưỡng tình yêu và kết nối các thế hệ.'
    },
    {
      icon: Sparkles,
      title: 'Sáng tạo không ngừng',
      description: 'Luôn đổi mới và cải tiến để mang đến trải nghiệm tốt nhất cho người dùng.'
    },
    {
      icon: Users,
      title: 'Kết nối cộng đồng',
      description: 'Xây dựng một cộng đồng gắn kết, nơi mọi gia đình có thể chia sẻ và kết nối.'
    }
  ];

  const team = [
    { 
      name: 'Nguyễn Minh Tú', 
      role: 'Developer', 
      studentID: '23120101',
      avatar: 'https://i.pinimg.com/1200x/28/7e/11/287e11e668c8038a6ececec4f3fd8e0c.jpg'
    },
    { 
      name: 'Võ Hoàng Danh', 
      role: 'Developer', 
      studentID: '23120117',
      avatar: 'https://i.pinimg.com/1200x/28/7e/11/287e11e668c8038a6ececec4f3fd8e0c.jpg'
    },
    { 
      name: 'Hồ Khổng Tuyết Như', 
      role: 'Developer', 
      studentID: '23120152',
      avatar: 'https://i.pinimg.com/1200x/28/7e/11/287e11e668c8038a6ececec4f3fd8e0c.jpg'
    },
    { 
      name: 'Nguyễn Hữu Phúc', 
      role: 'Developer', 
      studentID: '23120157',
      avatar: 'https://i.pinimg.com/1200x/28/7e/11/287e11e668c8038a6ececec4f3fd8e0c.jpg'
    },
    { 
      name: 'Nguyễn Đoàn Xuân Thu', 
      role: 'Developer', 
      studentID: '23120170',
      avatar: 'https://i.pinimg.com/1200x/28/7e/11/287e11e668c8038a6ececec4f3fd8e0c.jpg'
    },
    { 
      name: 'Trần Thị Thủy Tiên', 
      role: 'Developer', 
      studentID: '23120172',
      avatar: 'https://i.pinimg.com/1200x/28/7e/11/287e11e668c8038a6ececec4f3fd8e0c.jpg'
    },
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
              <Rocket className="w-8 h-8 text-accent" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold cosmic-gradient-text mb-4">
              Về chúng tôi
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Khám phá câu chuyện đằng sau RiO Universe - nơi kết nối và lưu giữ những kỷ niệm gia đình quý giá
            </p>
          </motion.div>

          {/* Mission Section */}
          <motion.div
            className="floating-content rounded-2xl p-8 cosmic-glow-hover backdrop-blur-cosmic mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-accent/20 to-secondary/20 flex items-center justify-center border border-accent/30">
                <Target className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-foreground mb-4">Sứ mệnh của chúng tôi</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  RiO Universe ra đời với mong muốn giúp mỗi gia đình Việt Nam có thể dễ dàng lưu giữ, 
                  quản lý và chia sẻ lịch sử, truyền thống gia đình qua nhiều thế hệ.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Chúng tôi tin rằng mỗi gia đình là một vũ trụ riêng biệt, với những câu chuyện độc đáo 
                  và những kết nối đặc biệt. RiO Universe là công cụ giúp bạn khám phá và trân trọng 
                  vũ trụ gia đình của chính mình.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Values Section */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <Star className="w-6 h-6 text-accent" />
              <h2 className="text-2xl font-semibold text-foreground">Giá trị cốt lõi</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {values.map((value, index) => (
                <motion.div
                  key={index}
                  className="floating-content rounded-2xl p-6 cosmic-glow-hover backdrop-blur-cosmic text-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 + index * 0.1 }}
                >
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-accent/20 to-secondary/20 border border-accent/30 mb-4">
                    <value.icon className="w-7 h-7 text-accent" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{value.title}</h3>
                  <p className="text-sm text-muted-foreground">{value.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Team Section */}
          <motion.div
            className="floating-content rounded-2xl p-8 cosmic-glow-hover backdrop-blur-cosmic mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <Users className="w-6 h-6 text-accent" />
              <h2 className="text-2xl font-semibold text-foreground">Chòm Sao Sáng Tạo</h2>
            </div>
            <p className="text-muted-foreground mb-6">
              Gặp gỡ những nhà phát triển đã cùng nhau tạo nên vũ trụ RiO - nơi mỗi thành viên là một ngôi sao tỏa sáng với tài năng riêng biệt.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {team.map((member, index) => (
                <motion.div
                  key={index}
                  className="text-center p-4 rounded-xl bg-gradient-to-br from-accent/5 to-secondary/5 border border-accent/20"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                >
                  <div className="w-16 h-16 mx-auto mb-3 rounded-full overflow-hidden border-2 border-accent/30">
                    <img 
                      src={member.avatar} 
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h4 className="font-medium text-foreground text-sm">{member.name}</h4>
                  <p className="text-xs text-accent">{member.role}</p>
                  <p className="text-xs text-muted-foreground mt-1">ID: {member.studentID}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Stats Section */}
          <motion.div
            className="grid grid-cols-3 gap-4 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
          >
            {[
              { number: '10K+', label: 'Gia đình' },
              { number: '50K+', label: 'Thành viên' },
              { number: '100K+', label: 'Kết nối' },
            ].map((stat, index) => (
              <div
                key={index}
                className="floating-content rounded-2xl p-6 text-center cosmic-glow-hover backdrop-blur-cosmic"
              >
                <div className="text-3xl font-bold cosmic-gradient-text mb-1">{stat.number}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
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

export default AboutPage;
