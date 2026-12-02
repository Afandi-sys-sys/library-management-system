import { calculateFine } from './fine-calculator.js';
describe('calculateFine', () => {
  it('returns zero on time', () => {
    expect(calculateFine(new Date('2026-01-10T00:00:00.000Z'), new Date('2026-01-10T00:00:00.000Z'))).toBe(0);
  });
  it('charges days late', () => {
    expect(calculateFine(new Date('2026-01-10T00:00:00.000Z'), new Date('2026-01-13T00:00:00.000Z'))).toBe(30);
  });
  it('rounds partial days up', () => {
    expect(calculateFine(new Date('2026-01-10T00:00:00.000Z'), new Date('2026-01-10T01:00:00.000Z'))).toBe(10);
  });
});
