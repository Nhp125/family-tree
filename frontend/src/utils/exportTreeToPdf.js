import jsPDF from 'jspdf';
import { registerVietnameseFonts, setFontStyle } from './pdfFonts';

/**
 * Export family member list to a well-structured PDF document
 * With full Vietnamese Unicode support via embedded fonts
 *
 * @param {Array} members - Array of member objects from treeData
 * @param {Object} options - Export options
 * @param {string} options.familyName - Name of the family tree
 * @param {string} options.description - Description of the family tree
 */
export const exportMemberListToPdf = async (members, options = {}) => {
  const { familyName = 'Gia phả', description = '' } = options;

  // Create PDF document (A4 size)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Register Vietnamese fonts for proper Unicode support
  const fontsRegistered = await registerVietnameseFonts(doc);

  // Page dimensions
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  // Colors
  const primaryColor = [30, 64, 124]; // Dark blue
  const secondaryColor = [100, 100, 100]; // Gray
  const accentColor = [139, 92, 246]; // Purple accent

  // Track current Y position
  let currentY = margin;

  // Helper to add new page if needed
  const checkPageBreak = (requiredHeight) => {
    if (currentY + requiredHeight > pageHeight - margin) {
      doc.addPage();
      currentY = margin;
      return true;
    }
    return false;
  };

  // Helper to format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Chưa cập nhật';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Chưa cập nhật';
      return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return 'Chưa cập nhật';
    }
  };

  // Helper to format gender
  const formatGender = (gender) => {
    if (!gender) return 'Chưa cập nhật';
    const g = gender.toLowerCase();
    if (g === 'm' || g === 'male') return 'Nam';
    if (g === 'f' || g === 'female') return 'Nữ';
    return gender;
  };

  // Extract and sort members by generation
  const extractedMembers = members
    .map((m) => ({
      id: m.id,
      name: m.data?.name || m.data?.fullName || 'Không rõ tên',
      gender: m.data?.gender,
      generation: m.data?.generation || 0,
      birthDate: m.data?.birthDate,
      deathDate: m.data?.deathDate,
      fatherId: m.data?.fatherId,
      motherId: m.data?.motherId,
      spouseId: m.data?.spouseId,
      phone: m.data?.phone,
      address: m.data?.address,
    }))
    .sort((a, b) => a.generation - b.generation);

  // Create a name lookup map
  const memberMap = {};
  extractedMembers.forEach((m) => {
    memberMap[m.id] = m.name;
  });

  // Group by generation
  const generations = {};
  extractedMembers.forEach((m) => {
    const gen = m.generation;
    if (!generations[gen]) {
      generations[gen] = [];
    }
    generations[gen].push(m);
  });

  const sortedGenerations = Object.keys(generations)
    .map(Number)
    .sort((a, b) => a - b);

  // ===== HEADER SECTION =====
  // Title
  setFontStyle(doc, 'bold', fontsRegistered);
  doc.setFontSize(24);
  doc.setTextColor(...primaryColor);
  doc.text('GIA PHẢ', pageWidth / 2, currentY + 10, { align: 'center' });
  currentY += 15;

  // Family name
  setFontStyle(doc, 'bold', fontsRegistered);
  doc.setFontSize(18);
  doc.setTextColor(...accentColor);
  doc.text(familyName.toUpperCase(), pageWidth / 2, currentY + 8, { align: 'center' });
  currentY += 12;

  // Decorative line
  doc.setDrawColor(...accentColor);
  doc.setLineWidth(0.5);
  doc.line(margin + 40, currentY, pageWidth - margin - 40, currentY);
  currentY += 5;

  // Description
  if (description) {
    setFontStyle(doc, 'normal', fontsRegistered);
    doc.setFontSize(10);
    doc.setTextColor(...secondaryColor);
    const descLines = doc.splitTextToSize(description, contentWidth - 40);
    doc.text(descLines, pageWidth / 2, currentY + 5, { align: 'center' });
    currentY += descLines.length * 5 + 5;
  }

  // Export date - Vietnamese format
  setFontStyle(doc, 'normal', fontsRegistered);
  doc.setFontSize(9);
  doc.setTextColor(...secondaryColor);
  const exportDate = `Ngày xuất: ${new Date().toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })}`;
  doc.text(exportDate, pageWidth / 2, currentY + 5, { align: 'center' });
  currentY += 12;

  // Statistics - Vietnamese text
  setFontStyle(doc, 'bold', fontsRegistered);
  doc.setFontSize(10);
  doc.setTextColor(...primaryColor);
  const totalMembers = extractedMembers.length;
  const totalGenerations = sortedGenerations.length;
  const statsText = `Tổng cộng: ${totalMembers} thành viên | ${totalGenerations} thế hệ`;
  doc.text(statsText, pageWidth / 2, currentY + 3, { align: 'center' });
  currentY += 12;

  // Separator line
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.line(margin, currentY, pageWidth - margin, currentY);
  currentY += 8;

  // ===== MEMBER LIST BY GENERATION =====
  for (const gen of sortedGenerations) {
    const genMembers = generations[gen];

    // Generation header
    checkPageBreak(25);

    // Generation section background
    doc.setFillColor(245, 245, 250);
    doc.roundedRect(margin, currentY - 2, contentWidth, 10, 2, 2, 'F');

    setFontStyle(doc, 'bold', fontsRegistered);
    doc.setFontSize(12);
    doc.setTextColor(...primaryColor);
    const genLabel = `THẾ HỆ ${gen}`;
    doc.text(genLabel, margin + 5, currentY + 5);

    setFontStyle(doc, 'normal', fontsRegistered);
    doc.setFontSize(9);
    doc.setTextColor(...secondaryColor);
    doc.text(`(${genMembers.length} thành viên)`, margin + 45, currentY + 5);
    currentY += 14;

    // Members in this generation
    for (const member of genMembers) {
      checkPageBreak(30);

      // Member card background
      doc.setFillColor(252, 252, 255);
      doc.setDrawColor(230, 230, 240);
      doc.roundedRect(margin + 5, currentY - 2, contentWidth - 10, 24, 2, 2, 'FD');

      // Member name
      setFontStyle(doc, 'bold', fontsRegistered);
      doc.setFontSize(11);
      doc.setTextColor(...primaryColor);
      doc.text(member.name, margin + 10, currentY + 5);

      // Gender badge
      const genderText = formatGender(member.gender);
      const genderX = margin + 10 + doc.getTextWidth(member.name) + 5;
      setFontStyle(doc, 'normal', fontsRegistered);
      doc.setFontSize(8);
      if (genderText === 'Nam') {
        doc.setTextColor(59, 130, 246); // Blue
      } else if (genderText === 'Nữ') {
        doc.setTextColor(236, 72, 153); // Pink
      } else {
        doc.setTextColor(...secondaryColor);
      }
      doc.text(`[${genderText}]`, genderX, currentY + 5);

      // Details row
      doc.setFontSize(9);
      doc.setTextColor(...secondaryColor);

      let detailY = currentY + 12;

      // Birth date - Vietnamese
      const birthText = `Sinh: ${formatDate(member.birthDate)}`;
      doc.text(birthText, margin + 10, detailY);

      // Death date (if applicable) - Vietnamese
      if (member.deathDate) {
        const deathText = `- Mất: ${formatDate(member.deathDate)}`;
        doc.text(deathText, margin + 60, detailY);
      }

      // Relationships - Vietnamese
      detailY += 6;
      const relationships = [];

      if (member.fatherId && memberMap[member.fatherId]) {
        relationships.push(`Cha: ${memberMap[member.fatherId]}`);
      }
      if (member.motherId && memberMap[member.motherId]) {
        relationships.push(`Mẹ: ${memberMap[member.motherId]}`);
      }
      if (member.spouseId && memberMap[member.spouseId]) {
        const spouseLabel = formatGender(member.gender) === 'Nam' ? 'Vợ' : 'Chồng';
        relationships.push(`${spouseLabel}: ${memberMap[member.spouseId]}`);
      }

      if (relationships.length > 0) {
        const relText = relationships.join(' | ');
        const truncatedRelText = relText.length > 80 ? relText.substring(0, 77) + '...' : relText;
        doc.setTextColor(100, 100, 120);
        doc.text(truncatedRelText, margin + 10, detailY);
      }

      currentY += 28;
    }

    currentY += 5; // Space between generations
  }

  // ===== FOOTER =====
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    setFontStyle(doc, 'normal', fontsRegistered);
    doc.setFontSize(8);
    doc.setTextColor(...secondaryColor);
    doc.text(`Trang ${i} / ${totalPages}`, pageWidth / 2, pageHeight - 8, {
      align: 'center',
    });
    doc.text(familyName, margin, pageHeight - 8);
    doc.text('Family Tree App', pageWidth - margin, pageHeight - 8, { align: 'right' });
  }

  // Save PDF
  const fileName = `GiaPha_${familyName.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
  doc.save(fileName);

  return { success: true, fileName };
};

export default exportMemberListToPdf;
