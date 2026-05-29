"use client";

import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, ChevronDown, Star, Scissors, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimeSlot {
  time: string;
  available: boolean;
}

interface DaySchedule {
  date: string;
  dayName: string;
  dayNumber: number;
  fullDate: string;
  slots: TimeSlot[];
  hasAvailability: boolean;
}

interface StylistInfo {
  name: string;
  title: string;
  location: string;
  rating: number;
  reviewCount: number;
  imageUrl: string;
}

interface SalonSchedulingProps {
  stylist?: StylistInfo;
  services?: { id: string; title: string; price: string; priceValue: number }[];
  weekSchedule?: DaySchedule[];
  onServiceChange?: (service: string) => void;
  onTimeSlotSelect?: (day: string, time: string) => void;
  onConfirmBooking?: (data: { service: string; day: string; time: string; dayName: string }) => void;
  onWeekChange?: (direction: "prev" | "next") => void;
  enableAnimations?: boolean;
  className?: string;
  onSubmit?: (name: string, email: string, phone: string) => void;
}

const defaultStylist: StylistInfo = {
  name: "Priya Sharma",
  title: "Master Stylist & Founder",
  location: "Indiranagar, Bengaluru",
  rating: 4.9,
  reviewCount: 2347,
  imageUrl: "https://images.pexels.com/photos/3993458/pexels-photo-3993458.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=200&w=200"
};

const defaultServices = [
  { id: "1", title: "Precision Cut", price: "₹999", priceValue: 999 },
  { id: "2", title: "Colour & Highlights", price: "₹2,499", priceValue: 2499 },
  { id: "6", title: "Blowout & Styling", price: "₹799", priceValue: 799 },
  { id: "3", title: "Bridal Styling", price: "₹4,999", priceValue: 4999 },
];

export function SalonSchedulingCard({
  stylist = defaultStylist,
  services = defaultServices,
  weekSchedule = [],
  onServiceChange,
  onTimeSlotSelect,
  onConfirmBooking,
  onWeekChange,
  enableAnimations = true,
  className,
  onSubmit,
}: SalonSchedulingProps) {
  const [selectedService, setSelectedService] = useState("");
  const [isServiceDropdownOpen, setIsServiceDropdownOpen] = useState(false);
  const [selectedPrice, setSelectedPrice] = useState("");
  const [showConfirmationView, setShowConfirmationView] = useState(false);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<{ day: string; time: string; dayName: string } | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const shouldAnimate = enableAnimations && !shouldReduceMotion;
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedServiceObj = services.find(s => s.id === selectedService);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsServiceDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleServiceChange = (serviceId: string) => {
    setSelectedService(serviceId);
    setIsServiceDropdownOpen(false);
    const svc = services.find(s => s.id === serviceId);
    setSelectedPrice(svc?.price || "");
    onServiceChange?.(serviceId);
  };

  const handleTimeClick = (day: string, time: string, fullDate: string) => {
    setSelectedTimeSlot({ day: fullDate, time, dayName: day });
    setShowConfirmationView(true);
    onTimeSlotSelect?.(fullDate, time);
  };

  const handleBackToMain = () => {
    setShowConfirmationView(false);
    setSelectedTimeSlot(null);
  };

  const handleConfirmBooking = () => {
    if (onSubmit) {
      onSubmit(customerName, customerEmail, customerPhone);
    }
    if (onConfirmBooking && selectedTimeSlot) {
      onConfirmBooking({ service: selectedService, ...selectedTimeSlot });
    }
    setShowConfirmationView(false);
    setShowSuccess(true);
  };

  const handleReset = () => {
    setShowSuccess(false);
    setSelectedService("");
    setSelectedPrice("");
    setSelectedTimeSlot(null);
    setCustomerName("");
    setCustomerEmail("");
    setCustomerPhone("");
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.08 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20, scale: 0.96 },
    visible: { opacity: 1, x: 0, scale: 1, transition: { type: "spring" as const, stiffness: 400, damping: 28, mass: 0.6 } },
  };

  const timeSlotVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { type: "spring" as const, stiffness: 400, damping: 25 } }
  };

  if (showSuccess) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className={cn("bg-white rounded-2xl border border-champagne-dark/10 shadow-xl overflow-hidden max-w-2xl mx-auto", className)}>
        <div className="p-8 text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 20 }} className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center mb-5">
            <Check className="w-10 h-10 text-green-600" />
          </motion.div>
          <h2 className="font-serif text-3xl font-semibold text-text-heading mb-2">Booking Confirmed!</h2>
          <p className="text-text-muted mb-4">Thank you, {customerName || "Guest"}!</p>
          {selectedServiceObj && (
            <div className="bg-champagne-light rounded-xl p-4 mb-6 inline-block mx-auto">
              <p className="font-semibold text-text-heading">{selectedServiceObj.title}</p>
              {selectedTimeSlot && <p className="text-sm text-text-muted mt-1">{selectedTimeSlot.dayName}, {selectedTimeSlot.day} at {selectedTimeSlot.time}</p>}
              <p className="text-accent font-bold mt-2">{selectedPrice}</p>
            </div>
          )}
          <p className="text-text-muted text-sm mb-6">Confirmation will be sent to {customerPhone || customerEmail || "your contact"}</p>
          <button onClick={handleReset} className="px-8 py-3.5 bg-accent text-white font-semibold rounded-full hover:bg-accent-dark transition-all btn-glow">
            Book Another Appointment
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div variants={shouldAnimate ? containerVariants : {}} initial={shouldAnimate ? "hidden" : "visible"} animate="visible" className={cn("bg-white rounded-2xl border border-champagne-dark/10 shadow-xl overflow-hidden max-w-2xl mx-auto relative", className)}>
      <div className="relative h-auto">
        {/* Main Content */}
        <motion.div initial={false} animate={{ y: showConfirmationView ? "-20px" : "0px", opacity: showConfirmationView ? 0.3 : 1, scale: showConfirmationView ? 0.95 : 1 }} transition={{ type: "spring", stiffness: 300, damping: 30, mass: 0.8 }} className="w-full">

          {/* Stylist Profile Header */}
          <motion.div variants={shouldAnimate ? itemVariants : {}} className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4 sm:gap-6">
              <motion.div whileHover={shouldAnimate ? { scale: 1.05 } : {}} className="flex-shrink-0">
                <img src={stylist.imageUrl} alt={stylist.name} className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover" />
              </motion.div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg sm:text-xl font-semibold text-text-heading">{stylist.name}</h2>
                <div className="flex items-center gap-2 text-xs sm:text-sm text-text-muted mt-1">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-gold text-gold" />
                    <span className="font-medium text-text-heading">{stylist.rating}</span>
                    <span className="underline cursor-pointer hover:text-text-heading">({stylist.reviewCount} reviews)</span>
                  </div>
                  <span>•</span>
                  <span>{stylist.title}</span>
                </div>
                <p className="text-xs text-text-muted mt-0.5">{stylist.location}</p>
              </div>
              <motion.div initial={shouldAnimate ? { opacity: 0, scale: 0.8, x: 15 } : {}} animate={{ opacity: 1, scale: 1, x: 0 }} transition={{ delay: 0.3 }} className="text-right flex-shrink-0">
                <p className="text-[10px] sm:text-xs text-text-muted uppercase tracking-wide mb-1">Starting at</p>
                <p className="text-lg sm:text-xl font-bold text-accent">{selectedPrice || "—"}</p>
              </motion.div>
            </div>
          </motion.div>

          {/* Service Selector */}
          <motion.div variants={shouldAnimate ? itemVariants : {}} className="px-5 sm:px-6 pb-4 relative z-50">
            <label className="block text-sm font-medium text-text-heading mb-2">Choose Service *</label>
            <div className="relative z-50" ref={dropdownRef}>
              <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} onClick={() => setIsServiceDropdownOpen(!isServiceDropdownOpen)} aria-expanded={isServiceDropdownOpen} className="w-full flex items-center justify-between p-3 bg-cream rounded-xl border border-champagne-dark/20 hover:border-accent/50 transition-colors text-text-heading">
                <span>{selectedServiceObj ? `${selectedServiceObj.title} — ${selectedServiceObj.price}` : "Select a service"}</span>
                <ChevronDown className={cn("w-4 h-4 text-text-light transition-transform", isServiceDropdownOpen && "rotate-180")} />
              </motion.button>
              <AnimatePresence>
                {isServiceDropdownOpen && (
                  <motion.div initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.96 }} className="absolute top-full left-0 right-0 mt-2 bg-white border border-champagne-dark/15 rounded-xl shadow-xl z-[9999] overflow-hidden">
                    {services.map((svc, i) => (
                      <motion.button key={svc.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} onClick={() => handleServiceChange(svc.id)} className={cn("w-full text-left p-3 hover:bg-champagne-light transition-colors flex justify-between items-center text-text-heading", selectedService === svc.id && "bg-champagne-light")}>
                        <span>{svc.title}</span><span className="text-accent font-semibold text-sm">{svc.price}</span>
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Separator */}
          <motion.div variants={shouldAnimate ? itemVariants : {}} className="mx-5 sm:mx-6 border-t border-champagne-dark/10" />

          {/* Week Navigation */}
          <motion.div variants={shouldAnimate ? itemVariants : {}} className="p-5 sm:p-6 pb-3">
            <div className="flex items-center justify-between">
              <button onClick={() => onWeekChange?.("prev")} className="p-2 hover:bg-champagne-light rounded-lg transition-colors"><ChevronLeft className="w-5 h-5 text-text-muted" /></button>
              <h3 className="font-semibold text-text-heading text-sm">Select Date & Time</h3>
              <button onClick={() => onWeekChange?.("next")} className="p-2 hover:bg-champagne-light rounded-lg transition-colors"><ChevronRight className="w-5 h-5 text-text-muted" /></button>
            </div>
          </motion.div>

          {/* Daily Schedule */}
          <motion.div variants={shouldAnimate ? itemVariants : {}} className="px-5 sm:px-6 pb-6 space-y-4 max-h-[340px] overflow-y-auto">
            {weekSchedule.length > 0 ? weekSchedule.map((day) => (
              <motion.div key={day.fullDate} variants={itemVariants} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-sm text-text-heading">{day.dayName}, {day.date}</h4>
                  {!day.hasAvailability && <span className="text-xs text-text-light">No slots</span>}
                </div>
                {day.hasAvailability && (
                  <motion.div variants={containerVariants} className="flex flex-wrap gap-2">
                    {day.slots.map((slot) => (
                      <motion.button key={`${day.fullDate}-${slot.time}`} variants={timeSlotVariants} whileHover={slot.available ? { scale: 1.05, y: -2 } : {}} whileTap={slot.available ? { scale: 0.98 } : {}} onClick={() => slot.available && handleTimeClick(day.dayName, slot.time, day.fullDate)} disabled={!slot.available} className={cn("px-3 py-1.5 text-xs rounded-lg border transition-all", slot.available ? "bg-white border-champagne-dark/20 text-text-heading hover:border-accent hover:text-accent cursor-pointer" : "bg-cream-dark border-champagne-dark/10 text-text-light/50 cursor-not-allowed")}>
                        {slot.time}
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            )) : (
              <p className="text-center text-text-muted py-8 text-sm">Select a service and date to see available slots</p>
            )}
          </motion.div>

          {/* Customer Info */}
          {selectedService && weekSchedule.length > 0 && (
            <motion.div variants={itemVariants} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="px-5 sm:px-6 pb-4 space-y-3">
              <div className="border-t border-champagne-dark/10 pt-4">
                <label className="block text-sm font-medium text-text-heading mb-3">Your Details</label>
                <div className="space-y-3">
                  <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Full Name *" className="w-full px-4 py-2.5 rounded-xl bg-cream border border-champagne-dark/20 text-text-heading placeholder:text-text-light focus:border-accent focus:ring-2 focus:ring-accent/20 text-sm" />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="email" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} placeholder="Email" className="w-full px-4 py-2.5 rounded-xl bg-cream border border-champagne-dark/20 text-text-heading placeholder:text-text-light focus:border-accent focus:ring-2 focus:ring-accent/20 text-sm" />
                    <input type="tel" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="Phone *" className="w-full px-4 py-2.5 rounded-xl bg-cream border border-champagne-dark/20 text-text-heading placeholder:text-text-light focus:border-accent focus:ring-2 focus:ring-accent/20 text-sm" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Bottom Actions */}
          <motion.div variants={shouldAnimate ? itemVariants : {}} className="border-t border-champagne-dark/10 p-5 sm:p-6">
            <div className="flex gap-3">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleReset} className="flex-1 bg-cream text-text-body py-2.5 rounded-xl hover:bg-champagne transition-colors font-medium text-sm">Cancel</motion.button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={!selectedService} className={cn("flex-1 py-2.5 rounded-xl font-semibold transition-all text-sm flex items-center justify-center gap-2 btn-glow", selectedService ? "bg-accent text-white hover:bg-accent-dark" : "bg-champagne-dark/30 text-text-light cursor-not-allowed")}>
                <Scissors className="w-4 h-4" /> Book Appointment
              </motion.button>
            </div>
          </motion.div>
        </motion.div>

        {/* Confirmation View */}
        <motion.div initial={false} animate={{ y: showConfirmationView ? "0%" : "100%", opacity: showConfirmationView ? 1 : 0 }} transition={{ type: "spring", stiffness: 300, damping: 30 }} className="absolute top-0 left-0 w-full h-full bg-white rounded-2xl">
          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <button onClick={handleBackToMain} className="flex items-center gap-2 text-text-muted hover:text-text-heading transition-colors">
                <ChevronLeft className="w-4 h-4" /><span className="text-sm font-medium">Back</span>
              </button>
              <h3 className="text-lg font-serif font-semibold text-text-heading">Confirm Booking</h3>
              <div></div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-champagne-light rounded-xl">
              <img src={stylist.imageUrl} alt={stylist.name} className="w-11 h-11 rounded-lg object-cover" />
              <div><h4 className="font-semibold text-text-heading text-sm">{stylist.name}</h4><p className="text-xs text-text-muted">{stylist.title}</p></div>
            </div>

            {selectedTimeSlot && selectedServiceObj && (
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-xs text-text-muted uppercase tracking-wide mb-2">Your Appointment</p>
                  <div className="bg-accent/10 border border-accent/20 rounded-xl p-4">
                    <p className="text-base font-semibold text-text-heading">{selectedTimeSlot.dayName}, {selectedTimeSlot.day}</p>
                    <p className="text-xl font-bold text-accent">{selectedTimeSlot.time}</p>
                  </div>
                </div>
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between py-2"><span className="text-text-muted">Service:</span><span className="text-text-heading font-medium">{selectedServiceObj.title}</span></div>
                  <div className="flex justify-between py-2"><span className="text-text-muted">Duration:</span><span className="text-text-heading font-medium">{selectedServiceObj.priceValue >= 2000 ? "90-120 min" : "45-60 min"}</span></div>
                  <div className="flex justify-between py-2"><span className="text-text-muted">Price:</span><span className="text-accent font-bold">{selectedServiceObj.price}</span></div>
                </div>
              </div>
            )}

            <button onClick={handleConfirmBooking} disabled={!customerName || !customerPhone} className={cn("w-full relative overflow-hidden py-3.5 rounded-xl font-semibold transition-all btn-glow flex items-center justify-center gap-2", customerName && customerPhone ? "bg-accent text-white hover:bg-accent-dark" : "bg-champagne-dark/30 text-text-light cursor-not-allowed")}>
              <Check className="w-4 h-4" /> Confirm Appointment
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-700" />
            </button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
