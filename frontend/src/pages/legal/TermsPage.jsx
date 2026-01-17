import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Footer from '../../components/ui/Footer';
import ScrollToTopButton from '../../components/ui/ScrollToTopButton';
import { FileText, Shield, Users, AlertTriangle, Scale, Mail } from 'lucide-react';

const TermsPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    document.title = 'Điều khoản sử dụng - RiO Universe';
    window.scrollTo(0, 0);
    
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  const sections = [
    {
      icon: FileText,
      title: '1. Giới thiệu',
      content: `Chào mừng bạn đến với RiO Universe ("Dịch vụ"). Bằng việc truy cập và sử dụng dịch vụ của chúng tôi, bạn đồng ý tuân thủ các điều khoản và điều kiện được quy định dưới đây.

RiO Universe là nền tảng quản lý cây gia phả trực tuyến, cho phép người dùng tạo, quản lý và chia sẻ thông tin gia đình một cách an toàn và tiện lợi.`
    },
    {
      icon: Users,
      title: '2. Tài khoản người dùng',
      content: `• Bạn phải từ 13 tuổi trở lên để sử dụng dịch vụ.
• Bạn chịu trách nhiệm bảo mật thông tin đăng nhập của mình.
• Mỗi người dùng chỉ được phép sở hữu một tài khoản.
• Bạn đồng ý cung cấp thông tin chính xác và cập nhật khi đăng ký.
• Chúng tôi có quyền đình chỉ hoặc xóa tài khoản vi phạm điều khoản.`
    },
    {
      icon: Shield,
      title: '3. Quyền và nghĩa vụ',
      content: `Quyền của bạn:
• Tạo và quản lý cây gia phả của riêng mình.
• Mời thành viên gia đình tham gia cây gia phả.
• Chia sẻ thành tích và sự kiện gia đình.
• Yêu cầu xóa tài khoản và dữ liệu cá nhân.

Nghĩa vụ của bạn:
• Không sử dụng dịch vụ cho mục đích bất hợp pháp.
• Tôn trọng quyền riêng tư của các thành viên khác.
• Không chia sẻ nội dung vi phạm pháp luật hoặc đạo đức.`
    },
    {
      icon: AlertTriangle,
      title: '4. Giới hạn trách nhiệm',
      content: `• Dịch vụ được cung cấp "nguyên trạng" và "sẵn có".
• Chúng tôi không đảm bảo dịch vụ hoạt động liên tục không gián đoạn.
• Chúng tôi không chịu trách nhiệm về mất mát dữ liệu do sự cố kỹ thuật.
• Người dùng tự chịu trách nhiệm về nội dung họ đăng tải.
• Chúng tôi có quyền thay đổi hoặc ngừng dịch vụ với thông báo trước.`
    },
    {
      icon: Scale,
      title: '5. Sở hữu trí tuệ',
      content: `• Nội dung và giao diện của RiO Universe thuộc sở hữu của chúng tôi.
• Bạn giữ quyền sở hữu nội dung và dữ liệu gia đình bạn tạo ra.
• Bạn cấp cho chúng tôi quyền sử dụng nội dung để cung cấp dịch vụ.
• Nghiêm cấm sao chép, phân phối trái phép nội dung của dịch vụ.`
    },
    {
      icon: Mail,
      title: '6. Liên hệ',
      content: `Nếu bạn có bất kỳ câu hỏi nào về các điều khoản này, vui lòng liên hệ:

Email: support@riouniverse.com
Địa chỉ: TP. Hồ Chí Minh, Việt Nam

Điều khoản này được cập nhật lần cuối vào ngày 18/01/2026.`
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
              <FileText className="w-8 h-8 text-accent" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold cosmic-gradient-text mb-4">
              Điều khoản sử dụng
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Vui lòng đọc kỹ các điều khoản dưới đây trước khi sử dụng dịch vụ RiO Universe
            </p>
          </motion.div>

          {/* Content Sections */}
          <div className="space-y-6">
            {sections.map((section, index) => (
              <motion.div
                key={index}
                className="floating-content rounded-2xl p-6 cosmic-glow-hover backdrop-blur-cosmic"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-accent/20 to-secondary/20 flex items-center justify-center border border-accent/30">
                    <section.icon className="w-5 h-5 text-accent" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-foreground mb-3">
                      {section.title}
                    </h2>
                    <div className="text-muted-foreground leading-relaxed whitespace-pre-line">
                      {section.content}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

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

export default TermsPage;
