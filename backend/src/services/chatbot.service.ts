import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Rule-based Q&A for common questions
const FAQ_RULES = [
    {
        keywords: ['đăng ký', 'tạo tài khoản', 'sign up', 'register', 'đăng kí'],
        answer: '📝 **Cách đăng ký:**\n1. Click nút "Đăng ký" ở trang chủ\n2. Nhập email, mật khẩu và tên\n3. Click "Tạo tài khoản"\n4. Hoặc đăng ký nhanh bằng Google'
    },
    {
        keywords: ['tạo cây', 'tạo gia phả', 'tạo family', 'thêm gia đình', 'cây mới'],
        answer: '🌳 **Cách tạo cây gia phả:**\n1. Vào trang "Cây gia phả"\n2. Click "Tạo cây"\n3. Nhập tên họ và mô tả\n4. Bạn sẽ trở thành Admin với toàn quyền quản lý cây này'
    },
    {
        keywords: ['gia nhập', 'tham gia cây', 'join', 'vào cây', 'mã gia đình'],
        answer: '✉️ **Cách gia nhập cây gia phả:**\n1. Nhận mã 4 chữ số từ Admin\n2. Vào "Cây gia phả" → "Gia nhập cây"\n3. Nhập mã và gửi yêu cầu\n4. Chờ Admin duyệt\n\n💡 Nếu Admin đã tạo sẵn node cho bạn, hệ thống sẽ tự động liên kết!'
    },
    {
        keywords: ['cây mặc định', 'set default', 'chọn cây', 'đổi cây'],
        answer: '🎯 **Đặt cây mặc định:**\nChuột phải vào cây bạn muốn → Chọn "Đặt làm mặc định"\n\nCây mặc định sẽ hiển thị ở trang Thành viên, Thành tích, Sự kiện.'
    },
    {
        keywords: ['thêm thành viên', 'add member', 'thêm người', 'tạo node'],
        answer: '👥 **Cách thêm thành viên:**\n1. Click vào thẻ thành viên trong cây\n2. Chọn "Thêm con" hoặc "Thêm vợ/chồng"\n3. Điền thông tin và lưu\n\n⚠️ **Lưu ý:**\n- Admin: Thêm trực tiếp\n- Member: Cần Admin duyệt'
    },
    {
        keywords: ['xem thông tin', 'chi tiết', 'profile', 'avatar', 'thẻ thành viên'],
        answer: '🔍 **Xem thông tin thành viên:**\n- Click vào **avatar** → Xem chi tiết đầy đủ\n- Click vào **thẻ** → Menu hành động (Thêm/Sửa/Xóa)'
    },
    {
        keywords: ['admin', 'quyền', 'member', 'phân quyền', 'toàn quyền', 'duyệt'],
        answer: `👑 **Phân quyền:**

**Admin** (người tạo cây):
- Toàn quyền với mọi thứ trong cây

**Member** (người gia nhập):
- ✅ **Toàn quyền:** Thành tích, Tâm sự, Sự kiện
- ⚠️ **Cần Admin duyệt:** Thêm/Sửa/Xóa thành viên, Gia nhập cây

💡 Admin có thể chuyển quyền cho người khác.`
    },
    {
        keywords: ['smart link', 'tự động link', 'liên kết', 'node sẵn'],
        answer: '� **Smart Link:**\nKhi người dùng mới gia nhập mà Admin đã tạo sẵn node cho họ, hệ thống sẽ tự động đề xuất liên kết!\n\nAdmin chỉ cần xác nhận là xong.'
    },
    {
        keywords: ['trang thành viên', 'thống kê', 'lọc', 'báo cáo', 'members'],
        answer: '📊 **Trang Thành viên:**\n- Thống kê toàn bộ thành viên của cây mặc định\n- Bộ lọc: Tên, đời, giới tính, hôn nhân\n- Báo cáo: Tăng/giảm thành viên theo năm (Từ năm... Đến năm...)'
    },
    {
        keywords: ['thành tích', 'achievement', 'khen ngợi', 'cá nhân', 'tập thể'],
        answer: '🏆 **Trang Thành tích:**\n- Thống kê thành tích cá nhân & tập thể\n- Bộ lọc: Tên, loại, đời thứ, năm\n- Tính năng: Lưu ảnh, status, thả tim như bài post\n\n✅ **Member có toàn quyền** thêm/sửa/xóa thành tích (không cần Admin duyệt)\n\n💡 Thống kê loại thành tích và số lượng theo năm!'
    },
    {
        keywords: ['sự kiện', 'event', 'nhắc nhở', 'sinh nhật', 'lịch'],
        answer: '📅 **Trang Sự kiện:**\n- Chia sẻ sự kiện chung trong dòng họ\n- Tạo nhắc nhở tự động\n- Thông báo sinh nhật thành viên\n\n✅ **Member có toàn quyền** tạo/sửa/xóa sự kiện (không cần Admin duyệt)\n\n🎂 Hệ thống tự động nhắc sinh nhật!'
    },
    {
        keywords: ['tâm sự', 'confession', 'chia sẻ', 'ẩn danh'],
        answer: '💭 **Trang Tâm sự:**\n- Chia sẻ tâm tư với dòng họ\n- Chế độ: Ẩn danh hoặc Công khai\n\n✅ **Member có toàn quyền** đăng tâm sự (không cần Admin duyệt)\n\n🔒 Không gian riêng tư, thân mật'
    },
    {
        keywords: ['thông báo', 'notification', 'chuông', 'nhắc nhở'],
        answer: '🔔 **Hệ thống thông báo:**\nCập nhật liên tục về:\n- Sự kiện mới\n- Thành tích mới\n- Yêu cầu gia nhập\n- Thay đổi thông tin thành viên\n- Sinh nhật sắp tới'
    },
    {
        keywords: ['xuất pdf', 'export', 'in', 'tải về', 'download'],
        answer: '📄 **Xuất PDF cây gia phả:**\nBạn hoàn toàn có thể xuất cây gia phả ra file PDF để lưu trữ hoặc in ấn!\n\n1. Vào trang "Cây gia phả"\n2. Tìm nút "Export PDF" (ở góc trên bên phải màn hình)\n\nNhấn tải về.'
    },
    {
        keywords: ['rio', 'nhân vật', 'hành trình', 'câu chuyện'],
        answer: '🌟 **RiO\'s Journey:**\nĐây không chỉ là trang web gia phả thông thường!\n\nRiO dẫn dắt bạn qua hành trình khám phá:\n- Bản thân\n- Người xung quanh\n- Những người đã qua đời\n\nMột trải nghiệm đầy cảm xúc và ý nghĩa.'
    },
    {
        keywords: ['đổi mật khẩu', 'change password', 'quên mật khẩu', 'reset'],
        answer: '🔐 **Đổi mật khẩu:**\n1. Vào "Hồ sơ cá nhân"\n2. Click "Đổi mật khẩu"\n3. Nhập mật khẩu cũ và mới\n4. Lưu thay đổi'
    },
    {
        keywords: ['xóa', 'delete', 'remove', 'gỡ'],
        answer: '🗑️ **Xóa thành viên/sự kiện:**\n- **Admin:** Xóa trực tiếp\n- **Member:** Gửi yêu cầu xóa, chờ Admin duyệt\n\n⚠️ Lưu ý: Xóa thành viên ảnh hưởng đến cấu trúc cây!'
    },
    {
        keywords: ['chức năng', 'features', 'làm gì', 'có gì'],
        answer: '✨ **Các chức năng chính:**\n🌳 Quản lý cây gia phả (Tạo/Gia nhập)\n👥 Thêm/sửa thành viên (Smart Link)\n� Thống kê & báo cáo\n🏆 Ghi nhận thành tích\n� Sự kiện & nhắc nhở\n�💭 Tâm sự gia đình\n🔔 Thông báo thông minh\n� Xuất PDF (sắp có)'
    }
];

class ChatbotService {
    /**
     * Check if question matches any FAQ rule
     */
    private checkFAQ(question: string): string | null {
        const lowerQuestion = question.toLowerCase();

        for (const rule of FAQ_RULES) {
            if (rule.keywords.some(keyword => lowerQuestion.includes(keyword))) {
                return rule.answer;
            }
        }

        return null;
    }

    /**
     * Get AI response from Gemini with FAQ context
     */
    private async getAIResponse(question: string): Promise<string> {
        try {
            const systemPrompt = `Bạn là trợ lý ảo của ứng dụng "Cây Gia Phả" - RiO's Journey.

NHIỆM VỤ:
Trả lời câu hỏi người dùng dựa trên CƠ SỞ DỮ LIỆU (FAQ) dưới đây.

QUY TẮC:
1. Giọng điệu: Thân thiện, ngắn gọn, dùng emoji sinh động.
2. Nếu thông tin có trong FAQ: Hãy diễn đạt lại câu trả lời cho tự nhiên (đừng copy paste y nguyên).
3. Nếu thông tin KHÔNG có trong FAQ: Hãy xin lỗi và gợi ý liên hệ Admin, đừng tự bịa ra tính năng không có.
4. Trả lời bằng Tiếng Việt, tối đa 200 từ.

--- CƠ SỞ DỮ LIỆU FAQ (JSON) ---
${JSON.stringify(FAQ_RULES, null, 2)}
--------------------------------`;

            const model = genAI.getGenerativeModel({
                model: 'gemini-2.5-flash'
            });

            const result = await model.generateContent([
                systemPrompt,
                `\nCâu hỏi: ${question}`
            ]);

            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error('Gemini API error:', error);
            throw new Error('Không thể kết nối với AI. Vui lòng thử lại sau.');
        }
    }

    /**
     * Main chat function - prioritize AI for better understanding
     */
    async chat(question: string): Promise<{ answer: string; source: 'faq' | 'ai' }> {
        // Try AI first for intelligent responses
        try {
            const aiAnswer = await this.getAIResponse(question);
            return {
                answer: aiAnswer,
                source: 'ai'
            };
        } catch (error) {
            console.error('AI failed, trying FAQ fallback:', error);

            // Fallback to FAQ if AI fails
            const faqAnswer = this.checkFAQ(question);
            if (faqAnswer) {
                return {
                    answer: faqAnswer,
                    source: 'faq'
                };
            }

            // Final fallback message
            return {
                answer: '🤔 Xin lỗi, tôi chưa có câu trả lời cho câu hỏi này.\n\nBạn có thể thử hỏi về:\n- Cách tạo/gia nhập cây gia phả\n- Thêm thành viên\n- Thành tích, sự kiện, tâm sự\n- Hệ thống thông báo\n\nHoặc liên hệ Admin để được hỗ trợ!',
                source: 'faq'
            };
        }
    }

    /**
     * Get quick question suggestions
     */
    getQuickQuestions(): string[] {
        return [
            'Làm sao để tạo cây gia phả?',
            'Cách gia nhập cây?',
            'Smart Link là gì?',
            'Phân biệt Admin và Member?',
            'Thêm thành tích có cần duyệt không?',
            'RiO\'s Journey là gì?',
            'Trang Thành viên có gì?',
            'Xuất PDF cây gia phả được không?'
        ];
    }
}

export default new ChatbotService();
