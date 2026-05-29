import { getBookings, getStylistsForService } from './store';
import { getWeekdaySlots, getSaturdaySlots, getSundaySlots, getSettings } from './settings';

export interface TimeSlot {
  time: string;
  available: boolean;
  totalCapacity: number;
  bookedCount: number;
  remainingSlots: number;
}

export function getAllTimeSlots(): string[] { return getWeekdaySlots(); }
export const allTimeSlots = getWeekdaySlots();
export const sundayTimeSlots = getSundaySlots();

function parseTimeToMinutes(time: string): number {
  const [hourStr, minutePart] = time.split(':');
  const isPM = time.includes('PM');
  let hour = parseInt(hourStr);
  if (isPM && hour !== 12) hour += 12;
  if (!isPM && hour === 12) hour = 0;
  const minute = parseInt(minutePart);
  return hour * 60 + minute;
}

function normalizeDate(input: string): string {
  const d = new Date(input);
  if (isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Normalize a stored blocked-slot time to 12h format for comparison.
 * Handles both legacy 24h ("14:30") and current 12h ("2:30 PM") storage formats.
 */
function normalizeBlockedTime(t: string): string {
  if (!t) return '';
  if (t.includes('AM') || t.includes('PM')) return t;
  // 24h format e.g. "14:30" — convert to 12h
  const [h, m] = t.split(':').map(Number);
  if (isNaN(h) || isNaN(m)) return t;
  const period = h >= 12 ? 'PM' : 'AM';
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${displayH}:${m.toString().padStart(2, '0')} ${period}`;
}

/**
 * ACTIVE booking: one that occupies a slot.
 * cancelled and completed bookings are excluded — they free the slot.
 */
function isActiveBooking(status: string): boolean {
  return status !== 'cancelled' && status !== 'completed';
}

export function getAvailableTimeSlots(dateString: string, serviceId?: string): TimeSlot[] {
  if (!dateString) return [];

  const normalized = normalizeDate(dateString);
  if (!normalized) return [];

  const todayStr = getTodayStr();
  if (normalized < todayStr) return [];

  const isToday = normalized === todayStr;

  const [y, m, d] = normalized.split('-').map(Number);
  const dayOfWeek = new Date(y, m - 1, d).getDay();

  let baseSlots: string[];
  if (dayOfWeek === 0) baseSlots = getSundaySlots();
  else if (dayOfWeek === 6) baseSlots = getSaturdaySlots();
  else baseSlots = getWeekdaySlots();

  const qualifiedStylists = serviceId ? getStylistsForService(serviceId) : [];
  const capacity = serviceId ? Math.max(1, qualifiedStylists.length) : 1;

  const settings = getSettings();

  // Entire date is blocked → all slots unavailable
  if (settings.blockedDates && settings.blockedDates.includes(normalized)) {
    return baseSlots.map(time => ({ time, available: false, totalCapacity: 0, bookedCount: 0, remainingSlots: 0 }));
  }

  // Build normalized set of blocked times for this date (handles both 24h and 12h stored formats)
  const blockedSlotsForDate = new Set(
    (settings.blockedSlots || [])
      .filter(bs => bs.date === normalized)
      .map(bs => normalizeBlockedTime(bs.time))
  );

  // Only ACTIVE bookings occupy slots (cancelled + completed do NOT count)
  const allBookings = getBookings().filter(b => b.date === normalized && isActiveBooking(b.status));
  const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes();

  return baseSlots.map(time => {
    let bookedCount = 0;
    if (serviceId && qualifiedStylists.length > 0) {
      // Count bookings where a qualified stylist is booked at this time
      bookedCount = allBookings.filter(b =>
        b.time === time && qualifiedStylists.some(s => s.id === b.stylistId)
      ).length;
      // Also count same-service bookings without a stylist
      bookedCount += allBookings.filter(b =>
        b.time === time && b.serviceId === serviceId && !b.stylistId
      ).length;
    } else {
      bookedCount = allBookings.filter(b => b.time === time).length;
    }

    const remainingSlots = Math.max(0, capacity - bookedCount);
    let available = remainingSlots > 0;

    // Admin-blocked specific slot
    if (available && blockedSlotsForDate.has(time)) {
      available = false;
    }

    // Today: disable slots within 30 min of now
    if (isToday && available) {
      if (parseTimeToMinutes(time) <= nowMinutes + 30) {
        available = false;
      }
    }

    return {
      time,
      available,
      totalCapacity: capacity,
      bookedCount,
      remainingSlots: available ? remainingSlots : 0,
    };
  });
}

/**
 * Returns stylists who can perform the service AND are not already booked
 * for that date+time with an ACTIVE booking.
 */
export function getAvailableStylistsForSlot(serviceId: string, date: string, time: string) {
  const qualifiedStylists = getStylistsForService(serviceId);
  const bookings = getBookings().filter(
    b => b.date === date && b.time === time && isActiveBooking(b.status)
  );
  const bookedStylistIds = new Set(bookings.map(b => b.stylistId));
  return qualifiedStylists.filter(s => !bookedStylistIds.has(s.id));
}

export function isSlotAvailable(date: string, time: string, serviceId?: string): boolean {
  const slots = getAvailableTimeSlots(date, serviceId);
  return slots.find(s => s.time === time)?.available || false;
}

export function getDayName(dateString: string): string {
  const d = new Date(dateString);
  return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()];
}

export function formatDate(dateString: string): string {
  const d = new Date(dateString);
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
