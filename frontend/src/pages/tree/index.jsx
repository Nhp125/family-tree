import React, { useEffect } from "react";
import Header from "../../components/ui/Header";
import Footer from "../../components/ui/Footer";
import TreeViewer from "./components/treeViewer";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { getCurrentFamilyId, setCurrentFamilyId, getFamilies } from "../../services/familyService";

const TreePage = ({ hideActions = false }) => {
  const [currentFamilyId, setCurrentFamilyIdState] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();

  useEffect(() => {
    document.title = 'RiO Universe - Cây gia phả';
    
    const initializeTree = async () => {
      // Nếu có id trên URL thì set luôn
      if (params.id) {
        setCurrentFamilyId(params.id);
        setCurrentFamilyIdState(params.id);
        setLoading(false);
        return;
      }
      
      // Nếu đang ở trang explore, không cần redirect
      if (!hideActions) {
        setLoading(false);
        return;
      }
      
      // Cho trang /family-tree (không có id): kiểm tra số lượng family
      try {
        const families = await getFamilies();
        
        if (families && families.length === 1) {
          // Có đúng 1 family → vào thẳng cây đó
          const familyId = families[0].id;
          setCurrentFamilyId(familyId);
          setCurrentFamilyIdState(familyId);
          navigate(`/family-tree/${familyId}`, { replace: true });
        } else {
          // Có 0 hoặc 2+ families → vào trang explore để chọn/tạo
          navigate('/explore', { replace: true });
        }
      } catch (error) {
        console.error('Failed to fetch families:', error);
        navigate('/explore', { replace: true });
      } finally {
        setLoading(false);
      }
    };
    
    initializeTree();
  }, [params.id, hideActions, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <Header />

      {/* Main content */}
      <main className="flex-1 px-6 py-6">
        {/* Force remount TreeViewer when familyId hoặc pathname đổi để motion luôn chạy */}
        {/* Dùng location.key để force remount khi chuyển route (SPA) */}
        <TreeViewer key={location.key || location.pathname} treeId={currentFamilyId} showActions={!hideActions} />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default TreePage;

