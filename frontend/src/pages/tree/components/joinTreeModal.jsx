import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { joinFamilyByCode, setCurrentFamilyId } from "../../../services/familyService";

const JoinTreeModal = ({ onClose, onJoined }) => {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = async () => {
    const trimmed = code.trim();
    if (!trimmed) return alert('Nhập mã của cây');
    setIsLoading(true);
    try {
      const memberId = localStorage.getItem('memberId');
      if (!memberId) throw new Error('Chưa đăng nhập');
      await axios.post(`/api/families/${trimmed}/member-requests`, {
        memberId,
        type: "ADD"
      });
      alert("Admin của cây đang xem xét yêu cầu gia nhập của bạn, vui lòng kiểm tra thông báo thường xuyên");
      onClose();
    } catch (err) {
      if (err?.response?.status === 404) {
        alert("Cây không tồn tại. Vui lòng kiểm tra lại.");
      } else {
        console.error('Join family error', err);
        alert(err.message || 'Gia nhập thất bại');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center">
      <div className="bg-black/30 backdrop-blur-md border border-accent/30 rounded-2xl w-[420px] p-6">
        <h3 className="text-xl font-bold mb-4 text-white">Gia nhập cây</h3>

        <input
          className="w-full mb-4 p-4 rounded-lg bg-transparent border border-accent/20 text-white placeholder:text-white/60"
          placeholder="Nhập mã của cây"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />

        <div className="mt-4 flex justify-center">
          <button onClick={handleJoin} disabled={isLoading} className="bg-gradient-to-r from-secondary to-accent text-white px-6 py-3 rounded-full font-semibold shadow-lg">
            {isLoading ? 'Đang gửi...' : 'Gia nhập cây'}
          </button>
        </div>

        <button onClick={onClose} className="absolute top-6 right-6 text-white/70">✕</button>
      </div>
    </div>
  );
};

export default JoinTreeModal;
