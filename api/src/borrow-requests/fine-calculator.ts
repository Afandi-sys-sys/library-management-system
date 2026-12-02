export function calculateFine(dueDate: Date, returnDate: Date, ratePerDay = 10): number {
  const dayMs = 24 * 60 * 60 * 1000;
  const daysLate = Math.max(0, Math.ceil((returnDate.getTime() - dueDate.getTime()) / dayMs));
  return daysLate * ratePerDay;
}
