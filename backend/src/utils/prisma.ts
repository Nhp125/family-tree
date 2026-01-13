import { PrismaClient } from '@prisma/client';

// Prevent multiple instances of Prisma Client in development
// This fixes "max clients reached" error in dev mode with hot reload
const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined;
};

const prisma = globalForPrisma.prisma ?? new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

// Keep connection alive by running a simple query periodically
if (process.env.NODE_ENV === 'production') {
    setInterval(async () => {
        try {
            await prisma.$queryRaw`SELECT 1`;
        } catch (e) {
            console.error('Prisma keep-alive failed:', e);
        }
    }, 5 * 60 * 1000); // Every 5 minutes
}

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma;
}

export default prisma;

