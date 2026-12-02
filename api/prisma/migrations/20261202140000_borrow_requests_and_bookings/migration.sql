CREATE TYPE "BorrowStatus" AS ENUM ('REQUESTED','APPROVED','BORROWED','RETURNED','OVERDUE','CANCELLED');
CREATE TYPE "BookingStatus" AS ENUM ('PENDING','CONFIRMED','CANCELLED','COMPLETED');
CREATE TABLE "BorrowRequest" (
 "id" TEXT NOT NULL, "userId" TEXT NOT NULL, "bookId" TEXT NOT NULL, "bookTitle" TEXT NOT NULL, "bookAuthor" TEXT NOT NULL,
 "status" "BorrowStatus" NOT NULL DEFAULT 'REQUESTED', "requestDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "dueDate" TIMESTAMP(3), "returnDate" TIMESTAMP(3), "fineAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
 CONSTRAINT "BorrowRequest_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Space" (
 "id" TEXT NOT NULL, "name" TEXT NOT NULL, "description" TEXT, "capacity" INTEGER NOT NULL DEFAULT 1,
 "isActive" BOOLEAN NOT NULL DEFAULT true, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "Space_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Booking" (
 "id" TEXT NOT NULL, "userId" TEXT NOT NULL, "spaceId" TEXT NOT NULL, "date" DATE NOT NULL,
 "startTime" TIMESTAMP(3) NOT NULL, "endTime" TIMESTAMP(3) NOT NULL, "status" "BookingStatus" NOT NULL DEFAULT 'CONFIRMED',
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "Booking_pkey" PRIMARY KEY ("id"), CONSTRAINT "Booking_time_order_check" CHECK ("endTime" > "startTime")
);
CREATE UNIQUE INDEX "Space_name_key" ON "Space"("name");
CREATE INDEX "BorrowRequest_userId_status_idx" ON "BorrowRequest"("userId","status");
CREATE INDEX "BorrowRequest_bookId_status_idx" ON "BorrowRequest"("bookId","status");
CREATE INDEX "Booking_spaceId_date_status_idx" ON "Booking"("spaceId","date","status");
CREATE INDEX "Booking_userId_date_idx" ON "Booking"("userId","date");
ALTER TABLE "BorrowRequest" ADD CONSTRAINT "BorrowRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "BorrowRequest" ADD CONSTRAINT "BorrowRequest_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_spaceId_fkey" FOREIGN KEY ("spaceId") REFERENCES "Space"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
