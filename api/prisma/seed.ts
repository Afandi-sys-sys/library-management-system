import "dotenv/config";
import * as bcrypt from "bcrypt";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting library database seeding...");

  // 1. Create genres
  const genres = [
    "Horror / Thriller",
    "Technology",
    "Classics",
    "Science",
  ];

  const genreRecords: Record<string, string> = {};

  for (const name of genres) {
    const genre = await prisma.genre.upsert({
      where: { name },
      update: {},
      create: { name },
    });

    genreRecords[name] = genre.id;
  }

  // 2. Create books
  const books = [
    // HORROR / THRILLER
    {
      title: "The Shining",
      author: "Stephen King",
      isbn: "DEMO-HT-001",
      genre: "Horror / Thriller",
      totalCopies: 3,
      publishedYear: 1977,
    },
    {
      title: "Dracula",
      author: "Bram Stoker",
      isbn: "DEMO-HT-002",
      genre: "Horror / Thriller",
      totalCopies: 3,
      publishedYear: 1897,
    },
    {
      title: "Gone Girl",
      author: "Gillian Flynn",
      isbn: "DEMO-HT-003",
      genre: "Horror / Thriller",
      totalCopies: 3,
      publishedYear: 2012,
    },
    {
      title: "The Silent Patient",
      author: "Alex Michaelides",
      isbn: "DEMO-HT-004",
      genre: "Horror / Thriller",
      totalCopies: 3,
      publishedYear: 2019,
    },

    // TECHNOLOGY
    {
      title: "Clean Code",
      author: "Robert C. Martin",
      isbn: "DEMO-TECH-001",
      genre: "Technology",
      totalCopies: 3,
      publishedYear: 2008,
    },
    {
      title: "The Pragmatic Programmer",
      author: "Andrew Hunt and David Thomas",
      isbn: "DEMO-TECH-002",
      genre: "Technology",
      totalCopies: 3,
      publishedYear: 1999,
    },
    {
      title: "Code Complete",
      author: "Steve McConnell",
      isbn: "DEMO-TECH-003",
      genre: "Technology",
      totalCopies: 3,
      publishedYear: 1993,
    },
    {
      title: "Introduction to Algorithms",
      author: "Thomas H. Cormen and others",
      isbn: "DEMO-TECH-004",
      genre: "Technology",
      totalCopies: 3,
      publishedYear: 1990,
    },

    // CLASSICS
    {
      title: "Pride and Prejudice",
      author: "Jane Austen",
      isbn: "DEMO-CLASS-001",
      genre: "Classics",
      totalCopies: 3,
      publishedYear: 1813,
    },
    {
      title: "1984",
      author: "George Orwell",
      isbn: "DEMO-CLASS-002",
      genre: "Classics",
      totalCopies: 3,
      publishedYear: 1949,
    },
    {
      title: "Great Expectations",
      author: "Charles Dickens",
      isbn: "DEMO-CLASS-003",
      genre: "Classics",
      totalCopies: 3,
      publishedYear: 1861,
    },
    {
      title: "The Great Gatsby",
      author: "F. Scott Fitzgerald",
      isbn: "DEMO-CLASS-004",
      genre: "Classics",
      totalCopies: 3,
      publishedYear: 1925,
    },

    // SCIENCE
    {
      title: "A Brief History of Time",
      author: "Stephen Hawking",
      isbn: "DEMO-SCI-001",
      genre: "Science",
      totalCopies: 3,
      publishedYear: 1988,
    },
    {
      title: "Cosmos",
      author: "Carl Sagan",
      isbn: "DEMO-SCI-002",
      genre: "Science",
      totalCopies: 3,
      publishedYear: 1980,
    },
    {
      title: "The Selfish Gene",
      author: "Richard Dawkins",
      isbn: "DEMO-SCI-003",
      genre: "Science",
      totalCopies: 3,
      publishedYear: 1976,
    },
    {
      title: "The Origin of Species",
      author: "Charles Darwin",
      isbn: "DEMO-SCI-004",
      genre: "Science",
      totalCopies: 3,
      publishedYear: 1859,
    },
  ];

  for (const book of books) {
    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {
        title: book.title,
        author: book.author,
        publishedYear: book.publishedYear,
        totalCopies: book.totalCopies,
        genreId: genreRecords[book.genre],
      },
      create: {
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        publishedYear: book.publishedYear,
        totalCopies: book.totalCopies,
        genreId: genreRecords[book.genre],
      },
    });
  }

  const spaces = [
    { name: "Study Room A", description: "Quiet study room", capacity: 4 },
    { name: "Study Room B", description: "Group study room", capacity: 6 },
    { name: "Individual Desk 1", description: "Individual study desk", capacity: 1 },
  ];
  for (const space of spaces) {
    await prisma.space.upsert({ where: { name: space.name }, update: { description: space.description, capacity: space.capacity, isActive: true }, create: space });
  }
  console.log("3 study spaces created or confirmed.");
\n  const librarianEmail = process.env.LIBRARIAN_EMAIL?.trim().toLowerCase();
  const librarianPassword = process.env.LIBRARIAN_PASSWORD;
  const librarianName = process.env.LIBRARIAN_NAME ?? "Library Librarian";

  if (librarianEmail && librarianPassword) {
    if (librarianPassword.length < 10 || librarianPassword.length > 72) {
      throw new Error("LIBRARIAN_PASSWORD must be between 10 and 72 characters");
    }
    const passwordHash = await bcrypt.hash(librarianPassword, 12);
    await prisma.user.upsert({
      where: { email: librarianEmail },
      update: { name: librarianName, passwordHash, role: "LIBRARIAN" },
      create: { name: librarianName, email: librarianEmail, passwordHash, role: "LIBRARIAN" },
    });
    console.log("Librarian account created or updated from environment variables.");
  } else {
    console.warn("Librarian account not seeded: set LIBRARIAN_EMAIL and LIBRARIAN_PASSWORD in .env.");
  }

  console.log("4 genres created or confirmed.");
  console.log("16 books created or updated.");
  console.log("Database seeding completed!");
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });