import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const competitions = [
  {
    name: "Weekly 8-Ball Knockout",
    game: "8-Ball",
    format: "Knockout",
    prize: 500,
    entryFee: 10,
    maxPlayers: 32,
    startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
  },
  {
    name: "Baloot Championship",
    game: "Baloot",
    format: "Round-Robin",
    prize: 1000,
    entryFee: 25,
    maxPlayers: 16,
    startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5),
  },
  {
    name: "Classic Chess Masters",
    game: "Chess",
    format: "Knockout",
    prize: 300,
    entryFee: 5,
    maxPlayers: 64,
    startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
  },
  {
    name: "Uno Party Cup",
    game: "Uno",
    format: "League",
    prize: 150,
    entryFee: 3,
    maxPlayers: 48,
    startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
  },
  {
    name: "Carrom Open",
    game: "Carrom",
    format: "Knockout",
    prize: 400,
    entryFee: 8,
    maxPlayers: 32,
    startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
  },
  {
    name: "Ping Pong Rapid Cup",
    game: "Ping Pong",
    format: "League",
    prize: 250,
    entryFee: 6,
    maxPlayers: 24,
    startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 4),
  },
];

async function main() {
  for (const comp of competitions) {
    const existing = await prisma.competition.findFirst({
      where: { name: comp.name },
    });
    if (!existing) {
      await prisma.competition.create({ data: comp });
      console.log("Created:", comp.name);
    } else {
      console.log("Skipped (exists):", comp.name);
    }
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
