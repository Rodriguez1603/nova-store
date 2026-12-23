export interface PickupSlot {
  time: string;
  available: boolean;
}

export interface PickupDay {
  iso: string;
  weekday: string;
  day: number;
  month: string;
  slots: PickupSlot[];
  free: number;
  open: boolean;
  today: boolean;
}

const daysAhead = 14;
const weekdayHours = [9, 10, 11, 12, 13, 14, 15, 16, 17];
const saturdayHours = [9, 10, 11, 12];

const weekdayName = new Intl.DateTimeFormat('es-GT', { weekday: 'short' });
const monthName = new Intl.DateTimeFormat('es-GT', { month: 'short' });
const longDate = new Intl.DateTimeFormat('es-GT', { weekday: 'long', day: 'numeric', month: 'long' });

export function toIso(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function formatDate(iso: string) {
  const [year, month, day] = iso.split('-').map(Number);
  return longDate.format(new Date(year, month - 1, day));
}

function isBusy(productId: number, date: Date, hour: number) {
  return (productId * 7 + date.getDate() * 3 + hour * 5) % 6 === 0;
}

export function pickupDays(productId: number, now = new Date()): PickupDay[] {
  return Array.from({ length: daysAhead }, (_, offset) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const hours = date.getDay() === 0 ? [] : date.getDay() === 6 ? saturdayHours : weekdayHours;
    const slots = hours.map(hour => ({
      time: `${String(hour).padStart(2, '0')}:00`,
      available: !isBusy(productId, date, hour) && (offset > 0 || hour > now.getHours() + 1),
    }));
    const free = slots.filter(slot => slot.available).length;
    return {
      iso: toIso(date),
      weekday: weekdayName.format(date).replace('.', ''),
      day: date.getDate(),
      month: monthName.format(date).replace('.', ''),
      slots,
      free,
      open: free > 0,
      today: offset === 0,
    };
  });
}
