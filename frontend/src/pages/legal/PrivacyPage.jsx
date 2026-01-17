import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Footer from '../../components/ui/Footer';
import ScrollToTopButton from '../../components/ui/ScrollToTopButton';
import { Shield, Eye, Lock, Database, UserCheck, Bell, Mail } from 'lucide-react';

const PrivacyPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    document.title = 'Chính sách bảo mật - RiO Universe';
    window.scrollTo(0, 0);
    
    return () => {
      document.documentElement.style.scrollBehavior = 'auto';
    };
  }, []);

  const sections = [
    {
      icon: Eye,
      title: '1. Thông tin chúng tôi thu thập',
      content: `Chúng tôi thu thập các loại thông tin sau:

Thông tin cá nhân:
• Họ tên, email, số điện thoại khi đăng ký tài khoản.
• Thông tin gia đình bạn nhập vào cây gia phả.
• Ảnh đại diện và hình ảnh bạn tải lên.

Thông tin tự động:
• Địa chỉ IP và thông tin thiết bị.
• Cookie và dữ liệu sử dụng dịch vụ.
• Thời gian và tần suất sử dụng.`
    },
    {
      icon: Lock,
      title: '2. Cách chúng tôi sử dụng thông tin',
      content: `Thông tin của bạn được sử dụng để:
• Cung cấp và cải thiện dịch vụ RiO Universe.
• Xác thực và bảo mật tài khoản của bạn.
• Gửi thông báo quan trọng về dịch vụ.
• Hỗ trợ khách hàng khi cần thiết.
• Phân tích để cải thiện trải nghiệm người dùng.

Chúng tôi KHÔNG bán hoặc cho thuê thông tin cá nhân của bạn cho bên thứ ba.`
    },
    {
      icon: Database,
      title: '3. Bảo mật dữ liệu',
      content: `Chúng tôi cam kết bảo vệ dữ liệu của bạn bằng:
• Mã hóa SSL/TLS cho tất cả dữ liệu truyền tải.
• Mã hóa mật khẩu bằng thuật toán bcrypt.
• Lưu trữ dữ liệu trên máy chủ bảo mật.
• Kiểm tra bảo mật định kỳ.
• Giới hạn quyền truy cập dữ liệu cho nhân viên.

Tuy nhiên, không có hệ thống nào an toàn 100%. Bạn nên bảo vệ thông tin đăng nhập của mình.`
    },
    {
      icon: UserCheck,
      title: '4. Quyền của bạn',
      content: `Bạn có các quyền sau đối với dữ liệu cá nhân:
• Quyền truy cập: Xem thông tin chúng tôi lưu trữ về bạn.
• Quyền chỉnh sửa: Cập nhật thông tin cá nhân của bạn.
• Quyền xóa: Yêu cầu xóa tài khoản và dữ liệu.
• Quyền di chuyển: Yêu cầu xuất dữ liệu của bạn.
• Quyền từ chối: Không nhận email tiếp thị.

Để thực hiện các quyền này, vui lòng liên hệ với chúng tôi qua email.`
    },
    {
      icon: Bell,
      title: '5. Cookie và theo dõi',
      content: `Chúng tôi sử dụng cookie để:
• Duy trì phiên đăng nhập của bạn.
• Ghi nhớ tùy chọn và cài đặt.
• Phân tích cách bạn sử dụng dịch vụ.

Các loại cookie:
• Cookie cần thiết: Bắt buộc để dịch vụ hoạt động.
• Cookie phân tích: Giúp cải thiện dịch vụ.
• Cookie tùy chọn: Lưu cài đặt của bạn.

Bạn có thể tắt cookie trong trình duyệt, nhưng một số tính năng có thể không hoạt động.`
    },
    {
      icon: Mail,
      title: '6. Liên hệ',
      content: `Nếu bạn có câu hỏi về chính sách bảo mật này, vui lòng liên hệ:

Email: privacy@riouniverse.com
Email hỗ trợ: support@riouniverse.com
Địa chỉ: TP. Hồ Chí Minh, Việt Nam

Chính sách này được cập nhật lần cuối vào ngày 18/01/2026.
Chúng tôi có thể cập nhật chính sách này theo thời gian và sẽ thông báo cho bạn về các thay đổi quan trọng.`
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
              <Shield className="w-8 h-8 text-accent" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold cosmic-gradient-text mb-4">
              Chính sách bảo mật
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Chúng tôi cam kết bảo vệ quyền riêng tư và dữ liệu cá nhân của bạn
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

export default PrivacyPage;
