import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const competitions = [
  {
    name: "Weekly 8-Ball Knockout",
    game: "8-Ball",
    format: "Knockout",
    prize: 1800,
    entryFee: 40,
    maxPlayers: 32,
    startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
  },
  {
    name: "Baloot Championship",
    game: "Baloot",
    format: "Round-Robin",
    prize: 3700,
    entryFee: 90,
    maxPlayers: 16,
    startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5),
  },
  {
    name: "Classic Chess Masters",
    game: "Chess",
    format: "Knockout",
    prize: 1100,
    entryFee: 20,
    maxPlayers: 64,
    startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
  },
  {
    name: "Uno Party Cup",
    game: "Uno",
    format: "League",
    prize: 550,
    entryFee: 12,
    maxPlayers: 48,
    startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
  },
  {
    name: "Carrom Open",
    game: "Carrom",
    format: "Knockout",
    prize: 1500,
    entryFee: 30,
    maxPlayers: 32,
    startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
  },
  {
    name: "Ping Pong Rapid Cup",
    game: "Ping Pong",
    format: "League",
    prize: 900,
    entryFee: 25,
    maxPlayers: 24,
    startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 4),
  },
];

async function main() {
  for (const comp of competitions) {
    const existing = await prisma.competition.findFirst({ where: { name: comp.name } });
    if (!existing) {
      await prisma.competition.create({ data: comp });
      console.log("Created competition:", comp.name);
    } else {
      console.log("Skipped (exists):", comp.name);
    }
  }

  const adminEmail = process.env.ADMIN_EMAIL || "admin@larnce.store";
  const admin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!admin) {
    await prisma.user.create({
      data: {
        name: "Admin",
        email: adminEmail,
        password: await bcrypt.hash(process.env.ADMIN_PASSWORD || "admin12345", 10),
        role: "ADMIN",
        emailVerified: new Date(),
      },
    });
    console.log("Created admin user:", adminEmail);
  } else {
    console.log("Skipped (exists): admin user");
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
