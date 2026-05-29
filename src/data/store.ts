// Central data store with localStorage persistence

export interface Service {
  id: string;
  icon: string;
  title: string;
  description: string;
  fullDescription: string;
  price: string;
  priceValue: number;
  duration: string;
  image: string;
  category: 'hair' | 'beauty' | 'spa' | 'bridal';
  popular: boolean;
}

export interface Stylist {
  id: string;
  name: string;
  role: string;
  specialty: string;
  experience: string;
  image: string;
  bio: string;
  instagram: string;
  skills: string[];
  availability: string;
  serviceIds: string[]; // services this stylist can perform
  password: string; // for member login
  phone: string;
  email: string;
}

export interface Booking {
  id: string;
  name: string;
  email: string;
  phone: string;
  serviceId: string;
  serviceName: string;
  stylistId: string;
  stylistName: string;
  date: string;
  time: string;
  notes: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  price: number;
  paid: boolean;
  createdAt: string;
}

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  category: 'interior' | 'work' | 'team';
}

const defaultServices: Service[] = [
  { id: '1', icon: 'Scissors', title: 'Precision Cuts', description: 'Expert cuts tailored to your face shape and lifestyle.', fullDescription: 'Our precision cuts are more than just a haircut – they are a personalized experience. Our expert stylists analyze your face shape, hair texture, lifestyle, and personal style to create a cut that enhances your natural beauty.', price: '₹999', priceValue: 999, duration: '45–60 min', image: 'https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=800', category: 'hair', popular: true },
  { id: '2', icon: 'Palette', title: 'Colour & Highlights', description: 'Full spectrum colour services including balayage and ombré.', fullDescription: 'Transform your look with our comprehensive colour services. We offer balayage, ombré, foiling, global colour, and corrective colour services with guaranteed colour longevity.', price: '₹2,499', priceValue: 2499, duration: '90–180 min', image: 'https://images.pexels.com/photos/3993467/pexels-photo-3993467.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=800', category: 'hair', popular: true },
  { id: '3', icon: 'Crown', title: 'Bridal & Events', description: 'Unforgettable styling for your most special occasions.', fullDescription: 'Your special day deserves nothing but perfection. Our bridal packages include trials, day-of styling, and touch-ups throughout your event.', price: '₹4,999', priceValue: 4999, duration: '120+ min', image: 'https://images.pexels.com/photos/1488315/pexels-photo-1488315.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=800', category: 'bridal', popular: true },
  { id: '4', icon: 'Sparkles', title: 'Hair Spa & Repair', description: 'Deep conditioning and bond repair treatments.', fullDescription: 'Revitalize damaged hair with our luxurious hair spa treatments including deep conditioning, keratin smoothing, and Olaplex bond repair.', price: '₹1,999', priceValue: 1999, duration: '60–90 min', image: 'https://images.pexels.com/photos/3993310/pexels-photo-3993310.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=800', category: 'spa', popular: false },
  { id: '5', icon: 'Gem', title: 'Premium Facials', description: 'Customised facial treatments for radiant skin.', fullDescription: 'Experience the ultimate in skincare with our premium facial treatments using luxury organic products from renowned brands.', price: '₹1,499', priceValue: 1499, duration: '45–75 min', image: 'https://images.pexels.com/photos/3985329/pexels-photo-3985329.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=800', category: 'beauty', popular: false },
  { id: '6', icon: 'Wind', title: 'Blowouts & Styling', description: 'Professional blowouts for everyday luxury.', fullDescription: 'Walk in and walk out transformed with our expert blowout and styling services for any occasion.', price: '₹799', priceValue: 799, duration: '30–45 min', image: 'https://images.pexels.com/photos/3993320/pexels-photo-3993320.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=800', category: 'hair', popular: true },
  { id: '7', icon: 'Heart', title: 'Spa & Wellness', description: 'Rejuvenating massages and holistic beauty rituals.', fullDescription: 'Escape the stress of daily life with our comprehensive spa and wellness treatments.', price: '₹1,299', priceValue: 1299, duration: '60–90 min', image: 'https://images.pexels.com/photos/3997993/pexels-photo-3997993.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=800', category: 'spa', popular: false },
  { id: '8', icon: 'Flower2', title: 'Mehendi & Nail Art', description: 'Exquisite mehendi designs and contemporary nail art.', fullDescription: 'Celebrate traditions with our beautiful mehendi designs and premium nail art services.', price: '₹599', priceValue: 599, duration: '30–60 min', image: 'https://images.pexels.com/photos/939836/pexels-photo-939836.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=800', category: 'beauty', popular: false },
  { id: '9', icon: 'HandHeart', title: 'Threading & Waxing', description: 'Gentle, precise hair removal with expert care.', fullDescription: 'Experience smooth, flawless skin with our professional hair removal services.', price: '₹299', priceValue: 299, duration: '15–45 min', image: 'https://images.pexels.com/photos/3985360/pexels-photo-3985360.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=800', category: 'beauty', popular: true },
  { id: '10', icon: 'Palette', title: 'Makeup Studio', description: 'Flawless looks from subtle glam to dramatic party makeup.', fullDescription: 'Let our certified makeup artists create your perfect look with premium products.', price: '₹1,999', priceValue: 1999, duration: '45–90 min', image: 'https://images.pexels.com/photos/457701/pexels-photo-457701.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=800', category: 'beauty', popular: true },
];

const defaultStylists: Stylist[] = [
  { id: '1', name: 'Priya Sharma', role: 'Master Stylist & Founder', specialty: 'Precision Cuts, Bridal', experience: '15+ years', image: 'https://images.pexels.com/photos/3993458/pexels-photo-3993458.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=450', bio: 'Priya founded Lumière with a vision to bring world-class styling to India. Trained in Paris and London.', instagram: 'https://instagram.com', skills: ['Precision Cutting', 'Bridal Styling', 'Hair Consultation', 'Color Direction'], availability: 'Mon-Sat, 10 AM - 7 PM', serviceIds: ['1', '2', '3', '6'], password: 'priya123', phone: '+91 98765 00001', email: 'priya@lumieresalon.in' },
  { id: '2', name: 'Ananya Iyer', role: 'Senior Colourist', specialty: 'Balayage, Global Colour', experience: '10+ years', image: 'https://images.pexels.com/photos/8834020/pexels-photo-8834020.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=450', bio: 'Ananya is our colour wizard with advanced certifications from Wella and L\'Oréal.', instagram: 'https://instagram.com', skills: ['Balayage', 'Colour Correction', 'Global Colour', 'Highlights'], availability: 'Tue-Sun, 11 AM - 8 PM', serviceIds: ['2', '6', '1'], password: 'ananya123', phone: '+91 98765 00002', email: 'ananya@lumieresalon.in' },
  { id: '3', name: 'Meera Kapoor', role: 'Style Director', specialty: 'Updos, Extensions', experience: '12+ years', image: 'https://images.pexels.com/photos/3992856/pexels-photo-3992856.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=450', bio: 'Meera specializes in creating show-stopping updos and seamless hair extensions.', instagram: 'https://instagram.com', skills: ['Updos', 'Extensions', 'Event Styling', 'Hair Texturing'], availability: 'Mon-Fri, 10 AM - 6 PM', serviceIds: ['1', '3', '6', '10'], password: 'meera123', phone: '+91 98765 00003', email: 'meera@lumieresalon.in' },
  { id: '4', name: 'Rohan Malhotra', role: 'Creative Stylist', specialty: 'Modern Cuts, Textures', experience: '8+ years', image: 'https://images.pexels.com/photos/8468140/pexels-photo-8468140.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=450', bio: 'Rohan brings a fresh, contemporary perspective to hair styling.', instagram: 'https://instagram.com', skills: ['Modern Cuts', 'Textured Styles', 'Men\'s Grooming', 'Trend Styling'], availability: 'Wed-Mon, 12 PM - 9 PM', serviceIds: ['1', '6', '4'], password: 'rohan123', phone: '+91 98765 00004', email: 'rohan@lumieresalon.in' },
  { id: '5', name: 'Kavitha Reddy', role: 'Bridal Specialist', specialty: 'Bridal Makeup, Mehendi', experience: '11+ years', image: 'https://images.pexels.com/photos/3992860/pexels-photo-3992860.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=450', bio: 'Kavitha has made over 500 brides look their absolute best.', instagram: 'https://instagram.com', skills: ['Bridal Makeup', 'HD Makeup', 'Mehendi', 'Draping'], availability: 'By Appointment', serviceIds: ['3', '5', '8', '10'], password: 'kavitha123', phone: '+91 98765 00005', email: 'kavitha@lumieresalon.in' },
  { id: '6', name: 'Arjun Nair', role: 'Spa Therapist', specialty: 'Hair Spa, Scalp Treatments', experience: '7+ years', image: 'https://images.pexels.com/photos/3993290/pexels-photo-3993290.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=600&w=450', bio: 'Arjun is our wellness expert with training in Ayurvedic therapies.', instagram: 'https://instagram.com', skills: ['Hair Spa', 'Scalp Therapy', 'Aromatherapy', 'Keratin Treatments'], availability: 'Mon-Sat, 10 AM - 8 PM', serviceIds: ['4', '7', '9'], password: 'arjun123', phone: '+91 98765 00006', email: 'arjun@lumieresalon.in' },
];

const defaultGallery: GalleryImage[] = [
  { id: '1', src: 'https://images.pexels.com/photos/7195803/pexels-photo-7195803.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=500&w=500', alt: 'Elegant salon styling station', category: 'interior' },
  { id: '2', src: 'https://images.pexels.com/photos/7195812/pexels-photo-7195812.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=400&w=400', alt: 'Luxury backwash station', category: 'interior' },
  { id: '3', src: 'https://images.pexels.com/photos/3993290/pexels-photo-3993290.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=400&w=400', alt: 'Professional stylist at work', category: 'work' },
  { id: '4', src: 'https://images.pexels.com/photos/7195811/pexels-photo-7195811.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=400&w=600', alt: 'Modern beauty salon backwash area', category: 'interior' },
  { id: '5', src: 'https://images.pexels.com/photos/13068377/pexels-photo-13068377.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=400&w=400', alt: 'Premium styling products display', category: 'interior' },
  { id: '6', src: 'https://images.pexels.com/photos/3992860/pexels-photo-3992860.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=400&w=400', alt: 'Stylist in modern salon', category: 'team' },
];

const SERVICES_KEY = 'lumiere_services';
const STYLISTS_KEY = 'lumiere_stylists';
const BOOKINGS_KEY = 'lumiere_bookings';
const GALLERY_KEY = 'lumiere_gallery';

function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : defaultValue;
}

function setToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

export function getServices(): Service[] { return getFromStorage(SERVICES_KEY, defaultServices); }
export function getServiceById(id: string): Service | undefined { return getServices().find(s => s.id === id); }
export function saveServices(services: Service[]): void { setToStorage(SERVICES_KEY, services); }
export function addService(service: Omit<Service, 'id'>): Service { const ss = getServices(); const n = { ...service, id: Date.now().toString() }; ss.push(n); saveServices(ss); return n; }
export function updateService(id: string, updates: Partial<Service>): void { const ss = getServices(); const i = ss.findIndex(s => s.id === id); if (i !== -1) { ss[i] = { ...ss[i], ...updates }; saveServices(ss); } }
export function deleteService(id: string): void { saveServices(getServices().filter(s => s.id !== id)); }

export function getStylists(): Stylist[] { return getFromStorage(STYLISTS_KEY, defaultStylists); }
export function getStylistById(id: string): Stylist | undefined { return getStylists().find(s => s.id === id); }
export function saveStylists(stylists: Stylist[]): void { setToStorage(STYLISTS_KEY, stylists); }
export function addStylist(stylist: Omit<Stylist, 'id'>): Stylist { const ss = getStylists(); const n = { ...stylist, id: Date.now().toString() }; ss.push(n); saveStylists(ss); return n; }
export function updateStylist(id: string, updates: Partial<Stylist>): void { const ss = getStylists(); const i = ss.findIndex(s => s.id === id); if (i !== -1) { ss[i] = { ...ss[i], ...updates }; saveStylists(ss); } }
export function deleteStylist(id: string): void { saveStylists(getStylists().filter(s => s.id !== id)); }

// Get stylists who can perform a specific service
export function getStylistsForService(serviceId: string): Stylist[] {
  return getStylists().filter(s => s.serviceIds && s.serviceIds.includes(serviceId));
}

export function getBookings(): Booking[] { return getFromStorage(BOOKINGS_KEY, []); }
export function getBookingById(id: string): Booking | undefined { return getBookings().find(b => b.id === id); }
export function saveBookings(bookings: Booking[]): void { setToStorage(BOOKINGS_KEY, bookings); }
export function addBooking(booking: Omit<Booking, 'id' | 'createdAt'>): Booking { const bs = getBookings(); const n = { ...booking, id: Date.now().toString(), createdAt: new Date().toISOString() }; bs.push(n); saveBookings(bs); return n; }
export function updateBooking(id: string, updates: Partial<Booking>): void { const bs = getBookings(); const i = bs.findIndex(b => b.id === id); if (i !== -1) { bs[i] = { ...bs[i], ...updates }; saveBookings(bs); } }
export function deleteBooking(id: string): void { saveBookings(getBookings().filter(b => b.id !== id)); }

// Bookings for a specific stylist
export function getBookingsForStylist(stylistId: string): Booking[] {
  return getBookings().filter(b => b.stylistId === stylistId);
}

// Stylist analytics
export function getStylistAnalytics(stylistId: string) {
  const bookings = getBookingsForStylist(stylistId);
  const services = getServices();
  return {
    totalBookings: bookings.length,
    completedBookings: bookings.filter(b => b.status === 'completed').length,
    pendingBookings: bookings.filter(b => b.status === 'pending').length,
    confirmedBookings: bookings.filter(b => b.status === 'confirmed').length,
    cancelledBookings: bookings.filter(b => b.status === 'cancelled').length,
    totalRevenue: bookings.filter(b => b.paid && b.status !== 'cancelled').reduce((s, b) => s + b.price, 0),
    pendingPayments: bookings.filter(b => !b.paid && b.status !== 'cancelled').reduce((s, b) => s + b.price, 0),
    todayBookings: bookings.filter(b => b.date === new Date().toISOString().split('T')[0]),
    recentBookings: [...bookings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 10),
    serviceBreakdown: services.map(svc => ({ name: svc.title, count: bookings.filter(b => b.serviceId === svc.id).length, revenue: bookings.filter(b => b.serviceId === svc.id && b.paid).reduce((s, b) => s + b.price, 0) })).filter(s => s.count > 0).sort((a, b) => b.count - a.count),
    clients: [...new Map(bookings.map(b => [b.phone, { name: b.name, phone: b.phone, email: b.email, visits: bookings.filter(x => x.phone === b.phone).length, totalSpent: bookings.filter(x => x.phone === b.phone && x.paid).reduce((s, x) => s + x.price, 0) }])).values()].sort((a, b) => b.visits - a.visits),
  };
}

export function getGallery(): GalleryImage[] { return getFromStorage(GALLERY_KEY, defaultGallery); }
export function saveGallery(images: GalleryImage[]): void { setToStorage(GALLERY_KEY, images); }
export function addGalleryImage(image: Omit<GalleryImage, 'id'>): GalleryImage { const imgs = getGallery(); const n = { ...image, id: Date.now().toString() }; imgs.push(n); saveGallery(imgs); return n; }
export function deleteGalleryImage(id: string): void { saveGallery(getGallery().filter(img => img.id !== id)); }

export function getAnalytics() {
  const bookings = getBookings();
  const services = getServices();
  return {
    totalBookings: bookings.length,
    completedBookings: bookings.filter(b => b.status === 'completed').length,
    pendingBookings: bookings.filter(b => b.status === 'pending').length,
    confirmedBookings: bookings.filter(b => b.status === 'confirmed').length,
    cancelledBookings: bookings.filter(b => b.status === 'cancelled').length,
    totalRevenue: bookings.filter(b => b.paid && b.status !== 'cancelled').reduce((sum, b) => sum + b.price, 0),
    pendingPayments: bookings.filter(b => !b.paid && b.status !== 'cancelled').reduce((sum, b) => sum + b.price, 0),
    servicePopularity: services.map(svc => ({ name: svc.title, count: bookings.filter(b => b.serviceId === svc.id).length })).sort((a, b) => b.count - a.count),
    recentBookings: [...bookings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5),
    todayBookings: bookings.filter(b => b.date === new Date().toISOString().split('T')[0]),
    totalServices: services.length,
    totalStylists: getStylists().length,
  };
}
