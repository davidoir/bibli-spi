const { PrismaClient } = require('./src/generated/prisma/client');
const prisma = new PrismaClient();

async function createTestUser() {
  try {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: 'admin@paroisse.fr' }
    });

    if (existingUser) {
      console.log('Test user already exists');
      return;
    }

    // Create test user
    const user = await prisma.user.create({
      data: {
        name: 'Admin User',
        email: 'admin@paroisse.fr',
        role: 'ADMIN',
        isActive: true
      }
    });

    console.log('Test user created:', user);
  } catch (error) {
    console.error('Error creating test user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUser();
