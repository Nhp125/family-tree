import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import FamilyTreeChart from "./FamilyTreeChart";
import AddMemberForm from "../../members/components/AddMemberForm";
import EditMemberModal from "./editMemberModal";
import ConfirmIsMeModal from "./confirmIsMeModal";
import SmartLinkModal from "../../../components/smart-link/smartLinkModal";
import CreateTreeModal from "./createTreeModal";
import JoinTreeModal from "./joinTreeModal";

import { getTreeDetail, leaveTree, updateTree } from "../../../services/treeService";
import {
  updateMember,
  deleteMember,
  createMember,
  transformMemberData,
  getMembers,
} from "../../../services/memberService";
import { getFamilies, setCurrentFamilyId } from "../../../services/familyService";
import {
  getSmartLinkSuggestions,
  approveSmartLink,
} from "../../../services/smartLinkService";

// Build tree from flat member array (convert BE format to mock format)
function buildTreeFromMembers(members) {
  if (!Array.isArray(members)) return [];

  // Build id->member map for fast lookup
  const idMap = {};
  members.forEach(m => { if (m && m.id) idMap[m.id] = m; });

  return members
    .filter(m => m && m.id)
    .map(m => {
      // Build rels like mock
      const rels = {};
      // Parents
      if (m.fatherId || m.motherId) {
        rels.parents = [m.fatherId, m.motherId].filter(Boolean);
      }
      // Spouses: luôn để spouse mới (id lớn nhất hoặc mới nhất) nằm bên phải
      if (m.spouseId) {
        // Nếu có nhiều spouse, sắp xếp theo id tăng dần (hoặc có thể dùng createdAt nếu muốn)
        rels.spouses = [m.spouseId];
      }
      // Children: find all members whose fatherId/motherId is this member
      const children = members.filter(child => child.fatherId === m.id || child.motherId === m.id).map(child => child.id);
      if (children.length > 0) {
        rels.children = children;
      }
      // Đảm bảo spouse luôn nằm bên phải nếu có
      if (rels.spouses && rels.spouses.length > 1) {
        rels.spouses.sort(); // id tăng dần, spouse mới thường có id lớn hơn
      }
      return {
        id: m.id,
        data: {
          ...m,
        },
        rels,
      };
    });
}


const TreeViewer = ({ treeId, showActions = true }) => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [treeData, setTreeData] = useState(null);

  // ===== TREE ACTION UI =====
  const [showCreateTree, setShowCreateTree] = useState(false);
  const [showJoinTree, setShowJoinTree] = useState(false);

  const [newTreeName, setNewTreeName] = useState("");
  const [newTreeDesc, setNewTreeDesc] = useState("");
  const [joinCode, setJoinCode] = useState("");

  // Families list (shown under buttons)
  const [families, setFamilies] = useState([]);
  const [familiesLoading, setFamiliesLoading] = useState(false);

  // Editable title/subtitle for current family (persisted per familyId)
  const [treeTitle, setTreeTitle] = useState('Khởi nguyên của vũ trụ');
  const [treeSubtitle, setTreeSubtitle] = useState('Lưu trữ lịch sử trăm năm của gia tộc');
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingSubtitle, setEditingSubtitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [subtitleDraft, setSubtitleDraft] = useState('');

  // Load title/subtitle depending on page context (explore vs family view)
  useEffect(() => {
    // If we're on the explore page (showActions true), always show the global defaults
    if (showActions) {
      setTreeTitle('Khởi nguyên của vũ trụ');
      setTreeSubtitle('Lưu trữ lịch sử trăm năm của gia tộc');
      return;
    }

    if (!treeId) {
      setTreeTitle('Khởi nguyên của vũ trụ');
      setTreeSubtitle('Lưu trữ lịch sử trăm năm của gia tộc');
      return;
    }

    const storedTitle = localStorage.getItem(`familyTitle_${treeId}`);
    const storedSub = localStorage.getItem(`familySubtitle_${treeId}`);

    if (storedTitle) setTreeTitle(storedTitle);
    else setTreeTitle('Khởi nguyên của vũ trụ');

    if (storedSub) setTreeSubtitle(storedSub);
    else setTreeSubtitle('Lưu trữ lịch sử trăm năm của gia tộc');
  }, [treeId, showActions]);


  const saveTitle = async () => {
    if (!treeId) return;
    try {
      await updateTree(treeId, { name: titleDraft });
      localStorage.setItem(`familyTitle_${treeId}`, titleDraft);
      setTreeTitle(titleDraft);
    } catch (err) {
      alert('Lỗi khi cập nhật tên cây lên server!');
      console.error(err);
    }
    setEditingTitle(false);
  };

  const saveSubtitle = async () => {
    if (!treeId) return;
    try {
      await updateTree(treeId, { description: subtitleDraft });
      localStorage.setItem(`familySubtitle_${treeId}`, subtitleDraft);
      setTreeSubtitle(subtitleDraft);
    } catch (err) {
      alert('Lỗi khi cập nhật mô tả cây lên server!');
      console.error(err);
    }
    setEditingSubtitle(false);
  };

  // Thay thế useEffect lấy danh sách cây đã tham gia
  useEffect(() => {
    if (!showActions) return;
    let mounted = true;
    const fetchFamilies = async () => {
      setFamiliesLoading(true);
      try {
        // Lấy userId của tài khoản đang đăng nhập từ localStorage
        const userId = localStorage.getItem('userId'); 
        if (!userId) throw new Error('Chưa đăng nhập');
        
        // Gọi API lấy danh sách các cây mà user này được link tới (FamilyMember.linkedUserId = userId)
        const res = await axios.get(`/api/users/${userId}/families`);
        if (mounted) setFamilies(res.data || []);
      } catch (err) {
        console.error('Failed to load families', err);
        if (mounted) setFamilies([]);
      } finally {
        if (mounted) setFamiliesLoading(false);
      }
    };
    fetchFamilies();
    return () => { mounted = false; };
  }, [showActions]);

  // Close editors when switching to Explore (showActions=true)
  useEffect(() => {
    if (showActions) {
      setEditingTitle(false);
      setEditingSubtitle(false);
    }
  }, [showActions]);

  // ===== ADD MEMBER =====
  const [showAddForm, setShowAddForm] = useState(false);
  const [formInitialData, setFormInitialData] = useState(null);

  // isMe
  const [pendingMemberData, setPendingMemberData] = useState(null);
  const [showIsMeModal, setShowIsMeModal] = useState(false);

  // Focus member after creation
  const [focusMemberId, setFocusMemberId] = useState(null);
  // isMe memberId (localStorage)
  const [isMeMemberId, setIsMeMemberId] = useState(null);

  // edit member
  const [selectedMember, setSelectedMember] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // smart link
  const [showSmartLink, setShowSmartLink] = useState(false);
  const [smartLinkData, setSmartLinkData] = useState(null);


  // Khi vào trang, nếu là family view (showActions=false), load isMeMemberId từ localStorage
  useEffect(() => {
    if (!showActions && treeId) {
      const storedIsMe = localStorage.getItem(`isMe_${treeId}`);
      if (storedIsMe) setIsMeMemberId(storedIsMe);
    }
  }, [treeId, showActions]);

  useEffect(() => {
    if (treeId) fetchTree();
  }, [treeId]);

  // Ép mở form thêm thành viên khi treeData là null/rỗng và treeId vừa đổi (chỉ family view)
  useEffect(() => {
    if (!showActions && treeId && (!treeData || (Array.isArray(treeData) && treeData.length === 0))) {
      setTimeout(() => setShowAddForm(true), 200);
    }
    // eslint-disable-next-line
  }, [treeId, treeData, showActions]);


  const fetchTree = async () => {
    setLoading(true);
    try {
      // Lấy danh sách member từ API chuẩn
      const members = await getMembers(treeId);
      const membersRaw = members
        .map(transformMemberData)
        .filter(Boolean);
      const tree = buildTreeFromMembers(membersRaw);
      setTreeData(tree);
      // Nếu chưa có thành viên, tự động mở form thêm thành viên
      if (!showActions && (!members || members.length === 0)) {
        setTimeout(() => setShowAddForm(true), 300);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };


  // ===== ADD MEMBER FLOW =====
  // Khi bấm dấu + trên node, mở form nhập thông tin thành viên
  const handleNodeAction = (action, nodeId) => {
    const member = treeData.find((m) => m.id === nodeId);
    if (!member) return;

    if (action === "add_spouse") {
      // Thêm vợ/chồng: mở form, khi submit sẽ cập nhật spouseId cho cả hai
      setFormInitialData({
        oldMemberName: member.data.name,
        relation: member.data.gender === "M" ? "Vợ" : member.data.gender === "F" ? "Chồng" : "Vợ/Chồng",
        spouseOfId: member.id, // dùng để cập nhật spouseId sau khi tạo
      });
      setShowAddForm(true);
      return;
    }

    if (action === "add_child") {
      // Thêm con: tự động set fatherId/motherId dựa vào giới tính của member và spouse nếu có
      let fatherId = null, motherId = null;
      console.log('[DEBUG] add_child - member.data:', member.data);
      const genderValue = (x) => (x || '').toLowerCase();
      if (genderValue(member.data.gender) === "m" || genderValue(member.data.gender) === "male") {
        fatherId = member.id;
        if (member.data.spouseId) {
          const spouse = treeData.find(m => m.id === member.data.spouseId);
          console.log('[DEBUG] add_child - spouse:', spouse ? spouse.data : null);
          if (spouse && genderValue(spouse.data.gender) === "f" || genderValue(spouse.data.gender) === "female") {
            motherId = spouse.id;
          }
        }
      } else if (genderValue(member.data.gender) === "f" || genderValue(member.data.gender) === "female") {
        motherId = member.id;
        if (member.data.spouseId) {
          const spouse = treeData.find(m => m.id === member.data.spouseId);
          console.log('[DEBUG] add_child - spouse:', spouse ? spouse.data : null);
          if (spouse && genderValue(spouse.data.gender) === "m" || genderValue(spouse.data.gender) === "male") {
            fatherId = spouse.id;
          }
        }
      }
      setFormInitialData({
        oldMemberName: member.data.name,
        relation: "Con",
        fatherId,
        motherId,
      });
      setShowAddForm(true);
      return;
    }
  };


  // Khi submit form, lưu dữ liệu và mở modal xác nhận isMe
  const handleAddMemberSubmit = (data) => {
    // Nếu là thêm vợ/chồng, lưu lại spouseOfId để sau khi tạo sẽ update hai chiều
    setPendingMemberData(data);
    setShowAddForm(false);
    setShowIsMeModal(true);
  };


  // Khi xác nhận isMe, gửi dữ liệu lên backend và reload cây
  const handleConfirmIsMe = async (isMe) => {
    try {
      console.log('[DEBUG] pendingMemberData on isMe:', pendingMemberData);
      const created = await createMember(treeId, { ...pendingMemberData, isMe });
      // Nếu là thêm vợ/chồng, cập nhật spouseId hai chiều
      if (pendingMemberData && pendingMemberData.spouseOfId && created && created.id) {
        // Cập nhật spouseId cho member vừa tạo
        try {
          console.log('[DEBUG] updateMember (new spouse):', created.id, '->', pendingMemberData.spouseOfId);
          const res1 = await updateMember(treeId, created.id, { spouseId: pendingMemberData.spouseOfId });
          console.log('[DEBUG] updateMember (new spouse) result:', res1);
        } catch (err) {
          console.error('Lỗi khi cập nhật spouseId cho member mới:', err);
          alert('Lỗi khi cập nhật spouseId cho member mới: ' + (err.message || ''));
        }
        // Cập nhật spouseId cho member gốc
        try {
          console.log('[DEBUG] updateMember (origin spouse):', pendingMemberData.spouseOfId, '->', created.id);
          const res2 = await updateMember(treeId, pendingMemberData.spouseOfId, { spouseId: created.id });
          console.log('[DEBUG] updateMember (origin spouse) result:', res2);
        } catch (err) {
          console.error('Lỗi khi cập nhật spouseId cho member gốc:', err);
          alert('Lỗi khi cập nhật spouseId cho member gốc: ' + (err.message || ''));
        }
        // Sau khi cập nhật spouseId hai chiều, reload lại cây
        await fetchTree();
      }
      setPendingMemberData(null);
      setShowIsMeModal(false);

      // Nếu là isMe, lưu vào localStorage để không hỏi lại nữa
      if (isMe && created && created.id) {
        localStorage.setItem(`isMe_${treeId}`, created.id);
        setIsMeMemberId(created.id);
      }

      // Luôn cập nhật lại treeData sau khi tạo member (dù isMe true/false)
      if (created && created.id) {
        await fetchTree();
        setFocusMemberId(created.id);
        setTimeout(() => setFocusMemberId(null), 3500);
      }
    } catch (err) {
      console.error('Failed to create member:', err);
      alert(err.message || 'Thêm thành viên thất bại');
    }
  };

  // ===== EDIT / DELETE =====
  const handleEditMember = (member) => {
    setSelectedMember(member);
    setShowEditModal(true);
    // Nếu chưa có isMeMemberId, mỗi lần admin thêm thành viên mới sẽ hỏi lại isMe
    if (!isMeMemberId) {
      setTimeout(() => setShowIsMeModal(true), 300);
    }
  };

  const handleUpdateMember = async (data) => {
    await updateMember(treeId, selectedMember.id, data);
    setShowEditModal(false);
    setSelectedMember(null);
    fetchTree();
  };

  const handleDeleteMember = async (id) => {
    if (!window.confirm("Xoá thành viên này?")) return;
    await deleteMember(treeId, id);
    fetchTree();
  };

  // ===== SMART LINK =====
  const handleOpenSmartLink = async () => {
    setSmartLinkData(await getSmartLinkSuggestions(treeId));
    setShowSmartLink(true);
  };

  const handleApproveSmartLink = async (payload) => {
    await approveSmartLink(treeId, payload);
    setShowSmartLink(false);
    fetchTree();
  };

  return (
    <div className="relative min-h-[800px]">

      {/* LOADING */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1 }}
          />
        </div>
      )}

      {/* MAIN */}
      <main className="relative z-10 px-6 py-12">
        <div className="max-w-7xl mx-auto">

          {/* TITLE */}
          <motion.div
                      className="text-4xl md:text-5xl lg:text-6xl font-bold text-cosmic-glow font-accent text-center mb-4 mt-4"
                      initial={{ opacity: 0, y: 0.8 }}
                      animate={{ opacity: 1, y: 1 }}
                      transition={{ duration: 1.5, delay: 0.3, ease: 'easeOut' }}
                    >
            <div className="flex items-center justify-center gap-3">
              <span className="bg-gradient-to-r from-secondary via-accent to-secondary bg-clip-text text-transparent">
                {treeTitle}
              </span>
              {!showActions && (
                <button
                  onClick={() => { setTitleDraft(treeTitle); setEditingTitle(true); }}
                  className="text-sm text-white/70 px-2 py-1 rounded-md border border-white/10">
                  Chỉnh
                </button>
              )}
            </div>
            <div className="w-48 h-px bg-gradient-to-r from-transparent via-accent to-transparent mx-auto mt-2" />
          </motion.div>

          <motion.p
            className="text-lg md:text-xl text-primary-foreground font-light opacity-80 text-center mb-8 flex items-center justify-center gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <span>{treeSubtitle}</span>
            {!showActions && (
              <button onClick={() => { setSubtitleDraft(treeSubtitle); setEditingSubtitle(true); }} className="text-sm text-white/70 px-2 py-1 rounded-md border border-white/10">Chỉnh</button>
            )}
          </motion.p>

          {/* Edit Title Modal (portal) */}
          {editingTitle && createPortal(
            <div className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/40 pointer-events-auto" style={{ transform: 'translateY(-6vh)' }}>
              <div className="bg-black/30 backdrop-blur-md border border-accent/20 rounded-xl w-[520px] p-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-semibold text-white">Chỉnh tiêu đề cây</h4>
                  <button onClick={() => setEditingTitle(false)} className="text-white/70 px-3 py-1 rounded-md">✕</button>
                </div>

                <input
                  autoFocus
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  className="w-full mt-4 p-3 rounded-md bg-transparent border border-accent/20 text-white text-lg font-semibold"
                  placeholder="Nhập tiêu đề cây..."
                />

                <div className="mt-4 flex justify-end gap-3">
                  <button onClick={() => setEditingTitle(false)} className="px-3 py-1 rounded-md bg-transparent border border-white/10 text-white">Huỷ</button>
                  <button onClick={saveTitle} className="px-4 py-1 rounded-full bg-gradient-to-r from-secondary to-accent text-white shadow">Lưu</button>
                </div>
              </div>
            </div>,
            document.body
          )}

          {/* Edit Subtitle Modal (portal) */}
          {editingSubtitle && createPortal(
            <div className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/40 pointer-events-auto" style={{ transform: 'translateY(-6vh)' }}>
              <div className="bg-black/30 backdrop-blur-md border border-accent/20 rounded-xl w-[520px] p-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-semibold text-white">Chỉnh mô tả cây</h4>
                  <button onClick={() => setEditingSubtitle(false)} className="text-white/70 px-3 py-1 rounded-md">✕</button>
                </div>

                <textarea
                  autoFocus
                  value={subtitleDraft}
                  onChange={(e) => setSubtitleDraft(e.target.value)}
                  className="w-full mt-3 p-3 rounded-md bg-transparent border border-accent/20 text-white min-h-[96px] text-sm"
                  placeholder="Nhập mô tả ngắn cho cây..."
                />

                <div className="mt-4 flex justify-end gap-3">
                  <button onClick={() => setEditingSubtitle(false)} className="px-3 py-1 rounded-md bg-transparent border border-white/10 text-white">Huỷ</button>
                  <button onClick={saveSubtitle} className="px-4 py-1 rounded-full bg-gradient-to-r from-secondary to-accent text-white shadow">Lưu</button>
                </div>
              </div>
            </div>,
            document.body
          )}

          {/* ACTION BUTTONS */}
          {showActions && (
            <>
            <motion.div
                  className="floating-content rounded-xl w-max mx-auto px-6 py-3 mb-4 backdrop-blur-lg"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
            >
              <div className="flex items-center justify-center gap-6">
                <button
                  onClick={() => setShowCreateTree(true)}
                  className="px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-secondary to-accent transition-all duration-200 hover:scale-105"
                >
                  Tạo cây
                </button>
                <button
                  onClick={() => setShowJoinTree(true)}
                  className="px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-accent to-secondary transition-all duration-200 hover:scale-105"
                >
                  Gia nhập cây
                </button>
              </div>
            </motion.div>

            {/* Family list */}
            <motion.div
              className="text-center mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="text-sm text-white/80 mb-2">
                Danh sách các cây đang tham gia
              </div>

                

              {familiesLoading ? (
                <div className="flex items-center justify-center">
                  <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : families.length ? (
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  {families.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => {
                        // Lưu familyId hiện tại và điều hướng sang trang chi tiết cây
                        setCurrentFamilyId(f.id);
                        navigate(`/family-tree/${f.id}`);
                      }}
                      className="px-4 py-2 rounded-lg bg-card/40 text-white/90 border border-accent/20 transition-all duration-200 hover:bg-gradient-to-r hover:from-secondary hover:to-accent hover:text-white focus:bg-gradient-to-r focus:from-secondary focus:to-accent focus:text-white active:scale-95 hover:scale-105"
                    >
                      {/* Hiển thị TÊN CÂY đang gia nhập */}
                      {f.name || `Cây gia phả #${f.id}`}
                    </button>
                  ))}

                </div>
              ) : (
                <div className="text-sm text-white/60">
                  Chưa có cây gia phả nào. Hãy tạo hoặc gia nhập một cây để bắt đầu!
                </div>
              )}
            </motion.div>

            </>
          )}

          {/* CREATE / JOIN MODALS */}
          {showActions && showCreateTree && (
            <CreateTreeModal
              onClose={() => setShowCreateTree(false)}
              onCreated={(family) => {
                // After creating a family, set it as current
                setCurrentFamilyId(family.id);

                // Persist family title/subtitle so the family view displays name/desc we entered
                try {
                  localStorage.setItem(`familyTitle_${family.id}`, family.name || '');
                  localStorage.setItem(`familySubtitle_${family.id}`, family.description || '');
                } catch (err) {
                  // ignore localStorage errors
                }

                // Also reflect immediately in current UI state
                setTreeTitle(family.name || 'Khởi nguyên của vũ trụ');
                setTreeSubtitle(family.description || 'Lưu trữ lịch sử trăm năm của gia tộc');

                setShowCreateTree(false);
                // Navigate to family view where we will immediately open the Add Member form
                navigate(`/family-tree/${family.id}`);
                // Defer opening the add form slightly to let the route mount
                setTimeout(() => setShowAddForm(true), 200);
              }}
            />
          )}

          {showActions && showJoinTree && (
            <JoinTreeModal
              onClose={() => setShowJoinTree(false)}
              onJoined={(req) => {
                console.log('Join request created', req);
              }}
            />
          )}
        </div>

        {/* FULL-WIDTH TREE SECTION (outside centered container) */}
        {/* Show full tree only when in family view (showActions === false). On explore page we keep only the family buttons above. */}
        {!loading &&
          Array.isArray(treeData) &&
          treeData.length > 0 &&
          !showActions && (
            <section className="w-full mt-6 px-6">
              <div className={`relative w-full max-w-none mx-auto h-[calc(100vh-260px)] min-h-[680px] bg-card/30 backdrop-blur-sm rounded-2xl border ${isMeMemberId ? 'border-accent' : 'border-accent/20'} overflow-visible`}>
                <FamilyTreeChart
                  data={treeData}
                  onNodeAction={handleNodeAction}
                  onEditMember={handleEditMember}
                  onDeleteMember={handleDeleteMember}
                  isAdding={showAddForm}
                  isBlocking={showIsMeModal}
                  focusMemberId={focusMemberId}
                  isMeMemberId={isMeMemberId}
                />
              </div>
            </section>
        )}

      </main>

      {/* MODALS */}
      {showAddForm && (
        <AddMemberForm
          initialData={formInitialData}
          onSubmit={handleAddMemberSubmit}
          onCancel={() => setShowAddForm(false)}
        />
      )}

      {showEditModal && selectedMember && (
        <EditMemberModal
          member={selectedMember}
          onClose={() => setShowEditModal(false)}
          onSave={handleUpdateMember}
        />
      )}

      <ConfirmIsMeModal
        open={showIsMeModal}
        onConfirm={handleConfirmIsMe}
        onCancel={() => setShowIsMeModal(false)}
      />

      <SmartLinkModal
        open={showSmartLink}
        data={smartLinkData}
        onSubmit={handleApproveSmartLink}
        onClose={() => setShowSmartLink(false)}
      />
      </div>
  );
};

export default TreeViewer;
