import { useState } from 'react';
import { User, Award, Users, Home, ArrowLeft } from 'lucide-react';
import MemberCard from '../pages/members/components/MemberCard.jsx';

export default function Profile() {
  const [tab, setTab] = useState('overview');

  // Fake data (bạn sẽ thay bằng API sau)
  const profile = {
    gender: 'female',
    spouse: {
      id: 1,
      name: 'Nguyễn Văn Nam',
      gender: 'male',
      birthYear: 1940,
      deathYear: 2010,
      generation: 1,
      hometown: 'Hà Nội',
    },
    children: [
      {
        id: 2,
        name: 'Nguyễn Văn Nam',
        gender: 'male',
        birthYear: 1980,
        generation: 3,
        hometown: 'Hà Nội',
      },
      {
        id: 3,
        name: 'Nguyễn Văn Nam',
        gender: 'male',
        birthYear: 1984,
        generation: 3,
        hometown: 'Hà Nội',
      },
    ],
    funeral: {
      deathDate: '01/01/2025',
      age: 39,
      reason: 'Tai nạn',
      location: 'Nhà tang lễ số 1',
    },
  };

  return (
    <div className="min-h-screen bg-[#07060D] text-white p-6 flex justify-center">
      <div className="w-full max-w-5xl rounded-3xl bg-white/2 border border-white/10 p-8 backdrop-blur-xl relative">
        {/* Cosmic lights */}
        <div className="absolute top-10 right-20 w-40 h-40 bg-purple-500/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-10 left-10 w-52 h-52 bg-blue-500/20 blur-[150px] rounded-full" />

        {/* Back button (top-left, full screen) */}
        <button
          onClick={() => window.history.back()}
          className="fixed top-6 right-6 z-50 p-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 hover:scale-105 transition"
        >
          <ArrowLeft size={20} />
        </button>

        {/* Header */}
        <div className="flex gap-6 items-center relative z-10">
          <img
            src="https://i.imgur.com/0y8Ftya.jpeg"
            alt="avatar"
            className="w-24 h-24 rounded-full object-cover border-2 border-purple-400"
          />

          <div>
            <h1 className="text-2xl font-semibold">Võ Ngọc Diễm</h1>
            <p className="text-sm text-white/70 flex items-center gap-2 mt-1">
              1986 - nay • Đời 2 • <span className="text-[#F9A9D4]">39 tuổi</span>
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-10 mt-8 border-b border-white/10 pb-4 text-sm">
          <button
            onClick={() => setTab('overview')}
            className="flex items-center gap-2"
            style={{ color: tab === 'overview' ? '#F9A9D4' : '#ffffff90' }}
          >
            <User size={25} /> Tổng quan
          </button>

          <button
            onClick={() => setTab('achievement')}
            className="flex items-center gap-2"
            style={{ color: tab === 'achievement' ? '#F9A9D4' : '#ffffff90' }}
          >
            <Award size={25} /> Thành tựu
          </button>

          <button
            onClick={() => setTab('family')}
            className="flex items-center gap-2"
            style={{ color: tab === 'family' ? '#F9A9D4' : '#ffffff90' }}
          >
            <Users size={25} /> Gia đình
          </button>

          <button
            onClick={() => setTab('funeral')}
            className="flex items-center gap-2"
            style={{ color: tab === 'funeral' ? '#F9A9D4' : '#ffffff90' }}
          >
            <Home size={25} /> Mai táng
          </button>
        </div>

        {/* --- OVERVIEW TAB --- */}
        {tab === 'overview' && (
          <>
            {/* Biography */}
            <div className="mt-6 p-4 rounded-xl bg-white/2 border border-white/10">
              <h2 className="font-medium mb-2" style={{ color: '#F9A9D4' }}>
                Tiểu sử
              </h2>
              <p className="text-white/80 leading-relaxed text-sm">
                Là người sống giàu tình cảm, luôn đặt gia đình lên hàng đầu. Thích chăm sóc nhà cửa,
                yêu những điều bình yên và giản dị.
              </p>
            </div>

            {/* Personal Info + Family Info */}
            <div className="mt-6 p-4 rounded-xl bg-white/2 border border-white/10 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Personal */}
              <div>
                <h3 className="font-medium mb-3" style={{ color: '#F9A9D4' }}>
                  Thông tin cá nhân
                </h3>
                <div className="space-y-2 text-sm">
                  <Info label="Tên khai sinh" value="Võ Ngọc Diễm" />
                  <Info label="Giới tính" value="Nữ" />
                  <Info label="Ngày sinh" value="01/01/1986" />
                  <Info label="Quê quán" value="Hà Nội" />
                  <Info label="Địa chỉ" value="123, đường 1, phường Thủ Đức, TPHCM" />
                  <Info label="Nghề nghiệp" value="Giáo viên" />
                  <Info label="Tình trạng" value="Đã kết hôn" />
                </div>
              </div>

              {/* Family */}
              <div>
                <h3 className="font-medium mb-3" style={{ color: '#F9A9D4' }}>
                  Gia đình
                </h3>
                <div className="space-y-2 text-sm">
                  <Info label="Cha" value="Võ Văn Nam" />
                  <Info label="Mẹ" value="Nguyễn Thị Nga" />
                  <Info label="Con thứ" value="2" />
                </div>
              </div>
            </div>
          </>
        )}

        {/* --- ACHIEVEMENT TAB --- */}
        {tab === 'achievement' && (
          <div className="mt-6 space-y-4">
            <Achievement
              title="Giải thưởng Giáo viên dạy giỏi cấp Thành phố"
              description="Giải thưởng minh chứng cho nỗ lực trong sự nghiệp."
              year="2020"
            />
            <Achievement
              title="Huy chương Bạc Olympic 30/04 môn Ngữ Văn"
              description="Một kỷ niệm đáng nhớ thời học sinh."
              year="2005"
            />
            <Achievement
              title="Đậu vào lớp 10 trường chuyên"
              description="Dấu mốc quan trọng mở ra hành trình mới."
              year="2003"
            />
          </div>
        )}

        {/* --- FAMILY TAB --- */}
        {tab === 'family' && (
          <div className="mt-8 space-y-10">
            {/* Spouse */}
            <section className="p-6 rounded-2xl border border-white/10 bg-white/2 backdrop-blur-md">
              <h2 className="text-lg font-semibold text-[#F9A9D4] mb-4">
                {profile.gender === 'female' ? 'Chồng' : 'Vợ'}
              </h2>

              {profile?.spouse ? (
                <div className="max-w-md">
                  <MemberCard member={profile.spouse} />
                </div>
              ) : (
                <p className="text-white/50 text-sm">Chưa có thông tin</p>
              )}
            </section>

            {/* Children */}
            <section className="p-6 rounded-2xl border border-white/10 bg-white/2 backdrop-blur-md">
              <h2 className="text-lg font-semibold text-[#F9A9D4] mb-4">Con</h2>

              {profile.children.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {profile.children.map((child) => (
                    <MemberCard key={child.id} member={child} />
                  ))}
                </div>
              ) : (
                <p className="text-white/50 text-sm">Chưa có thông tin</p>
              )}
            </section>
          </div>
        )}
        {/* --- FUNERAL TAB --- */}
        {tab === 'funeral' && (
          <div className="mt-8">
            <section className="p-6 rounded-2xl border border-white/10 bg-white/2 backdrop-blur-md">
              <h2 className="text-lg font-semibold text-[#F9A9D4] mb-6">Thông tin mai táng</h2>

              <div className="space-y-3 text-sm">
                <FuneralInfo label="Ngày mất" value={profile.funeral.deathDate} />
                <FuneralInfo label="Hưởng dương" value={`${profile.funeral.age} tuổi`} />
                <FuneralInfo label="Nguyên nhân" value={profile.funeral.reason} />
                <FuneralInfo label="Địa điểm mai táng" value={profile.funeral.location} />
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

/* --- COMPONENTS --- */

function Info({ label, value }) {
  return (
    <div className="flex justify-between pb-1">
      <span className="text-white/60">{label}:</span>
      <span className="text-white font-medium">{value}</span>
    </div>
  );
}

function Achievement({ title, description, year }) {
  return (
    <div className="p-4 rounded-xl border border-white/10 bg-white/2 hover:bg-white/10 transition relative">
      <div className="text-[15px] font-semibold text-white mb-1">{title}</div>
      <div className="text-white/70 text-sm leading-relaxed pr-12">{description}</div>
      <span className="absolute top-4 right-4 text-white/50 text-sm">{year}</span>
    </div>
  );
}

function FuneralInfo({ label, value }) {
  return (
    <div className="grid grid-cols-2 max-w-[380px] mx-auto py-1">
      <span className="text-white/60 text-left">{label}:</span>
      <span className="text-white font-medium text-right">{value}</span>
    </div>
  );
}
