import React, { useEffect, useMemo, useState } from 'react';
import Header from 'components/ui/Header';
import Footer from 'components/ui/Footer';
import { useLocation, useNavigate } from 'react-router-dom';
import { getFamilies } from 'services/familyService';
import ConfessionEmotionalPlanets from './components/ConfessionEmotionalPlanets';

const ConfessionPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const searchParams = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );

  const familyIdFromQuery = searchParams.get('familyId');

  useEffect(() => {
    const fetchFamilies = async () => {
      setLoading(true);
      try {
        const data = await getFamilies();
        setFamilies(Array.isArray(data) ? data : []);
        setError(null);
      } catch (err) {
        console.error('Failed to load families for confession:', err);
        setFamilies([]);
        setError('Không thể tải danh sách cây gia phả.');
      } finally {
        setLoading(false);
      }
    };

    fetchFamilies();
  }, []);

  const handleSelectFamily = (id) => {
    navigate(`/confessions?familyId=${id}`);
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-16">
          <p className="text-muted-foreground">Đang tải danh sách cây gia phả...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      );
    }

    if (!families.length) {
      return (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <p className="text-lg text-muted-foreground text-center">
            Bạn chưa tham gia cây gia phả nào.
          </p>
          <p className="text-sm text-muted-foreground/80 text-center max-w-md">
            Hãy tạo hoặc tham gia một cây gia phả để sử dụng chức năng tâm sự này.
          </p>
        </div>
      );
    }

    // Nếu có familyId trên URL và nằm trong danh sách, render luôn planets
    if (familyIdFromQuery) {
      const exist = families.find((f) => String(f.id) === String(familyIdFromQuery));
      if (exist) {
        return <ConfessionEmotionalPlanets familyId={familyIdFromQuery} />;
      }
    }

    // Không có familyId hoặc familyId không hợp lệ => hiển thị danh sách chọn family
    return (
      <div className="flex items-center justify-center px-6 py-16">
        <div className="max-w-3xl w-full text-center">
          <h1 className="text-xl md:text-2xl font-semibold text-foreground mb-2">
            Danh sách các cây đang tham gia
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            Chọn một cây gia phả để xem và gửi những hành tinh cảm xúc.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            {families.map((family) => (
              <button
                key={family.id}
                onClick={() => handleSelectFamily(family.id)}
                className="px-6 py-3 rounded-2xl border border-accent/40 bg-background/40 hover:bg-accent/10 hover:border-accent/80 transition-colors flex flex-col items-center min-w-[120px]"
              >
                <span className="text-sm font-medium text-foreground mb-1">
                  {family.name || 'Chưa đặt tên'}
                </span>
                {family.code && (
                  <span className="text-xs text-muted-foreground">#{family.code}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen text-foreground relative overflow-x-hidden flex flex-col">
      <Header />
      <main className="flex-1 relative z-10 flex flex-col">{renderContent()}</main>
      <Footer />
    </div>
  );
};

export default ConfessionPage;
