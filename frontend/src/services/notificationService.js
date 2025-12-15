// Mock notification service. Replace with real backend / firebase hooks as needed.
export const fetchNotifications = async () => {
  // Simple mock data demonstrating all listed types
  return [
    {
      id: '1',
      type: 'JOIN_REQUEST',
      actorName: 'An',
      message: '',
      createdAt: Date.now() - 1000 * 60 * 5,
      read: false,
    },
    { id: '2', type: 'JOIN_APPROVED', createdAt: Date.now() - 1000 * 60 * 60 * 2, read: false },
    {
      id: '3',
      type: 'MEMBER_REQUEST',
      actorName: 'Binh',
      createdAt: Date.now() - 1000 * 60 * 60 * 24,
      read: true,
    },
    {
      id: '4',
      type: 'EVENT_REMINDER',
      title: 'Họp gia đình',
      createdAt: Date.now() - 1000 * 60 * 40,
      read: false,
    },
    {
      id: '5',
      type: 'NEW_ACHIEVEMENT',
      title: 'Cúp Vàng',
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
      read: true,
    },
    {
      id: '6',
      type: 'ADMIN_TRANSFER',
      actorName: 'Lan',
      createdAt: Date.now() - 1000 * 60 * 10,
      read: false,
    },
    {
      id: '7',
      type: 'BIRTHDAY_REMINDER',
      personName: 'Ông An',
      createdAt: Date.now() - 1000 * 60 * 60 * 6,
      read: false,
    },
    {
      id: '8',
      type: 'ANNIVERSARY_REMINDER',
      personName: 'Bố mẹ',
      createdAt: Date.now() - 1000 * 60 * 60 * 48,
      read: true,
    },
  ];
};
