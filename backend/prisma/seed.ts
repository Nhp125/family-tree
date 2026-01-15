/// <reference types="node" />
// @ts-nocheck
import { PrismaClient, Gender, MaritalStatus, NotificationType, JoinRequestStatus, RequestStatus, MemberRequestType, AddressType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database with comprehensive test data...\n");

  // Clear existing data in reverse order of dependencies
  console.log("🧹 Clearing existing data...");
  await prisma.notification.deleteMany();
  await prisma.memberAchievement.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.confession.deleteMany();
  await prisma.event.deleteMany();
  await prisma.memberRequest.deleteMany();
  await prisma.familyJoinRequest.deleteMany();
  await prisma.address.deleteMany();
  await prisma.familyMember.deleteMany();
  await prisma.family.deleteMany();
  await prisma.user.deleteMany();
  console.log("✅ Cleared existing data\n");

  // ============================================
  // 1. USERS - Create user accounts
  // ============================================
  console.log("👤 Creating users...");
  const hashedPassword = await bcrypt.hash("Admin@123", 10);
  const hashedPassword2 = await bcrypt.hash("User@123", 10);

  const adminUser = await prisma.user.create({
    data: {
      id: "admin-user-001",
      email: "admin@giapha.vn",
      password: hashedPassword,
      name: "Nguyễn Văn Quản Trị",
      phone: "0901234567",
      gender: "MALE",
      bio: "Quản trị viên của cây gia phả họ Nguyễn",
      birthDate: new Date("1980-05-15"),
    },
  });

  const memberUser1 = await prisma.user.create({
    data: {
      id: "member-user-001",
      email: "thanh.nguyen@gmail.com",
      password: hashedPassword2,
      name: "Nguyễn Minh Thanh",
      phone: "0912345678",
      gender: "MALE",
      bio: "Thành viên cây gia phả",
      birthDate: new Date("1995-08-20"),
    },
  });

  const memberUser2 = await prisma.user.create({
    data: {
      id: "member-user-002",
      email: "mai.nguyen@gmail.com",
      password: hashedPassword2,
      name: "Nguyễn Thị Mai",
      phone: "0923456789",
      gender: "FEMALE",
      bio: "Thành viên cây gia phả",
      birthDate: new Date("1998-03-10"),
    },
  });

  const pendingUser = await prisma.user.create({
    data: {
      id: "pending-user-001",
      email: "pending@gmail.com",
      password: hashedPassword2,
      name: "Trần Văn Chờ Duyệt",
      phone: "0934567890",
      gender: "MALE",
    },
  });

  console.log("✅ Created 4 users\n");

  // ============================================
  // 2. FAMILY - Create family
  // ============================================
  console.log("👨‍👩‍👧‍👦 Creating family...");
  const family = await prisma.family.create({
    data: {
      id: "1234",
      name: "Họ Nguyễn Văn",
      description: "Gia phả họ Nguyễn Văn - Chi Hà Nội. Được lập từ đời cụ Nguyễn Văn Tổ (1880-1960).",
      adminId: adminUser.id,
      users: {
        connect: [
          { id: adminUser.id },
          { id: memberUser1.id },
          { id: memberUser2.id },
        ],
      },
    },
  });
  console.log("✅ Created family:", family.name, "- Mã gia đình:", family.id, "\n");

  // ============================================
  // 3. FAMILY MEMBERS - Create family tree (4 generations)
  // ============================================
  console.log("🌳 Creating family members...");

  // === Generation 1 - Cố (Great-grandparents) ===
  const greatGrandfather = await prisma.familyMember.create({
    data: {
      id: "ggf-001",
      familyId: family.id,
      name: "Nguyễn Văn Tổ",
      gender: Gender.MALE,
      birthDate: new Date("1880-01-01"),
      deathDate: new Date("1960-12-15"),
      occupation: "Nông dân",
      hometown: "Hà Đông, Hà Nội",
      currentAddress: "Hà Đông, Hà Nội",
      maritalStatus: MaritalStatus.MARRIED,
      marriageDate: new Date("1905-02-10"),
      generation: 1,
      bio: "Người sáng lập dòng họ, là thầy đồ nổi tiếng trong vùng.",
      burialLocation: "Nghĩa trang gia đình",
      deathCause: "Tuổi già",
    },
  });

  const greatGrandmother = await prisma.familyMember.create({
    data: {
      id: "ggm-001",
      familyId: family.id,
      name: "Trần Thị Tổ",
      gender: Gender.FEMALE,
      birthDate: new Date("1885-06-20"),
      deathDate: new Date("1965-03-08"),
      occupation: "Nội trợ",
      hometown: "Thanh Trì, Hà Nội",
      currentAddress: "Hà Đông, Hà Nội",
      maritalStatus: MaritalStatus.MARRIED,
      marriageDate: new Date("1905-02-10"),
      generation: 1,
      spouseId: greatGrandfather.id,
      baseMemberId: greatGrandfather.id,
      relationshipType: "SPOUSE",
      bio: "Bà nội của gia đình, hiền từ và đức độ.",
      burialLocation: "Nghĩa trang gia đình",
      deathCause: "Tuổi già",
    },
  });

  await prisma.familyMember.update({
    where: { id: greatGrandfather.id },
    data: { spouseId: greatGrandmother.id },
  });

  // === Generation 2 - Ông bà (Grandparents) ===
  const grandfather = await prisma.familyMember.create({
    data: {
      id: "gf-001",
      familyId: family.id,
      name: "Nguyễn Văn Phúc",
      gender: Gender.MALE,
      birthDate: new Date("1920-05-15"),
      deathDate: new Date("2010-08-20"),
      occupation: "Giáo viên",
      hometown: "Hà Đông, Hà Nội",
      currentAddress: "Cầu Giấy, Hà Nội",
      maritalStatus: MaritalStatus.MARRIED,
      marriageDate: new Date("1945-10-10"),
      generation: 2,
      fatherId: greatGrandfather.id,
      motherId: greatGrandmother.id,
      baseMemberId: greatGrandfather.id,
      relationshipType: "CHILD",
      childOrder: 1,
      bio: "Con trưởng của cụ Tổ, là giáo viên dạy văn nổi tiếng.",
      burialLocation: "Nghĩa trang Văn Điển",
      deathCause: "Bệnh tim",
    },
  });

  const grandmother = await prisma.familyMember.create({
    data: {
      id: "gm-001",
      familyId: family.id,
      name: "Lê Thị Hoa",
      gender: Gender.FEMALE,
      birthDate: new Date("1925-03-08"),
      occupation: "Nội trợ",
      hometown: "Ba Đình, Hà Nội",
      currentAddress: "Cầu Giấy, Hà Nội",
      maritalStatus: MaritalStatus.MARRIED,
      marriageDate: new Date("1945-10-10"),
      generation: 2,
      spouseId: grandfather.id,
      baseMemberId: grandfather.id,
      relationshipType: "SPOUSE",
      bio: "Bà nội hiền từ, tận tụy với gia đình.",
    },
  });

  await prisma.familyMember.update({
    where: { id: grandfather.id },
    data: { spouseId: grandmother.id },
  });

  const grandUncle = await prisma.familyMember.create({
    data: {
      id: "gu-001",
      familyId: family.id,
      name: "Nguyễn Văn Lộc",
      gender: Gender.MALE,
      birthDate: new Date("1925-11-20"),
      deathDate: new Date("2005-05-10"),
      occupation: "Bác sĩ",
      hometown: "Hà Đông, Hà Nội",
      currentAddress: "TP. Hồ Chí Minh",
      maritalStatus: MaritalStatus.MARRIED,
      generation: 2,
      fatherId: greatGrandfather.id,
      motherId: greatGrandmother.id,
      baseMemberId: greatGrandfather.id,
      relationshipType: "CHILD",
      childOrder: 2,
      bio: "Con thứ hai của cụ Tổ, là bác sĩ nổi tiếng ở miền Nam.",
      burialLocation: "Nghĩa trang TP.HCM",
      deathCause: "Tai nạn",
    },
  });

  // === Generation 3 - Bố mẹ (Parents) ===
  const father = await prisma.familyMember.create({
    data: {
      id: "f-001",
      familyId: family.id,
      linkedUserId: adminUser.id,
      name: "Nguyễn Văn Quản Trị",
      email: "admin@giapha.vn",
      gender: Gender.MALE,
      birthDate: new Date("1980-05-15"),
      occupation: "Kỹ sư",
      hometown: "Cầu Giấy, Hà Nội",
      currentAddress: "Cầu Giấy, Hà Nội",
      maritalStatus: MaritalStatus.MARRIED,
      marriageDate: new Date("1992-06-20"),
      generation: 3,
      fatherId: grandfather.id,
      motherId: grandmother.id,
      baseMemberId: grandfather.id,
      relationshipType: "CHILD",
      childOrder: 1,
      isVerified: true,
      bio: "Con trai trưởng, kỹ sư CNTT, quản trị cây gia phả.",
    },
  });

  const mother = await prisma.familyMember.create({
    data: {
      id: "m-001",
      familyId: family.id,
      name: "Phạm Thị Hồng",
      gender: Gender.FEMALE,
      birthDate: new Date("1982-09-25"),
      occupation: "Giáo viên",
      hometown: "Đống Đa, Hà Nội",
      currentAddress: "Cầu Giấy, Hà Nội",
      maritalStatus: MaritalStatus.MARRIED,
      marriageDate: new Date("1992-06-20"),
      generation: 3,
      spouseId: father.id,
      baseMemberId: father.id,
      relationshipType: "SPOUSE",
      bio: "Mẹ của gia đình, giáo viên dạy toán cấp 3.",
    },
  });

  await prisma.familyMember.update({
    where: { id: father.id },
    data: { spouseId: mother.id },
  });

  const uncle = await prisma.familyMember.create({
    data: {
      id: "u-001",
      familyId: family.id,
      name: "Nguyễn Văn Thành",
      gender: Gender.MALE,
      birthDate: new Date("1985-02-28"),
      occupation: "Doanh nhân",
      hometown: "Cầu Giấy, Hà Nội",
      currentAddress: "Đà Nẵng",
      maritalStatus: MaritalStatus.MARRIED,
      marriageDate: new Date("2010-12-12"),
      generation: 3,
      fatherId: grandfather.id,
      motherId: grandmother.id,
      baseMemberId: grandfather.id,
      relationshipType: "CHILD",
      childOrder: 2,
      bio: "Con trai thứ hai, doanh nhân thành đạt ở miền Trung.",
    },
  });

  const aunt = await prisma.familyMember.create({
    data: {
      id: "a-001",
      familyId: family.id,
      name: "Nguyễn Thị Lan",
      gender: Gender.FEMALE,
      birthDate: new Date("1988-07-14"),
      occupation: "Bác sĩ",
      hometown: "Cầu Giấy, Hà Nội",
      currentAddress: "Hải Phòng",
      maritalStatus: MaritalStatus.MARRIED,
      generation: 3,
      fatherId: grandfather.id,
      motherId: grandmother.id,
      baseMemberId: grandfather.id,
      relationshipType: "CHILD",
      childOrder: 3,
      bio: "Con gái út, bác sĩ khoa nhi ở bệnh viện Hải Phòng.",
    },
  });

  // === Generation 4 - Con cái (Children) ===
  const son1 = await prisma.familyMember.create({
    data: {
      id: "s-001",
      familyId: family.id,
      linkedUserId: memberUser1.id,
      name: "Nguyễn Minh Thanh",
      email: "thanh.nguyen@gmail.com",
      gender: Gender.MALE,
      birthDate: new Date("1995-08-20"),
      occupation: "Kỹ sư phần mềm",
      hometown: "Cầu Giấy, Hà Nội",
      currentAddress: "Cầu Giấy, Hà Nội",
      maritalStatus: MaritalStatus.SINGLE,
      generation: 4,
      fatherId: father.id,
      motherId: mother.id,
      baseMemberId: father.id,
      relationshipType: "CHILD",
      childOrder: 1,
      isVerified: true,
      bio: "Con trai cả, đang làm kỹ sư phần mềm tại công ty công nghệ.",
    },
  });

  const daughter1 = await prisma.familyMember.create({
    data: {
      id: "d-001",
      familyId: family.id,
      linkedUserId: memberUser2.id,
      name: "Nguyễn Thị Mai",
      email: "mai.nguyen@gmail.com",
      gender: Gender.FEMALE,
      birthDate: new Date("1998-03-10"),
      occupation: "Sinh viên",
      hometown: "Cầu Giấy, Hà Nội",
      currentAddress: "Cầu Giấy, Hà Nội",
      maritalStatus: MaritalStatus.SINGLE,
      generation: 4,
      fatherId: father.id,
      motherId: mother.id,
      baseMemberId: father.id,
      relationshipType: "CHILD",
      childOrder: 2,
      isVerified: true,
      bio: "Con gái thứ hai, đang học đại học kinh tế.",
    },
  });

  const son2 = await prisma.familyMember.create({
    data: {
      id: "s-002",
      familyId: family.id,
      name: "Nguyễn Đức Anh",
      gender: Gender.MALE,
      birthDate: new Date("2005-12-01"),
      occupation: "Học sinh",
      hometown: "Cầu Giấy, Hà Nội",
      currentAddress: "Cầu Giấy, Hà Nội",
      maritalStatus: MaritalStatus.SINGLE,
      generation: 4,
      fatherId: father.id,
      motherId: mother.id,
      baseMemberId: father.id,
      relationshipType: "CHILD",
      childOrder: 3,
      bio: "Con trai út, đang học cấp 3.",
    },
  });

  const cousin1 = await prisma.familyMember.create({
    data: {
      id: "c-001",
      familyId: family.id,
      name: "Nguyễn Hoàng Long",
      gender: Gender.MALE,
      birthDate: new Date("2012-04-15"),
      occupation: "Học sinh",
      hometown: "Đà Nẵng",
      currentAddress: "Đà Nẵng",
      maritalStatus: MaritalStatus.SINGLE,
      generation: 4,
      fatherId: uncle.id,
      baseMemberId: uncle.id,
      relationshipType: "CHILD",
      childOrder: 1,
      bio: "Con trai của chú Thành, đang học tiểu học.",
    },
  });

  console.log("✅ Created 14 family members across 4 generations\n");

  // ============================================
  // 4. ADDRESSES - Address history
  // ============================================
  console.log("🏠 Creating address history...");
  await prisma.address.createMany({
    data: [
      {
        memberId: father.id,
        address: "Số 10, Phố Trần Đại Nghĩa, Cầu Giấy, Hà Nội",
        type: AddressType.CURRENT,
        fromDate: new Date("2000-01-01"),
      },
      {
        memberId: father.id,
        address: "Số 5, Phố Láng Hạ, Đống Đa, Hà Nội",
        type: AddressType.PREVIOUS,
        fromDate: new Date("1980-05-15"),
        toDate: new Date("1999-12-31"),
      },
      {
        memberId: son1.id,
        address: "Số 10, Phố Trần Đại Nghĩa, Cầu Giấy, Hà Nội",
        type: AddressType.CURRENT,
        fromDate: new Date("1995-08-20"),
      },
      {
        memberId: uncle.id,
        address: "Số 100, Đường Nguyễn Văn Linh, Đà Nẵng",
        type: AddressType.CURRENT,
        fromDate: new Date("2010-01-01"),
      },
    ],
  });
  console.log("✅ Created 4 address records\n");

  // ============================================
  // 5. EVENTS - Family events
  // ============================================
  console.log("📅 Creating events...");
  const event1 = await prisma.event.create({
    data: {
      familyId: family.id,
      createdBy: adminUser.id,
      title: "Giỗ Cụ Nguyễn Văn Tổ",
      eventType: "Giỗ",
      eventDate: new Date("2026-12-15"),
      reminder: "1_week",
      description: "Giỗ lần thứ 66 của Cụ Nguyễn Văn Tổ - người sáng lập dòng họ. Địa điểm: Nhà thờ họ tại Hà Đông.",
    },
  });

  const event2 = await prisma.event.create({
    data: {
      familyId: family.id,
      createdBy: adminUser.id,
      title: "Họp mặt gia đình đầu năm",
      eventType: "Họp mặt",
      eventDate: new Date("2026-02-10"),
      reminder: "3_days",
      description: "Họp mặt gia đình nhân dịp Tết Nguyên Đán. Tất cả các thành viên cùng về sum họp.",
    },
  });

  const event3 = await prisma.event.create({
    data: {
      familyId: family.id,
      createdBy: memberUser1.id,
      title: "Sinh nhật Nguyễn Đức Anh",
      eventType: "Sinh nhật",
      eventDate: new Date("2026-12-01"),
      reminder: "1_day",
      description: "Sinh nhật lần thứ 21 của Đức Anh.",
    },
  });

  const event4 = await prisma.event.create({
    data: {
      familyId: family.id,
      createdBy: adminUser.id,
      title: "Lễ cưới con gái cô Lan",
      eventType: "Đám cưới",
      eventDate: new Date("2026-05-20"),
      reminder: "1_week",
      description: "Lễ cưới con gái cả của cô Lan tại Hải Phòng.",
    },
  });

  console.log("✅ Created 4 events\n");

  // ============================================
  // 6. ACHIEVEMENTS - Family achievements
  // ============================================
  console.log("🏆 Creating achievements...");
  const achievement1 = await prisma.achievement.create({
    data: {
      familyId: family.id,
      createdBy: adminUser.id,
      title: "Tốt nghiệp Đại học loại Giỏi",
      description: "Nguyễn Minh Thanh tốt nghiệp Đại học Bách khoa Hà Nội với tấm bằng loại Giỏi, chuyên ngành Công nghệ thông tin.",
      category: "Học vấn",
      achievedBy: "Nguyễn Minh Thanh",
      achievedById: son1.id,
      achievedAt: new Date("2017-06-15"),
      images: ["https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400"],
      likes: [memberUser2.id],
    },
  });

  const achievement2 = await prisma.achievement.create({
    data: {
      familyId: family.id,
      createdBy: memberUser1.id,
      title: "Giải nhất cuộc thi Tin học trẻ",
      description: "Nguyễn Đức Anh đạt giải nhất cuộc thi Tin học trẻ cấp Thành phố Hà Nội năm 2024.",
      category: "Học vấn",
      achievedBy: "Nguyễn Đức Anh",
      achievedById: son2.id,
      achievedAt: new Date("2024-11-20"),
      images: [],
      likes: [adminUser.id, memberUser2.id],
    },
  });

  const achievement3 = await prisma.achievement.create({
    data: {
      familyId: family.id,
      createdBy: adminUser.id,
      title: "Kỷ niệm 30 năm ngày cưới",
      description: "Bố mẹ kỷ niệm 30 năm ngày cưới (1992-2022). Một chặng đường đầy yêu thương và hạnh phúc.",
      category: "Gia đình",
      achievedBy: "Nguyễn Văn Quản Trị & Phạm Thị Hồng",
      achievedAt: new Date("2022-06-20"),
      images: ["https://images.unsplash.com/photo-1519741497674-611481863552?w=400"],
      likes: [memberUser1.id, memberUser2.id],
    },
  });

  const achievement4 = await prisma.achievement.create({
    data: {
      familyId: family.id,
      createdBy: adminUser.id,
      title: "Huân chương Lao động hạng Ba",
      description: "Ông Nguyễn Văn Phúc được trao tặng Huân chương Lao động hạng Ba vì những đóng góp xuất sắc trong ngành giáo dục.",
      category: "Nghề nghiệp",
      achievedBy: "Nguyễn Văn Phúc",
      achievedById: grandfather.id,
      achievedAt: new Date("2000-11-20"),
      images: [],
      likes: [],
    },
  });

  console.log("✅ Created 4 achievements\n");

  // ============================================
  // 7. MEMBER ACHIEVEMENTS
  // ============================================
  console.log("🎖️ Creating member achievements...");
  await prisma.memberAchievement.createMany({
    data: [
      {
        memberId: son1.id,
        title: "Nhân viên xuất sắc năm 2024",
        description: "Được công ty trao tặng danh hiệu nhân viên xuất sắc năm 2024.",
        category: "Nghề nghiệp",
        achievedAt: new Date("2024-12-20"),
        images: [],
      },
      {
        memberId: daughter1.id,
        title: "Học bổng toàn phần du học",
        description: "Nhận học bổng toàn phần du học Nhật Bản ngành Kinh tế.",
        category: "Học vấn",
        achievedAt: new Date("2025-03-01"),
        images: [],
      },
    ],
  });
  console.log("✅ Created 2 member achievements\n");

  // ============================================
  // 8. CONFESSIONS
  // ============================================
  console.log("💬 Creating confessions...");
  await prisma.confession.createMany({
    data: [
      {
        familyId: family.id,
        authorId: memberUser1.id,
        content: "Con rất biết ơn bố mẹ đã luôn ủng hộ con trên con đường sự nghiệp. Dù có khó khăn, bố mẹ luôn là chỗ dựa vững chắc nhất của con. Con yêu bố mẹ! ❤️",
        isAnonymous: false,
      },
      {
        familyId: family.id,
        authorId: memberUser2.id,
        content: "Em muốn cảm ơn anh Thanh đã luôn giúp đỡ em trong việc học. Có anh thật tuyệt vời!",
        isAnonymous: false,
      },
      {
        familyId: family.id,
        authorId: adminUser.id,
        content: "Gia đình là nơi ta trở về sau những bộn bề cuộc sống. Hãy luôn trân trọng những khoảnh khắc bên nhau.",
        isAnonymous: true,
      },
    ],
  });
  console.log("✅ Created 3 confessions\n");

  // ============================================
  // 9. FAMILY JOIN REQUESTS
  // ============================================
  console.log("📝 Creating join requests...");
  await prisma.familyJoinRequest.create({
    data: {
      familyId: family.id,
      userId: pendingUser.id,
      status: JoinRequestStatus.PENDING,
      message: "Xin chào, tôi là họ hàng bên nhà ngoại, muốn tham gia cây gia phả để kết nối với gia đình.",
    },
  });
  console.log("✅ Created 1 pending join request\n");

  // ============================================
  // 10. MEMBER REQUESTS
  // ============================================
  console.log("📋 Creating member requests...");
  await prisma.memberRequest.create({
    data: {
      familyId: family.id,
      requesterId: memberUser1.id,
      type: MemberRequestType.ADD_MEMBER,
      status: RequestStatus.PENDING,
      memberData: {
        name: "Nguyễn Thị Hương",
        gender: "FEMALE",
        birthDate: "2000-05-10",
        occupation: "Sinh viên",
        relationship: "Em gái họ",
        fatherId: uncle.id,
      },
      message: "Đây là em gái họ bên chú Thành, xin thêm vào cây gia phả.",
    },
  });
  console.log("✅ Created 1 member request\n");

  // ============================================
  // 11. NOTIFICATIONS
  // ============================================
  console.log("🔔 Creating notifications...");
  await prisma.notification.createMany({
    data: [
      {
        familyId: family.id,
        userId: adminUser.id,
        senderId: pendingUser.id,
        type: NotificationType.JOIN_REQUEST,
        title: "Yêu cầu tham gia gia đình",
        message: "Trần Văn Chờ Duyệt muốn tham gia gia đình của bạn.",
        data: { requesterId: pendingUser.id },
        isRead: false,
      },
      {
        familyId: family.id,
        userId: adminUser.id,
        senderId: memberUser1.id,
        type: NotificationType.MEMBER_REQUEST,
        title: "Yêu cầu thêm thành viên",
        message: "Nguyễn Minh Thanh yêu cầu thêm thành viên mới vào gia đình.",
        data: { memberName: "Nguyễn Thị Hương" },
        isRead: false,
      },
      {
        familyId: family.id,
        userId: memberUser1.id,
        senderId: adminUser.id,
        type: NotificationType.NEW_ACHIEVEMENT,
        title: "Thành tích mới được thêm",
        message: "Một thành tích mới đã được thêm vào gia đình: Kỷ niệm 30 năm ngày cưới",
        data: { achievementId: achievement3.id },
        isRead: true,
      },
      {
        familyId: family.id,
        userId: adminUser.id,
        type: NotificationType.BIRTHDAY_REMINDER,
        title: "Sinh nhật sắp tới",
        message: "Nguyễn Đức Anh sẽ có sinh nhật vào ngày 01/12.",
        data: { memberId: son2.id },
        isRead: false,
        scheduledFor: new Date("2026-11-30"),
      },
      {
        familyId: family.id,
        userId: adminUser.id,
        type: NotificationType.EVENT_REMINDER,
        title: "Sự kiện sắp diễn ra",
        message: "Giỗ Cụ Nguyễn Văn Tổ sẽ diễn ra vào ngày 15/12.",
        data: { eventId: event1.id },
        isRead: false,
        scheduledFor: new Date("2026-12-08"),
      },
      {
        familyId: family.id,
        userId: son1.id,
        senderId: memberUser2.id,
        type: NotificationType.ACHIEVEMENT_LIKED,
        title: "Thành tích được yêu thích",
        message: "Nguyễn Thị Mai đã thích thành tích 'Tốt nghiệp Đại học loại Giỏi' của bạn.",
        data: { achievementId: achievement1.id },
        isRead: false,
      },
    ],
  });
  console.log("✅ Created 6 notifications\n");

  // ============================================
  // SUMMARY
  // ============================================
  console.log("========================================");
  console.log("🎉 SEED COMPLETED SUCCESSFULLY!");
  console.log("========================================\n");

  console.log("📊 DATABASE STATISTICS:");
  console.log("   • Users: 4");
  console.log("   • Family: 1 (ID: 1234)");
  console.log("   • Family Members: 14 (4 thế hệ)");
  console.log("   • Addresses: 4");
  console.log("   • Events: 4");
  console.log("   • Achievements: 4");
  console.log("   • Member Achievements: 2");
  console.log("   • Confessions: 3");
  console.log("   • Join Requests: 1");
  console.log("   • Member Requests: 1");
  console.log("   • Notifications: 6\n");

  console.log("========================================");
  console.log("👤 TÀI KHOẢN ADMIN:");
  console.log("========================================");
  console.log("   📧 Email:    admin@giapha.vn");
  console.log("   🔑 Password: Admin@123");
  console.log("   🏠 Mã gia đình: 1234");
  console.log("========================================\n");

  console.log("👥 TÀI KHOẢN THÀNH VIÊN:");
  console.log("   📧 thanh.nguyen@gmail.com / User@123");
  console.log("   📧 mai.nguyen@gmail.com / User@123");
  console.log("   📧 pending@gmail.com / User@123 (chờ duyệt)\n");

  console.log("🌳 CẤU TRÚC GIA PHẢ:");
  console.log("   Đời 1: Cụ Nguyễn Văn Tổ ⚭ Cụ Trần Thị Tổ");
  console.log("   Đời 2: Ông Nguyễn Văn Phúc ⚭ Bà Lê Thị Hoa | Ông Nguyễn Văn Lộc");
  console.log("   Đời 3: Bố Nguyễn Văn Quản Trị ⚭ Mẹ Phạm Thị Hồng | Chú Thành | Cô Lan");
  console.log("   Đời 4: Thanh | Mai | Đức Anh | Hoàng Long\n");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
