import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../src/generated/prisma/client.js';
import { env } from '../src/config/env.config.js';

import { seedPermissions } from './seeds/permissions.seed.js';
import { seedRoles } from './seeds/roles.seed.js';
import { seedBusinessUnits } from './seeds/business-units.seed.js';
import { seedSystems } from './seeds/systems.seed.js';
import { seedTicketCategories } from './seeds/ticket-categories.seed.js';
import { seedAdmin } from './seeds/admin.seed.js';

// ==================================================
// PRISMA CLIENT
// ==================================================

const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

// ==================================================
// SEED RUNNER
// ==================================================

async function main(): Promise<void> {
  console.log('Starting NusaDigi database seeding...');

  await prisma.$transaction(
    async (tx) => {
      await seedPermissions(tx);
      await seedRoles(tx);

      await seedBusinessUnits(tx);
      await seedSystems(tx);
      await seedTicketCategories(tx);

      await seedAdmin(tx);
    },
    {
      maxWait: 10000,
      timeout: 60000,
    },
  );

  console.log('Permissions initialized.');
  console.log('Roles initialized.');
  console.log('Business units initialized.');
  console.log('Systems initialized.');
  console.log('Ticket categories initialized.');
  console.log('Administrator initialization completed.');

  console.log('NusaDigi database seeding completed.');
}

// ==================================================
// EXECUTION
// ==================================================

try {
  await main();
} catch (error: unknown) {
  console.error('Database seeding failed.');

  if (error instanceof Error) {
    console.error(`Error type: ${error.name}`);
    console.error(`Error message: ${error.message}`);
  } else {
    console.error('An unknown error occurred.');
  }

  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
