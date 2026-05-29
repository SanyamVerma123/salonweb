export interface SiteSettings {
  siteName: string;
  tagline: string;
  heroBadge: string;
  heroHeading1: string;
  heroHeading2: string;
  heroSubheading: string;
  address: string;
  phone: string;
  email: string;
  whatsapp: string;
  instagram: string;
  facebook: string;
  youtube: string;
  weekdayOpen: string;
  weekdayClose: string;
  saturdayOpen: string;
  saturdayClose: string;
  sundayOpen: string;
  sundayClose: string;
  slotGapMinutes: number;
  adminUsername: string;
  adminPassword: string;
  accentColor: string;
  primaryFont: string;
  blockedDates: string[];
  blockedSlots: { date: string; time: string }[];
  galleryCenterImageId: string;
}

const defaultSettings: SiteSettings = {
  siteName: 'Lumière Salon & Spa',
  tagline: 'Salon & Spa',
  heroBadge: 'Award-Winning Salon Since 2012',
  heroHeading1: 'Where Beauty',
  heroHeading2: 'Meets Artistry',
  heroSubheading: 'Experience the luxury of personalised hair and beauty services, crafted by our team of expert stylists in a serene, welcoming atmosphere.',
  address: '42, MG Road, Indiranagar, Bengaluru, Karnataka 560038',
  phone: '+91 98765 43210',
  email: 'hello@lumieresalon.in',
  whatsapp: 'https://wa.me/919876543210',
  instagram: 'https://instagram.com/lumieresalon',
  facebook: 'https://facebook.com/lumieresalon',
  youtube: 'https://youtube.com/@lumieresalon',
  weekdayOpen: '10:00',
  weekdayClose: '21:00',
  saturdayOpen: '10:00',
  saturdayClose: '20:00',
  sundayOpen: '10:00',
  sundayClose: '19:00',
  slotGapMinutes: 30,
  adminUsername: 'admin',
  adminPassword: 'admin123',
  accentColor: '#b08d5b',
  primaryFont: 'Cormorant Garamond',
  blockedDates: [],
  blockedSlots: [],
  galleryCenterImageId: '',
};

const SETTINGS_KEY = 'lumiere_settings';

function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  const stored = localStorage.getItem(key);
  if (!stored) return defaultValue;
  try { return { ...defaultValue, ...JSON.parse(stored) }; } catch { return defaultValue; }
}

function setToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

export function getSettings(): SiteSettings { return getFromStorage(SETTINGS_KEY, defaultSettings); }
export function saveSettings(settings: SiteSettings): void { setToStorage(SETTINGS_KEY, settings); }
export function updateSettings(updates: Partial<SiteSettings>): void { saveSettings({ ...getSettings(), ...updates }); }

function parse24h(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function formatDisplay(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const period = h >= 12 ? 'PM' : 'AM';
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${displayH}:${m.toString().padStart(2, '0')} ${period}`;
}

export function to12h(t: string): string {
  if (!t) return '';
  if (t.includes('AM') || t.includes('PM')) return t;
  return formatDisplay(parse24h(t));
}

export function generateTimeSlots(openTime: string, closeTime: string, gapMinutes?: number): string[] {
  const gap = gapMinutes || getSettings().slotGapMinutes || 30;
  const start = parse24h(openTime);
  const end = parse24h(closeTime);
  const slots: string[] = [];
  for (let t = start; t < end; t += gap) {
    slots.push(formatDisplay(t));
  }
  return slots;
}

export function getWeekdaySlots(): string[] { const s = getSettings(); return generateTimeSlots(s.weekdayOpen, s.weekdayClose, s.slotGapMinutes); }
export function getSaturdaySlots(): string[] { const s = getSettings(); return generateTimeSlots(s.saturdayOpen, s.saturdayClose, s.slotGapMinutes); }
export function getSundaySlots(): string[] { const s = getSettings(); return generateTimeSlots(s.sundayOpen, s.sundayClose, s.slotGapMinutes); }
