/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Check, 
  User, 
  ChevronRight, 
  ChevronLeft, 
  Scissors, 
  Phone, 
  Mail, 
  FileText, 
  Sparkles, 
  Award, 
  Star 
} from 'lucide-react';
import { Service, Barber, Appointment, CustomerProfile } from '../types';

interface CustomerBookingProps {
  services: Service[];
  barbers: Barber[];
  appointments: Appointment[];
  customers: CustomerProfile[];
  onBookAppointment: (appointment: Omit<Appointment, 'id' | 'pricePaid' | 'tip'>, registerAsCustomer?: boolean) => void;
  onCancel: () => void;
}

export default function CustomerBooking({
  services,
  barbers,
  appointments,
  customers,
  onBookAppointment,
  onCancel
}: CustomerBookingProps) {
  const [step, setStep] = useState<number>(1);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  
  // Start date for the 14-day booking window (2026-05-26)
  const todayStr = '2026-05-26';
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedTime, setSelectedTime] = useState<string>('');
  
  // Customer info
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [reminderChannel, setReminderChannel] = useState<'sms' | 'email' | 'both'>('both');

  // Profile Lookup state
  const [isRegisteredMode, setIsRegisteredMode] = useState<'anonymous' | 'lookup' | 'new'>('anonymous');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [foundProfile, setFoundProfile] = useState<CustomerProfile | null>(null);
  const [lookupError, setLookupError] = useState<string>('');

  const [bookingCompleted, setBookingCompleted] = useState<boolean>(false);
  const [generatedApt, setGeneratedApt] = useState<any>(null);

  // Active Category filter for services
  const [serviceCategory, setServiceCategory] = useState<string>('all');

  const handleLookupProfile = () => {
    if (!searchQuery.trim()) {
      setLookupError('Enter phone or email to look up.');
      return;
    }
    const q = searchQuery.trim().toLowerCase();
    const cleanQ = q.replace(/[^0-9]/g, '');
    const match = customers.find(c => {
      const cleanPhone = c.phone.replace(/[^0-9]/g, '');
      return (cleanQ && cleanPhone.includes(cleanQ)) || 
             c.email.toLowerCase().includes(q) || 
             c.name.toLowerCase().includes(q);
    });

    if (match) {
      setFoundProfile(match);
      setCustomerName(match.name);
      setCustomerPhone(match.phone);
      setCustomerEmail(match.email);
      setNotes(match.notes || '');
      setReminderChannel(match.reminderChannel || 'both');
      setLookupError('');
      
      // Try to adjust preferred barber if not selected or to offer choice
      if (match.preferredBarberId) {
        const bMatch = barbers.find(b => b.id === match.preferredBarberId);
        if (bMatch) {
          setSelectedBarber(bMatch);
        }
      }
    } else {
      setFoundProfile(null);
      setLookupError('No matching registered account found. Feel free to register as a new client!');
    }
  };

  // Compute 14 days slot options starting from today (2026-05-26)
  const calendarDays = useMemo(() => {
    const list = [];
    const baseDate = new Date(2026, 4, 26); // May 26 is index 4 in JS Dates
    for (let i = 0; i < 14; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;
      
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayNum = d.getDate();
      const monthName = d.toLocaleDateString('en-US', { month: 'short' });
      const dayOfWeek = d.getDay(); // 0 is Sunday, etc.
      
      list.push({
        dateStr,
        dayName,
        dayNum,
        monthName,
        dayOfWeek
      });
    }
    return list;
  }, []);

  const activeDateInfo = useMemo(() => {
    return calendarDays.find(d => d.dateStr === selectedDate);
  }, [calendarDays, selectedDate]);

  // Filter services by category
  const filteredServices = useMemo(() => {
    if (serviceCategory === 'all') return services;
    return services.filter(s => s.category === serviceCategory);
  }, [services, serviceCategory]);

  // Toggle selection of service
  const handleToggleService = (service: Service) => {
    const exists = selectedServices.some(s => s.id === service.id);
    if (exists) {
      setSelectedServices(selectedServices.filter(s => s.id !== service.id));
    } else {
      setSelectedServices([...selectedServices, service]);
    }
    // Reset time slot if services changed, as duration might exceed limits
    setSelectedTime('');
  };

  const totalDuration = useMemo(() => {
    return selectedServices.reduce((sum, s) => sum + s.duration, 0);
  }, [selectedServices]);

  const totalCost = useMemo(() => {
    return selectedServices.reduce((sum, s) => sum + s.price, 0);
  }, [selectedServices]);

  // Generate valid time slots for selected barber & selected date
  // e.g., 09:00, 09:30, 10:00, ..., 18:30
  const availableTimeSlots = useMemo(() => {
    if (!selectedBarber) return [];

    // Verify if barber works on the selected day of week
    const dayOfWeek = activeDateInfo ? activeDateInfo.dayOfWeek : 1;
    const worksOnThisDay = selectedBarber.workingDays.includes(dayOfWeek);
    if (!worksOnThisDay) return [];

    const slots: { time: string; available: boolean; reason?: string }[] = [];
    
    // Barber shifts
    const [startH, startM] = selectedBarber.shiftStart.split(':').map(Number);
    const [endH, endM] = selectedBarber.shiftEnd.split(':').map(Number);
    
    let currentHour = startH;
    let currentMin = startM;

    // Daily appointments booked for this specific barber on this date
    const dayAppointments = appointments.filter(
      apt => apt.date === selectedDate && 
             apt.barberId === selectedBarber.id &&
             apt.status !== 'cancelled'
    );

    while (currentHour < endH || (currentHour === endH && currentMin < endM)) {
      const timeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`;
      
      // Check if time slot conflicts with existing appointments.
      // We check if the proposed slot falls within any existing appointment's block
      let isAvailable = true;
      let conflictName = '';

      for (const apt of dayAppointments) {
        const [aptH, aptM] = apt.timeSlot.split(':').map(Number);
        
        // Duration of existing appointment
        const aptDuration = apt.services.reduce((acc, s) => acc + s.duration, 0);
        
        // Calculate minutes from start of day
        const slotMins = currentHour * 60 + currentMin;
        const aptStartMins = aptH * 60 + aptM;
        const aptEndMins = aptStartMins + aptDuration;

        // Conflict check: if proposed slot starts during an existing appointment,
        // or if proposed appointment length overflows into existing appointment's start
        const proposedEndMins = slotMins + totalDuration;

        if (
          (slotMins >= aptStartMins && slotMins < aptEndMins) || // proposed start overlaps existing
          (proposedEndMins > aptStartMins && slotMins < aptStartMins) // proposed overlaps existing start
        ) {
          isAvailable = false;
          conflictName = 'Occupied';
          break;
        }
      }

      // Check for past hours if today is selected
      if (selectedDate === todayStr) {
        // Today is 2026-05-26, time is 03:05:15
        const nowHour = 3;
        const nowMin = 5;
        if (currentHour < nowHour || (currentHour === nowHour && currentMin <= nowMin)) {
          isAvailable = false;
          conflictName = 'Passed';
        }
      }

      slots.push({
        time: timeStr,
        available: isAvailable,
        reason: conflictName
      });

      // Advance by 30 mins
      currentMin += 30;
      if (currentMin >= 60) {
        currentHour += 1;
        currentMin = 0;
      }
    }

    return slots;
  }, [selectedBarber, selectedDate, activeDateInfo, appointments, totalDuration]);

  const handleSubmitBooking = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedBarber || selectedServices.length === 0 || !selectedDate || !selectedTime) return;
    if (!customerName || !customerPhone || !customerEmail) return;

    const newAptData = {
      barberId: selectedBarber.id,
      barberName: selectedBarber.name,
      services: selectedServices,
      customerName,
      customerPhone,
      customerEmail,
      date: selectedDate,
      timeSlot: selectedTime,
      status: 'pending' as const,
      notes: notes.trim() || undefined,
      reminderChannel
    };

    onBookAppointment(newAptData, isRegisteredMode === 'new');
    setGeneratedApt({
      ...newAptData,
      id: `apt-${Math.random().toString(36).substr(2, 9)}`,
      pricePaid: totalCost
    });
    setBookingCompleted(true);
  };

  const handleReset = () => {
    setSelectedServices([]);
    setSelectedBarber(null);
    setSelectedDate(todayStr);
    setSelectedTime('');
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setNotes('');
    setIsRegisteredMode('anonymous');
    setSearchQuery('');
    setFoundProfile(null);
    setLookupError('');
    setBookingCompleted(false);
    setStep(1);
    onCancel();
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-white border-2 border-slate-900 text-slate-900 overflow-hidden shadow-[12px_12px_0px_rgba(15,23,42,0.08)] flex flex-col md:flex-row h-full min-h-[600px]" id="customer-booking-container">
      {/* LEFT SIDEBAR: Current Selection Ticket / Hero */}
      <div className="w-full md:w-80 bg-slate-900 text-white p-6 flex flex-col justify-between border-b-2 md:border-b-0 md:border-r-2 border-slate-900 shrink-0" id="booking-sidebar">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-white text-slate-900 flex items-center justify-center shrink-0">
              <div className="w-4 h-4 border border-slate-900 rotate-45 flex items-center justify-center">
                <div className="w-1 h-1 bg-amber-500"></div>
              </div>
            </div>
            <div>
              <h2 className="text-sm font-black tracking-widest text-white leading-none uppercase">Vance &amp; Pierce</h2>
              <p className="text-[9px] text-slate-400 font-mono tracking-wider mt-1 block">EST. 2021 | BROOKLYN</p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Steps Progress */}
            {!bookingCompleted && (
              <div className="space-y-2">
                <span className="text-[9px] font-mono text-amber-500 uppercase tracking-[0.2em] block">Progress Status</span>
                <div className="flex items-center gap-2 pt-1">
                  {[1, 2, 3, 4].map((s) => (
                    <div 
                      key={s} 
                      className={`h-2 flex-1 transition-all duration-300 ${
                        s <= step ? 'bg-amber-500' : 'bg-slate-800'
                      }`}
                    />
                  ))}
                </div>
                <div className="text-[10px] text-slate-400 font-mono mt-2 uppercase tracking-wide">
                  Step {step} of 4: {
                    step === 1 ? 'Select Services' :
                    step === 2 ? 'Choose Barber' :
                    step === 3 ? 'Date & Time' : 'Verify Details'
                  }
                </div>
              </div>
            )}

            {/* Selected Summary Ticket */}
            <div className="pt-6 border-t border-slate-800 space-y-5">
              <h3 className="text-[9px] font-mono uppercase tracking-[0.2em] text-amber-500">Appointment Ledger</h3>
              
              {/* Services Block */}
              {selectedServices.length > 0 ? (
                <div className="space-y-2">
                  <span className="text-[9px] text-slate-500 block font-mono font-bold uppercase tracking-wider">SELECTED SERVICES</span>
                  <div className="space-y-1.5">
                    {selectedServices.map(s => (
                      <div key={s.id} className="flex justify-between text-xs font-semibold text-slate-200">
                        <span className="truncate max-w-[150px] uppercase tracking-tight text-[11px]">{s.name}</span>
                        <span className="font-mono text-[11px]">${s.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-500 italic">No services selected yet</div>
              )}

              {/* Barber Block */}
              {selectedBarber && (
                <div className="space-y-1.5 pt-3 border-t border-slate-800">
                  <span className="text-[9px] text-slate-500 block font-mono font-bold uppercase tracking-wider">PREFFERED CREW</span>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-amber-500 border border-slate-900 shrink-0" />
                    <span className="text-xs font-black text-slate-200 uppercase tracking-tight">{selectedBarber.name}</span>
                    <span className="text-[9px] font-mono text-slate-400">({selectedBarber.role})</span>
                  </div>
                </div>
              )}

              {/* Date/Time Block */}
              {(selectedDate || selectedTime) && (selectedBarber || selectedServices.length > 0) && (
                <div className="space-y-1.5 pt-3 border-t border-slate-800">
                  <span className="text-[9px] text-slate-500 block font-mono font-bold uppercase tracking-wider">SESSION SCHEDULE</span>
                  <div className="space-y-1 text-xs text-slate-300 font-mono">
                    {selectedDate && (
                      <div className="flex items-center gap-1.5">
                        <CalendarIcon className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span className="text-[11px] font-bold uppercase">{selectedDate}</span>
                      </div>
                    )}
                    {selectedTime && (
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span className="text-[11px] font-bold">{selectedTime} ({totalDuration} mins)</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Footer Pricing Checkout banner */}
        <div className="pt-6 border-t border-slate-800 mt-6 md:mt-0">
          <div className="flex justify-between items-baseline mb-4">
            <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider">TOTAL FEES</span>
            <span className="text-3xl font-black text-white tracking-tighter font-mono">${totalCost}</span>
          </div>
          {step > 1 && !bookingCompleted && (
            <button 
              onClick={() => setStep(prev => Math.max(1, prev - 1))}
              className="flex items-center justify-center gap-1.5 w-full py-2.5 border-2 border-slate-750 hover:bg-slate-800 bg-slate-900 text-xs font-black text-slate-400 hover:text-white transition-all cursor-pointer uppercase tracking-wider"
              id="btn-sidebar-back"
            >
              <ChevronLeft className="w-4 h-4" /> Go Back
            </button>
          )}
        </div>
      </div>

      {/* RIGHT CONTAINER: Active Wizard Screen */}
      <div className="flex-1 p-6 md:p-8 flex flex-col justify-between overflow-y-auto bg-slate-50" id="booking-wizard-content">
        <AnimatePresence mode="wait">
          {!bookingCompleted ? (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18 }}
              className="flex-1 flex flex-col justify-between h-full"
            >
              <div>
                {/* STEP 1: SERVICE SELECTOR */}
                {step === 1 && (
                  <div className="space-y-4" id="booking-step-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b-2 border-slate-900">
                      <div>
                        <h3 className="text-lg font-black text-slate-900 tracking-tighter uppercase">Select Services</h3>
                        <p className="text-xs text-slate-500">Pick precision grooming treatments for your desk ledger ticket.</p>
                      </div>
                      
                      {/* Category Chips */}
                      <div className="flex flex-wrap gap-1.5" id="category-filter-chips">
                        {['all', 'hair', 'beard', 'combo', 'treatment'].map((cat) => (
                          <button
                            key={cat}
                            onClick={() => setServiceCategory(cat)}
                            className={`px-3 py-1 border transition-all cursor-pointer text-[10px] font-black uppercase tracking-wider ${
                              serviceCategory === cat 
                                ? 'bg-slate-900 text-white border-slate-900' 
                                : 'bg-white text-slate-800 border-slate-300 hover:border-slate-900'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3" id="services-grid">
                      {filteredServices.map(service => {
                        const isSelected = selectedServices.some(s => s.id === service.id);
                        return (
                          <div
                            key={service.id}
                            onClick={() => handleToggleService(service)}
                            className={`p-4 border-2 text-left cursor-pointer transition-all ${
                              isSelected 
                                ? 'bg-white border-slate-900 shadow-[4px_4px_0px_#f59e0b]' 
                                : 'bg-white border-slate-200 hover:border-slate-900'
                            }`}
                            id={`service-card-${service.id}`}
                          >
                            <div className="flex justify-between items-start gap-2 mb-2">
                              <h4 className="font-black text-xs text-slate-950 uppercase tracking-tight">{service.name}</h4>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className={`w-4 h-4 border-2 flex items-center justify-center text-[10px] ${
                                  isSelected ? 'bg-slate-900 border-slate-900 text-white' : 'border-slate-350'
                                }`}>
                                  {isSelected && <Check className="w-3 h-3 stroke-[3.5]" />}
                                </span>
                              </div>
                            </div>
                            <p className="text-slate-500 text-xs line-clamp-2 h-8 mb-4 leading-relaxed">{service.description}</p>
                            <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-2 font-mono text-[10px] text-slate-400 font-bold">
                              <span className="flex items-center gap-1 uppercase">
                                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {service.duration} mins
                              </span>
                              <span className="text-sm font-black text-slate-900 font-mono">${service.price}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 2: BARBER SELECTOR */}
                {step === 2 && (
                  <div className="space-y-4" id="booking-step-2">
                    <div className="pb-3 border-b-2 border-slate-900">
                      <h3 className="text-lg font-black text-slate-900 tracking-tighter uppercase">Choose Barber</h3>
                      <p className="text-xs text-slate-500">Select an expert barber to style your select services.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3" id="barbers-grid">
                      {barbers.map(barber => {
                        const isSelected = selectedBarber?.id === barber.id;
                        return (
                          <div
                            key={barber.id}
                            onClick={() => {
                              setSelectedBarber(barber);
                              setSelectedTime(''); // Reset time if barber changes
                            }}
                            className={`p-4 border-2 text-left cursor-pointer transition-all ${
                              isSelected 
                                ? 'bg-white border-slate-900 shadow-[4px_4px_0px_#f59e0b]' 
                                : 'bg-white border-slate-200 hover:border-slate-900'
                            }`}
                            id={`barber-card-${barber.id}`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-slate-900 text-white flex items-center justify-center font-black text-xs shrink-0 border border-slate-950">
                                {barber.name.split(' ').map(n=>n[0]).join('')}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-black text-slate-900 text-xs uppercase tracking-tight truncate">{barber.name}</h4>
                                  <div className="flex items-center gap-0.5 text-amber-600 text-[11px] shrink-0 font-black">
                                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0" />
                                    <span>{barber.rating}</span>
                                  </div>
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mt-0.5">{barber.role}</span>
                              </div>
                            </div>

                            <div className="mt-4 pt-3 border-t border-slate-100 space-y-3">
                              {/* Specialties */}
                              <div className="flex flex-wrap gap-1">
                                {barber.specialties.map((spec, i) => (
                                  <span key={i} className="text-[9px] font-mono bg-slate-100 border border-slate-200 text-slate-600 px-1.5 py-0.5 font-bold uppercase">
                                    {spec}
                                  </span>
                                ))}
                              </div>
                              <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold font-mono">
                                <span className="uppercase">Shift: {barber.shiftStart} - {barber.shiftEnd}</span>
                                {barber.id === 'b1' && (
                                  <span className="flex items-center gap-1 text-slate-900 font-black bg-slate-100 border border-slate-200 px-1.5 rounded-none text-[9px]">
                                    <Award className="w-3 h-3 text-amber-500 shrink-0" /> MASTER
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 3: DATE & TIME SELECTOR */}
                {step === 3 && (
                  <div className="space-y-4" id="booking-step-3">
                    <div className="pb-3 border-b-2 border-slate-900">
                      <h3 className="text-lg font-black text-slate-900 tracking-tighter uppercase">Select Date &amp; Time</h3>
                      <p className="text-xs text-slate-500">Available slots are built around {selectedBarber?.name}&apos;s shift hours.</p>
                    </div>

                    {/* Horizontal 14-days slider */}
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-black text-slate-405 font-mono tracking-wider">Available Dates (Next 14 Days)</label>
                      <div className="flex gap-2 overflow-x-auto pb-3" id="date-slider">
                        {calendarDays.map((day) => {
                          const isBarberOff = selectedBarber && !selectedBarber.workingDays.includes(day.dayOfWeek);
                          const isSelected = selectedDate === day.dateStr;
                          
                          return (
                            <button
                              key={day.dateStr}
                              disabled={isBarberOff ? true : false}
                              onClick={() => {
                                setSelectedDate(day.dateStr);
                                setSelectedTime(''); // Clear slot when date changes
                              }}
                              className={`flex flex-col items-center justify-center p-2 border-2 text-center min-w-16 h-18 transition-all shrink-0 cursor-pointer ${
                                isBarberOff 
                                  ? 'bg-slate-100 border-slate-200 text-slate-350 opacity-40 cursor-not-allowed'
                                  : isSelected
                                    ? 'bg-slate-900 border-slate-900 text-white font-black shadow-[2px_2px_0px_#f59e0b]'
                                    : 'bg-white border-slate-200 text-slate-800 hover:border-slate-900'
                              }`}
                            >
                              <span className={`text-[9px] font-mono font-bold leading-tight uppercase ${isSelected ? 'text-amber-500' : 'text-slate-400'}`}>
                                {day.monthName}
                              </span>
                              <span className="text-xl font-black tracking-tight leading-none my-0.5">
                                {day.dayNum}
                              </span>
                              <span className={`text-[9px] font-mono font-bold leading-tight uppercase ${isSelected ? 'text-white' : 'text-slate-500'}`}>
                                {day.dayName}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Time slots sub-flow */}
                    <div className="space-y-3 pt-3">
                      <div className="flex justify-between items-center text-xs border-b border-slate-200 pb-1.5">
                        <label className="uppercase font-mono text-slate-400 text-[10px] font-black tracking-wider">Available Hours</label>
                        <span className="text-slate-900 font-black text-[10px] font-mono">
                          {availableTimeSlots.filter(s => s.available).length} SLOTS AVAILABLE
                        </span>
                      </div>

                      {availableTimeSlots.length === 0 ? (
                        <div className="text-center py-10 border-2 border-dashed border-slate-250 text-slate-500 text-xs">
                          {selectedBarber && !selectedBarber.workingDays.includes(activeDateInfo?.dayOfWeek ?? -1) ? (
                            <span>{selectedBarber.name} is off-duty on this weekday.</span>
                          ) : (
                            <span>No available time slots found on this date.</span>
                          )}
                        </div>
                      ) : (
                        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2" id="time-slots-grid">
                          {availableTimeSlots.map((slot) => (
                            <button
                              key={slot.time}
                              disabled={!slot.available}
                              onClick={() => setSelectedTime(slot.time)}
                              className={`py-2 border-2 font-mono text-xs text-center transition-all cursor-pointer ${
                                !slot.available 
                                  ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed line-through'
                                  : selectedTime === slot.time
                                    ? 'bg-slate-900 border-slate-900 text-white font-black shadow-[2px_2px_0px_#f59e0b]'
                                    : 'bg-white border-slate-200 text-slate-800 hover:border-slate-900'
                              }`}
                              title={!slot.available ? slot.reason : undefined}
                            >
                              {slot.time}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 4: CUSTOMER DETAILS */}
                {step === 4 && (
                  <form onSubmit={handleSubmitBooking} className="space-y-4 text-left" id="booking-step-4">
                    <div className="pb-3 border-b-2 border-slate-900">
                      <h3 className="text-lg font-black text-slate-900 tracking-tighter uppercase">Contact Information</h3>
                      <p className="text-xs text-slate-500">Review your ticket summary left and select client account preferences.</p>
                    </div>

                    {/* Account Type Toggle Tabs */}
                    <div className="flex border-2 border-slate-900 bg-white p-1 gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsRegisteredMode('anonymous');
                          setFoundProfile(null);
                        }}
                        className={`flex-1 py-1 px-2 text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                          isRegisteredMode === 'anonymous' ? 'bg-slate-900 text-white' : 'bg-transparent text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        Book as Guest
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsRegisteredMode('lookup')}
                        className={`flex-1 py-1 px-2 text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                          isRegisteredMode === 'lookup' ? 'bg-slate-900 text-white' : 'bg-transparent text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        Registered Client
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsRegisteredMode('new');
                          setFoundProfile(null);
                        }}
                        className={`flex-1 py-1 px-2 text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                          isRegisteredMode === 'new' ? 'bg-slate-900 text-white' : 'bg-transparent text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        Register Profile
                      </button>
                    </div>

                    {/* Lookup Fields */}
                    {isRegisteredMode === 'lookup' && (
                      <div className="p-4 bg-amber-50 border-2 border-slate-900 space-y-3">
                        <label className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-slate-900 block">
                          Look Up Registered Client Profile
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Enter Name, Email, or Phone..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="flex-1 px-3 py-2 border-2 border-slate-900 text-xs font-bold focus:outline-none bg-white placeholder:text-slate-350"
                            id="lookup-input"
                          />
                          <button
                            type="button"
                            onClick={handleLookupProfile}
                            className="px-4 py-2 border-2 border-slate-900 bg-slate-900 hover:bg-slate-850 text-white text-[10px] font-black uppercase tracking-widest cursor-pointer"
                          >
                            Verify
                          </button>
                        </div>
                        {lookupError && (
                          <p className="text-red-650 text-[10px] font-mono font-bold text-red-600">{lookupError}</p>
                        )}
                        {foundProfile && (
                          <div className="bg-white border border-slate-300 p-3 text-[11px] space-y-1">
                            <p className="font-mono text-[9px] text-emerald-600 font-extrabold flex items-center gap-1 uppercase tracking-wider">
                              ✓ Verified Account Connected
                            </p>
                            <p className="font-extrabold text-slate-900">Registered Name: <span className="font-medium text-slate-600">{foundProfile.name}</span></p>
                            {foundProfile.preferredBarberId && (
                              <p className="font-extrabold text-slate-900">
                                Preferred Barber: <span className="font-medium text-slate-600">
                                  {barbers.find(b => b.id === foundProfile.preferredBarberId)?.name || 'None'}
                                </span>
                              </p>
                            )}
                            {foundProfile.preferredStyle && (
                              <p className="font-extrabold text-slate-900">
                                Styling Preference: <span className="font-medium text-slate-600">{foundProfile.preferredStyle}</span>
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {isRegisteredMode === 'new' && (
                      <div className="p-3 bg-indigo-50 border border-indigo-200 text-[10px] font-mono font-bold text-indigo-700 uppercase tracking-widest flex items-center gap-2">
                        <div className="w-2 h-2 bg-indigo-600 rounded-none shrink-0 animate-pulse"></div>
                        A new customer profile will be registered upon confirmation.
                      </div>
                    )}

                    <div className="space-y-4 pt-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 flex items-center gap-1 font-bold">
                            <User className="w-3.5 h-3.5 text-slate-900" /> Full Name <span className="text-amber-500">*</span>
                          </label>
                          <input 
                            required
                            type="text" 
                            placeholder="John Doe"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            className="w-full px-3 py-2.5 border-2 border-slate-300 text-slate-900 font-bold text-sm focus:border-slate-900 focus:outline-none bg-white placeholder:text-slate-300"
                            id="input-name"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 flex items-center gap-1 font-bold">
                            <Phone className="w-3.5 h-3.5 text-slate-900" /> Phone Number <span className="text-amber-500">*</span>
                          </label>
                          <input 
                            required
                            type="tel" 
                            placeholder="(555) 012-3456"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            className="w-full px-3 py-2.5 border-2 border-slate-300 text-slate-900 font-bold text-sm focus:border-slate-900 focus:outline-none bg-white placeholder:text-slate-300"
                            id="input-phone"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 flex items-center gap-1 font-bold">
                          <Mail className="w-3.5 h-3.5 text-slate-900" /> Email Address <span className="text-amber-500">*</span>
                        </label>
                        <input 
                          required
                          type="email" 
                          placeholder="johndoe@example.com"
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          className="w-full px-3 py-2.5 border-2 border-slate-300 text-slate-900 font-bold text-sm focus:border-slate-900 focus:outline-none bg-white placeholder:text-slate-300"
                          id="input-email"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block font-bold">
                          24H Appointment Reminder Choice <span className="text-amber-500">*</span>
                        </label>
                        <div className="grid grid-cols-3 gap-2 bg-white p-1 border-2 border-slate-300">
                          {(['sms', 'email', 'both'] as const).map((channel) => (
                            <button
                              key={channel}
                              type="button"
                              onClick={() => setReminderChannel(channel)}
                              className={`py-2 text-[10px] font-mono font-bold uppercase transition-all cursor-pointer border ${
                                reminderChannel === channel 
                                  ? 'bg-slate-900 text-white border-slate-900 font-extrabold shadow-[1px_1px_0px_#f59e0b]' 
                                  : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-205 border-slate-200'
                              }`}
                            >
                              {channel === 'both' ? 'Both' : channel.toUpperCase()}
                            </button>
                          ))}
                        </div>
                        <p className="text-[9px] text-slate-400 font-mono mt-0.5">
                          Select the delivery medium for automated 24-hour notifications of this booking.
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 flex items-center gap-1 font-bold">
                          <FileText className="w-3.5 h-3.5 text-slate-900" /> Professional Styling Notes <span className="text-slate-400">(Optional)</span>
                        </label>
                        <textarea 
                          rows={2}
                          placeholder="e.g. skin fade taper on edges, beard oil and shave preferences..."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="w-full px-3 py-2 border-2 border-slate-300 text-slate-900 font-bold text-sm focus:border-slate-900 focus:outline-none bg-white placeholder:text-slate-400 resize-none"
                          id="input-notes"
                        />
                      </div>
                    </div>
                  </form>
                )}
              </div>

              {/* NAVIGATION BUTTONS */}
              <div className="pt-6 border-t-2 border-slate-900 flex justify-between items-center gap-3 mt-6">
                <button
                  onClick={handleReset}
                  className="px-4 py-2 text-xs font-black uppercase tracking-wider text-slate-400 hover:text-red-650 transition-all cursor-pointer"
                  id="btn-cancel-booking"
                >
                  Cancel Booking
                </button>

                {step === 4 ? (
                  <button
                    disabled={!customerName || !customerPhone || !customerEmail}
                    onClick={handleSubmitBooking}
                    className="flex items-center gap-2 px-6 py-3 border-2 border-slate-900 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-widest transition-all shadow-[4px_4px_0px_#000] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    id="btn-submit-booking"
                  >
                    Confirm &amp; Schedule <Sparkles className="w-4 h-4 text-slate-950" />
                  </button>
                ) : (
                  <button
                    disabled={
                      (step === 1 && selectedServices.length === 0) ||
                      (step === 2 && !selectedBarber) ||
                      (step === 3 && (!selectedDate || !selectedTime))
                    }
                    onClick={() => setStep(prev => Math.min(4, prev + 1))}
                    className="flex items-center gap-2 px-6 py-3 border-2 border-slate-900 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-widest transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-[4px_4px_0px_#f59e0b]"
                    id="btn-next-step"
                  >
                    Continue <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            /* BOOKING SUCCESS SCREEN */
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 bg-white border-2 border-slate-900 shadow-[8px_8px_0px_rgba(15,23,42,0.06)]"
              id="booking-success-screen"
            >
              <div className="w-16 h-16 bg-emerald-50 border-2 border-emerald-500 flex items-center justify-center text-emerald-605 text-emerald-500 mb-6">
                <Check className="w-8 h-8 stroke-[3.5]" />
              </div>

              <h3 className="text-xl font-black text-slate-100 text-slate-900 tracking-tighter uppercase mb-2">Grooming Session Confirmed!</h3>
              <p className="text-xs text-slate-500 max-w-sm mb-6 leading-relaxed font-medium">
                Thank you for choosing Vance &amp; Pierce. We have pre-booked your slot with <strong className="text-slate-900 font-extrabold">{selectedBarber?.name}</strong>.
              </p>

              {/* Success Ticket Details */}
              <div className="w-full max-w-md bg-white border-2 border-slate-900 p-5 text-left mb-6 space-y-4 shadow-[6px_6px_0px_rgba(15,23,42,0.06)]">
                <div className="flex justify-between items-center text-xs text-slate-400 font-mono font-bold">
                  <span>BOOKING ID: {generatedApt?.id}</span>
                  <span className="bg-slate-900 text-white border border-slate-900 px-2 py-0.5 font-black uppercase tracking-wider text-[9px]">Confirmed</span>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-b border-slate-100 py-3 text-xs">
                  <div>
                    <span className="text-slate-400 font-mono block uppercase text-[9px] font-bold">CUSTOMER</span>
                    <span className="font-extrabold text-slate-900 block leading-tight">{generatedApt?.customerName}</span>
                    <span className="text-[10px] text-slate-500 block font-mono mt-0.5">{generatedApt?.customerPhone}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-mono block uppercase text-[9px] font-bold">BARBER / CREW</span>
                    <span className="font-extrabold text-slate-900 block leading-tight">{generatedApt?.barberName}</span>
                    <span className="text-[10px] text-amber-600 font-mono block uppercase tracking-wider mt-0.5">{selectedBarber?.role}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 font-mono block uppercase text-[9px] font-bold">DATE &amp; TIME</span>
                    <span className="font-extrabold text-slate-900 block leading-tight">{generatedApt?.date}</span>
                    <span className="text-[10px] text-slate-500 font-mono block mt-0.5">{generatedApt?.timeSlot} ({totalDuration} mins)</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-mono block uppercase text-[9px] font-bold">INVESTMENT</span>
                    <span className="font-black text-2xl text-slate-900 tracking-tighter font-mono">${totalCost}</span>
                    <span className="text-[9px] text-slate-405 font-mono block text-slate-400 mt-0.5 uppercase tracking-wide">Pay at service desk</span>
                  </div>
                </div>

                {notes && (
                  <div className="pt-3 border-t border-slate-100">
                    <span className="text-slate-400 font-mono block uppercase text-[9px] font-bold">YOUR STYLING NOTES</span>
                    <p className="text-slate-650 pt-1 text-xs italic leading-relaxed text-slate-500">&ldquo;{notes}&rdquo;</p>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleReset}
                  className="px-5 py-3 border-2 border-slate-900 bg-amber-500 hover:bg-amber-605 text-slate-900 font-black text-xs uppercase tracking-widest transition-all cursor-pointer shadow-[3px_3px_0px_#000]"
                  id="btn-success-done"
                >
                  Groom Another
                </button>
                <button
                  onClick={onCancel}
                  className="px-5 py-3 border border-slate-350 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs uppercase tracking-widest transition-all cursor-pointer"
                  id="btn-success-close"
                >
                  Return to Main Lobby
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
