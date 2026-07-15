/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Scissors, 
  Users, 
  TrendingUp, 
  Sparkles, 
  CalendarCheck2, 
  ShieldCheck, 
  Store, 
  Clock, 
  ArrowRight, 
  CheckCircle,
  Star,
  Award,
  ChevronRight,
  HelpCircle,
  MapPin,
  CalendarDays,
  Menu,
  X,
  Palette
} from 'lucide-react';
import { 
  INITIAL_SERVICES, 
  INITIAL_BARBERS, 
  INITIAL_APPOINTMENTS, 
  INITIAL_RETAIL_SALES,
  INITIAL_CUSTOMERS,
  INITIAL_SMS_LOGS
} from './data';
import { Service, Barber, Appointment, RetailSale, CustomerProfile, SmsLog, NotificationSettings } from './types';
import CustomerBooking from './components/CustomerBooking';
import AdminPanel from './components/AdminPanel';

// Helper function to interpolate templates
export function interpolateTemplate(
  template: string,
  vars: {
    customerName: string;
    barberName: string;
    date: string;
    timeSlot: string;
    services: string;
    customerEmail?: string;
    customerPhone?: string;
  }
): string {
  let result = template;
  result = result.replace(/{customerName}/g, vars.customerName);
  result = result.replace(/{barberName}/g, vars.barberName);
  result = result.replace(/{date}/g, vars.date);
  result = result.replace(/{timeSlot}/g, vars.timeSlot);
  result = result.replace(/{services}/g, vars.services);
  if (vars.customerEmail) {
    result = result.replace(/{customerEmail}/g, vars.customerEmail);
  }
  if (vars.customerPhone) {
    result = result.replace(/{customerPhone}/g, vars.customerPhone);
  }
  return result;
}


// Helper date utilities for 24-hour automated reminder calculations
export function getNextDateStr(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return '';
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const d = new Date(year, month, day);
  d.setDate(d.getDate() + 1);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getPreviousDateStr(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return '';
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const d = new Date(year, month, day);
  d.setDate(d.getDate() - 1);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export default function App() {
  // Global States (loaded from localStorage or initialized with seed lists)
  const [services, setServices] = useState<Service[]>(() => {
    const cached = localStorage.getItem('barber_system_services');
    return cached ? JSON.parse(cached) : INITIAL_SERVICES;
  });
  
  const [barbers, setBarbers] = useState<Barber[]>(() => {
    const cached = localStorage.getItem('barber_system_barbers');
    return cached ? JSON.parse(cached) : INITIAL_BARBERS;
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const cached = localStorage.getItem('barber_system_appointments');
    return cached ? JSON.parse(cached) : INITIAL_APPOINTMENTS;
  });

  const [retailSales, setRetailSales] = useState<RetailSale[]>(() => {
    const cached = localStorage.getItem('barber_system_retail_sales');
    return cached ? JSON.parse(cached) : INITIAL_RETAIL_SALES;
  });

  const [customers, setCustomers] = useState<CustomerProfile[]>(() => {
    const cached = localStorage.getItem('barber_system_customers');
    return cached ? JSON.parse(cached) : INITIAL_CUSTOMERS;
  });

  const [smsLogs, setSmsLogs] = useState<SmsLog[]>(() => {
    const cached = localStorage.getItem('barber_system_sms');
    return cached ? JSON.parse(cached) : INITIAL_SMS_LOGS;
  });

  // Today's System Simulation Date State
  const [todayStr, setTodayStr] = useState<string>(() => {
    const cached = localStorage.getItem('barber_system_today_str');
    return cached ? cached : '2026-05-26';
  });

  // Active Theme State - Defaulting to Luxury Cream for optimized warm readability
  const [theme, setTheme] = useState<'neobrutalist' | 'luxury-cream' | 'nordic-clean' | 'obsidian-dark'>(() => {
    const cached = localStorage.getItem('barber_system_theme');
    return (cached === 'luxury-cream' || cached === 'nordic-clean' || cached === 'obsidian-dark' || cached === 'neobrutalist') 
      ? cached 
      : 'luxury-cream';
  });

  useEffect(() => {
    localStorage.setItem('barber_system_theme', theme);
  }, [theme]);

  // Global Notification Settings State
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(() => {
    const cached = localStorage.getItem('barber_system_notification_settings');
    return cached ? JSON.parse(cached) : {
      enableReminders: true,
      reminderTemplate: "Hi {customerName}, your appointment with {barberName} is scheduled for tomorrow {date} at {timeSlot}. Services: {services}.",
      enableBookingAlerts: true,
      bookingAlertTemplate: "New Booking Alert: {customerName} scheduled {services} on {date} at {timeSlot} with {barberName}.",
      enableCancellationAlerts: true,
      cancellationAlertTemplate: "Cancellation Alert: {customerName}'s session on {date} at {timeSlot} with {barberName} has been cancelled.",
      notifySpecificStaffPhone: "617-555-8800",
      notifySpecificStaffEmail: "manager@vanceandpierce.com"
    };
  });

  useEffect(() => {
    localStorage.setItem('barber_system_notification_settings', JSON.stringify(notificationSettings));
  }, [notificationSettings]);

  // Navigation Panel View State
  const [viewMode, setViewMode] = useState<'lobby' | 'booking' | 'admin'>('lobby');

  // Trigger LocalStorage Backups automatically when state variables change
  useEffect(() => {
    localStorage.setItem('barber_system_services', JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem('barber_system_barbers', JSON.stringify(barbers));
  }, [barbers]);

  useEffect(() => {
    localStorage.setItem('barber_system_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('barber_system_retail_sales', JSON.stringify(retailSales));
  }, [retailSales]);

  useEffect(() => {
    localStorage.setItem('barber_system_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('barber_system_sms', JSON.stringify(smsLogs));
  }, [smsLogs]);

  useEffect(() => {
    localStorage.setItem('barber_system_today_str', todayStr);
  }, [todayStr]);

  // 24h Automatic Reminder Daemon: dispatches reminders for tomorrow relative to simulated date
  useEffect(() => {
    if (!notificationSettings.enableReminders) return;

    const tomorrowStr = getNextDateStr(todayStr);
    if (!tomorrowStr) return;

    const tomorrowAps = appointments.filter(
      a => a.date === tomorrowStr && (a.status === 'pending' || a.status === 'checked-in')
    );

    const pendingReminders: SmsLog[] = [];

    tomorrowAps.forEach(apt => {
      // Check if a reminder log already exists for this appointment
      const alreadyHasReminder = smsLogs.some(
        log => log.appointmentId === apt.id && log.type === 'reminder'
      );
      if (!alreadyHasReminder) {
        const prefChannel = apt.reminderChannel || 'both';
        const formattedServices = apt.services.map(s => s.name).join(', ');

        // Prepare SMS Reminder text using customizable template
        const messageText = interpolateTemplate(notificationSettings.reminderTemplate, {
          customerName: apt.customerName,
          barberName: apt.barberName,
          date: apt.date,
          timeSlot: apt.timeSlot,
          services: formattedServices,
          customerEmail: apt.customerEmail,
          customerPhone: apt.customerPhone
        });

        if (prefChannel === 'sms' || prefChannel === 'both') {
          pendingReminders.push({
            id: `sms-rem-${Math.random().toString(36).substring(2, 9)}`,
            recipient: apt.customerPhone,
            recipientName: apt.customerName,
            role: 'customer',
            message: messageText + ' [SMS notification sent]',
            type: 'reminder',
            status: 'delivered',
            sentAt: `${todayStr} 09:00`,
            appointmentId: apt.id,
            channel: 'sms'
          });
        }

        if (prefChannel === 'email' || prefChannel === 'both') {
          pendingReminders.push({
            id: `email-rem-${Math.random().toString(36).substring(2, 9)}`,
            recipient: apt.customerEmail,
            recipientName: apt.customerName,
            role: 'customer',
            message: `[Email notification dispatched to: ${apt.customerEmail}]\nSubject: Upcoming Grooming Session tomorrow at ${apt.timeSlot}\n\nDear ${apt.customerName},\n\nThis is an email reminder for your upcoming session tomorrow, ${apt.date} at ${apt.timeSlot} with ${apt.barberName}.\n\nServices: ${formattedServices}.\n\nWe look forward to seeing you at Vance & Pierce!`,
            type: 'reminder',
            status: 'delivered',
            sentAt: `${todayStr} 09:05`,
            appointmentId: apt.id,
            channel: 'email'
          });
        }
      }
    });

    if (pendingReminders.length > 0) {
      setSmsLogs(prev => [...pendingReminders, ...prev]);
    }
  }, [appointments, smsLogs, todayStr, notificationSettings]);

  // Customer adds new booking
  const handleBookAppointment = (
    newAptData: Omit<Appointment, 'id' | 'pricePaid' | 'tip'>,
    registerAsCustomer?: boolean
  ) => {
    const newId = `apt-${Math.random().toString(36).substring(2, 9)}`;
    const newApt: Appointment = {
      ...newAptData,
      id: newId,
      pricePaid: newAptData.services.reduce((sum, s) => sum + s.price, 0),
      tip: 0
    };
    
    setAppointments(prev => [...prev, newApt]);

    // Send Real-Time SMS Confirmations
    const formattedServices = newApt.services.map(s => s.name).join(', ');
    const nowTimeStr = `${new Date().toISOString().slice(0, 10)} ${new Date().toTimeString().slice(0, 5)}`;
    
    const clientSms: SmsLog = {
      id: `sms-${Math.random().toString(36).substring(2, 9)}`,
      recipient: newApt.customerPhone,
      recipientName: newApt.customerName,
      role: 'customer',
      message: `Hi ${newApt.customerName}, your Vance & Pierce grooming appointment with ${newApt.barberName} is scheduled on ${newApt.date} at ${newApt.timeSlot} (${formattedServices}).`,
      type: 'booking',
      status: 'delivered',
      sentAt: nowTimeStr,
      appointmentId: newId
    };

    const staffLogs: SmsLog[] = [];
    if (notificationSettings.enableBookingAlerts) {
      const barberSmsText = interpolateTemplate(notificationSettings.bookingAlertTemplate, {
        customerName: newApt.customerName,
        barberName: newApt.barberName,
        date: newApt.date,
        timeSlot: newApt.timeSlot,
        services: formattedServices,
        customerEmail: newApt.customerEmail,
        customerPhone: newApt.customerPhone
      });

      // Notify the specific staff member (assigned barber)
      staffLogs.push({
        id: `sms-${Math.random().toString(36).substring(2, 9)}`,
        recipient: newApt.barberName,
        recipientName: newApt.barberName,
        role: 'barber',
        message: barberSmsText,
        type: 'booking',
        status: 'delivered',
        sentAt: nowTimeStr,
        appointmentId: newId
      });

      // Central notify shop manager / front desk
      if (notificationSettings.notifySpecificStaffPhone) {
        staffLogs.push({
          id: `sms-${Math.random().toString(36).substring(2, 9)}`,
          recipient: notificationSettings.notifySpecificStaffPhone,
          recipientName: 'Shop Manager (Front Desk)',
          role: 'barber',
          message: `[Central Desk Staff Alert] ${barberSmsText}`,
          type: 'booking',
          status: 'delivered',
          sentAt: nowTimeStr,
          appointmentId: newId
        });
      }
    }

    setSmsLogs(prev => [clientSms, ...staffLogs, ...prev]);

    // Handle profile registration
    if (registerAsCustomer) {
      const existing = customers.find(c => c.phone === newApt.customerPhone || c.email === newApt.customerEmail);
      if (!existing) {
        const newProfile: CustomerProfile = {
          id: `c-${Math.random().toString(36).substring(2, 9)}`,
          name: newApt.customerName,
          phone: newApt.customerPhone,
          email: newApt.customerEmail,
          preferredBarberId: newApt.barberId,
          preferredStyle: newApt.services[0]?.name,
          notes: newApt.notes
        };
        setCustomers(prev => [...prev, newProfile]);
      }
    }
  };

  // Admin updates appointment statuses or checkout tip settlements
  const handleUpdateAppointments = (updated: Appointment[]) => {
    // Detect cancellation triggers
    updated.forEach(updatedApt => {
      const oldApt = appointments.find(a => a.id === updatedApt.id);
      if (oldApt && oldApt.status !== 'cancelled' && updatedApt.status === 'cancelled') {
        const formattedServices = updatedApt.services.map(s => s.name).join(', ');
        const nowTimeStr = `${new Date().toISOString().slice(0, 10)} ${new Date().toTimeString().slice(0, 5)}`;

        const clientSms: SmsLog = {
          id: `sms-${Math.random().toString(36).substring(2, 9)}`,
          recipient: updatedApt.customerPhone,
          recipientName: updatedApt.customerName,
          role: 'customer',
          message: `Hi ${updatedApt.customerName}, your grooming appointment with ${updatedApt.barberName} scheduled on ${updatedApt.date} at ${updatedApt.timeSlot} has been cancelled.`,
          type: 'cancellation',
          status: 'delivered',
          sentAt: nowTimeStr,
          appointmentId: updatedApt.id
        };

        const staffLogs: SmsLog[] = [];
        if (notificationSettings.enableCancellationAlerts) {
          const cancellationText = interpolateTemplate(notificationSettings.cancellationAlertTemplate, {
            customerName: updatedApt.customerName,
            barberName: updatedApt.barberName,
            date: updatedApt.date,
            timeSlot: updatedApt.timeSlot,
            services: formattedServices,
            customerEmail: updatedApt.customerEmail,
            customerPhone: updatedApt.customerPhone
          });

          // Notify the specific staff member (assigned barber)
          staffLogs.push({
            id: `sms-${Math.random().toString(36).substring(2, 9)}`,
            recipient: updatedApt.barberName,
            recipientName: updatedApt.barberName,
            role: 'barber',
            message: cancellationText,
            type: 'cancellation',
            status: 'delivered',
            sentAt: nowTimeStr,
            appointmentId: updatedApt.id
          });

          // Central notify shop manager / front desk
          if (notificationSettings.notifySpecificStaffPhone) {
            staffLogs.push({
              id: `sms-${Math.random().toString(36).substring(2, 9)}`,
              recipient: notificationSettings.notifySpecificStaffPhone,
              recipientName: 'Shop Manager (Front Desk)',
              role: 'barber',
              message: `[Central Desk Staff Alert] ${cancellationText}`,
              type: 'cancellation',
              status: 'delivered',
              sentAt: nowTimeStr,
              appointmentId: updatedApt.id
            });
          }
        }

        setSmsLogs(prev => [clientSms, ...staffLogs, ...prev]);
      }
    });

    setAppointments(updated);
  };

  // Admin modifies barbers working schedules/availability
  const handleUpdateBarbers = (updated: Barber[]) => {
    setBarbers(updated);
  };

  // Admin adds product retail sale logs
  const handleAddRetailSale = (sale: RetailSale) => {
    setRetailSales(prev => [...prev, sale]);
  };

  // Reset demo capability
  const handleResetData = () => {
    if (window.confirm('Reset all databases (bookings, daily sales, services, customers, SMS) back to pre-seeded catalog data?')) {
      localStorage.removeItem('barber_system_services');
      localStorage.removeItem('barber_system_barbers');
      localStorage.removeItem('barber_system_appointments');
      localStorage.removeItem('barber_system_retail_sales');
      localStorage.removeItem('barber_system_customers');
      localStorage.removeItem('barber_system_sms');
      
      setServices(INITIAL_SERVICES);
      setBarbers(INITIAL_BARBERS);
      setAppointments(INITIAL_APPOINTMENTS);
      setRetailSales(INITIAL_RETAIL_SALES);
      setCustomers(INITIAL_CUSTOMERS);
      setSmsLogs(INITIAL_SMS_LOGS);
      setViewMode('lobby');
    }
  };

  // Calculate live dashboard quick stats for Front Lobby Ticker
  const activeBarbersCount = barbers.filter(b => b.status === 'available').length;
  

  // Outstanding today's booked sessions
  const todaysRemainingBookings = appointments.filter(
    a => a.date === todayStr && (a.status === 'pending' || a.status === 'checked-in')
  ).length;

  return (
    <div className={`min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-amber-500 selection:text-slate-900 theme-${theme}`} id="main-application-shell">
      
      {/* GLOBAL NAVBAR HEADER */}
      <header className="border-b-2 border-slate-900 bg-white sticky top-0 z-40 px-6 py-4" id="main-navigation-bar">
        <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div 
            onClick={() => setViewMode('lobby')} 
            className="flex items-center gap-4 cursor-pointer hover:opacity-90 transition-opacity"
            id="logo-brand-block"
          >
            <div className="w-12 h-12 bg-slate-900 flex items-center justify-center shrink-0">
              <div className="w-5 h-5 border-2 border-white rotate-45 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-amber-500"></div>
              </div>
            </div>
            <div>
              <span className="font-black text-slate-900 text-lg tracking-tighter uppercase block leading-none">Vance &amp; Pierce</span>
              <span className="text-[9px] font-black tracking-[0.25em] text-slate-400 uppercase leading-none mt-1 block">Management / Est. 2021</span>
            </div>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold" id="navbar-links">
            <button
              onClick={() => setViewMode('lobby')}
              className={`px-4 py-2 border-2 transition-all font-black uppercase tracking-wider cursor-pointer ${
                viewMode === 'lobby' 
                  ? 'bg-slate-900 text-white border-slate-900 shadow-[2px_2px_0px_#f59e0b]' 
                  : 'bg-white text-slate-900 border-slate-200 hover:border-slate-900 hover:bg-slate-50'
              }`}
            >
              Main Lobby
            </button>
            <button
              onClick={() => setViewMode('booking')}
              className={`px-4 py-2 border-2 transition-all font-black uppercase tracking-wider cursor-pointer ${
                viewMode === 'booking' 
                  ? 'bg-slate-900 text-white border-slate-900 shadow-[2px_2px_0px_#f59e0b]' 
                  : 'bg-white text-slate-900 border-slate-200 hover:border-slate-900 hover:bg-slate-50'
              }`}
            >
              Self-Booking
            </button>
            <button
              onClick={() => setViewMode('admin')}
              className={`px-4 py-2 border-2 transition-all font-black uppercase tracking-wider cursor-pointer ${
                viewMode === 'admin' 
                  ? 'bg-slate-900 text-white border-slate-900 shadow-[2px_2px_0px_#f59e0b]' 
                  : 'bg-white text-slate-900 border-slate-200 hover:border-slate-900 hover:bg-slate-50'
              }`}
            >
              Shop Control Desk
            </button>

            {/* Accent divider */}
            <span className="text-slate-300 h-6 w-px bg-slate-300 hidden md:inline-block" />

            {/* Theme / Visual style Selector */}
            <div className="flex items-center gap-1 bg-white border-2 border-slate-900 px-2 py-1.5 shadow-[2px_2px_0px_#000000] font-mono text-[9px] font-black uppercase text-slate-800">
              <Palette className="w-3.5 h-3.5 text-slate-900 shrink-0" />
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as any)}
                className="bg-transparent font-black tracking-wider uppercase border-none focus:outline-none focus:ring-0 cursor-pointer text-slate-900 pr-1.5 py-0"
              >
                <option value="luxury-cream">🌸 Luxury Cream</option>
                <option value="neobrutalist">⚡ Neo-Brutalist</option>
                <option value="nordic-clean">❄️ Nordic Minimal</option>
                <option value="obsidian-dark">🌌 Sapphire Obsidian</option>
              </select>
            </div>

            <button
              onClick={handleResetData}
              className="text-[9px] font-black uppercase tracking-widest font-mono text-slate-400 hover:text-red-950 bg-white hover:bg-neutral-50 border border-slate-200 px-3 py-1.5 transition-colors cursor-pointer"
            >
              Reset Data
            </button>
          </nav>
        </div>
      </header>

      {/* VIEWPORTS ROUTER */}
      <main className="px-4 py-8 md:py-12 max-w-7xl mx-auto flex-1 flex flex-col items-center justify-center">
        
        <AnimatePresence mode="wait">
          
          {/* LOBBY VIEW VIEWPORT */}
          {viewMode === 'lobby' && (
            <motion.div
              key="lobby"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="w-full space-y-12 animate-fade-in"
              id="lobby-viewport"
            >
              {/* BRAND PROMO BANNER */}
              <div className="relative overflow-hidden bg-white border-2 border-slate-900 p-6 md:p-12 text-left shadow-[12px_12px_0px_rgba(15,23,42,0.08)] flex flex-col md:flex-row justify-between items-center gap-8" id="lobby-promo-banner">
                
                {/* Geometric accents instead of golden light spill */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 border-l border-b border-slate-900/10 pointer-events-none" />
                
                <div className="space-y-6 max-w-xl z-10">
                  <div className="inline-flex items-center gap-1.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-550 shrink-0" /> EST. 2021 &bull; BROOKLYN NYC
                  </div>
                  
                  <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tighter leading-none uppercase">
                    Meticulous Grooming Craftsmanship
                  </h1>
                  
                  <p className="text-slate-650 text-sm leading-relaxed max-w-lg">
                    Vance &amp; Pierce is a modern gentlemen&apos;s salon blending vintage straight-razor care rituals with flawless contemporary skin taper styling.
                  </p>

                  <div className="pt-2 flex flex-wrap gap-4">
                    <button
                      onClick={() => setViewMode('booking')}
                      className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-900 border-2 border-slate-900 px-6 py-3 font-black text-xs uppercase tracking-widest shadow-[4px_4px_0px_#0f172a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_#0f172a] transition-all cursor-pointer"
                    >
                      Book Your Session <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('admin')}
                      className="inline-flex items-center gap-2 bg-white border-2 border-slate-900 text-slate-900 hover:bg-slate-50 px-6 py-3 font-black text-xs uppercase tracking-widest shadow-[4px_4px_0px_rgba(15,23,42,0.08)] transition-all cursor-pointer"
                    >
                      Manage Crew &amp; Schedules
                    </button>
                  </div>
                </div>

                {/* Info Ticker Card panel */}
                <div className="w-full md:w-80 bg-slate-900 text-white p-6 border-2 border-slate-905 space-y-5 shadow-[12px_12px_0px_rgba(245,158,11,0.2)] shrink-0 z-10" id="lobby-ticker-card">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] border-b border-slate-800 pb-2">Desk Operations</h3>
                  
                  <div className="space-y-4 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-800 border border-slate-705 flex items-center justify-center text-amber-500 shrink-0">
                        <Users className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-slate-500 font-mono block text-[9px] uppercase">CREW STATUS</span>
                        <div className="font-black text-white uppercase tracking-tight">
                          {activeBarbersCount} of {barbers.length} Barbers Available
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-800 border border-slate-705 flex items-center justify-center text-amber-500 shrink-0">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-slate-500 font-mono block text-[9px] uppercase">TODAY&apos;S DEMAND</span>
                        <div className="font-black text-white uppercase tracking-tight">
                          {todaysRemainingBookings} Active Slots Left
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-800 border border-slate-705 flex items-center justify-center text-amber-500 shrink-0">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-slate-500 font-mono block text-[9px] uppercase">RATED STAFF</span>
                        <div className="font-black text-amber-500 flex items-center gap-1">
                          4.8/5.0 <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* LOBBY GRID: SERVICES DISPLAY & CREW BOARD */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
                
                {/* Services Leaf */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex items-baseline justify-between border-b-2 border-slate-900 pb-2">
                    <h2 className="text-sm font-black uppercase tracking-widest text-slate-900">Services Catalog</h2>
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider font-mono">Precision Grooming Care</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="lobby-services-catalog">
                    {services.map((s) => (
                      <div key={s.id} className="p-5 bg-white border border-slate-900 flex flex-col justify-between shadow-[6px_6px_0px_rgba(15,23,42,0.06)] hover:shadow-[10px_10px_0px_rgba(15,23,42,0.09)] transition-all text-left">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <h3 className="font-black uppercase tracking-tight text-slate-900 text-sm">{s.name}</h3>
                            <span className="bg-slate-900 text-white text-[11px] font-mono font-black px-2 py-0.5 shrink-0 block">${s.price}</span>
                          </div>
                          <p className="text-slate-600 text-xs leading-relaxed mt-2 h-10 line-clamp-2 text-stone-500">{s.description}</p>
                        </div>
                        <div className="text-[9px] font-black tracking-wider uppercase font-mono text-slate-400 mt-4 border-t border-slate-100 pt-2 flex justify-between items-center">
                          <span>Category: {s.category}</span>
                          <span className="text-slate-900 font-bold font-mono">{s.duration} mins</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Barber Spotlights */}
                <div className="lg:col-span-4 space-y-4">
                  <div className="flex items-baseline justify-between border-b-2 border-slate-900 pb-2">
                    <h2 className="text-sm font-black uppercase tracking-widest text-slate-900">Active Crew</h2>
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider font-mono">Professional Roster</span>
                  </div>

                  <div className="space-y-4" id="lobby-crew-roster">
                    {barbers.map((b) => (
                      <div key={b.id} className="p-4 bg-white border border-slate-900 flex items-center justify-between shadow-[6px_6px_0px_rgba(15,23,42,0.06)]">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-900 border-2 border-amber-500 flex items-center justify-center text-white font-black text-xs shrink-0">
                            {b.name.split(' ').map(n=>n[0]).join('')}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h3 className="font-black text-slate-900 text-xs uppercase tracking-tight">{b.name}</h3>
                              <span className="text-[9px] font-black tracking-wider uppercase text-slate-400 bg-slate-100 px-1">{b.role}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] text-amber-600 font-black flex items-center gap-0.5">
                                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0" /> {b.rating}
                              </span>
                              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">({b.reviewsCount} reviews)</span>
                            </div>
                          </div>
                        </div>

                        {/* Status Light Tag */}
                        <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider bg-slate-50 border border-slate-200 px-2 py-1">
                          <span className={`w-2.5 h-2.5 ${
                            b.status === 'available' ? 'bg-amber-500 border border-slate-900' : b.status === 'on-break' ? 'bg-slate-700' : 'bg-slate-300'
                          }`} />
                          <span className="font-bold text-slate-900">
                            {b.status === 'available' ? 'Active' : b.status === 'on-break' ? 'Break' : 'Away'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* CONSOLE SHORTCUT INFORMATION */}
              <div className="bg-white border-2 border-slate-900 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 text-left shadow-[8px_8px_0px_rgba(15,23,42,0.06)]">
                <div className="space-y-1">
                  <h4 className="text-sm font-black uppercase text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-slate-900 shrink-0" /> Shop Manager Access
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
                    Internal administration tools: settle completed styling appointments, customize daily work shifts, log over-the-counter styling retail sales, and access daily financial reports.
                  </p>
                </div>
                <button
                  onClick={() => setViewMode('admin')}
                  className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-widest transition-all cursor-pointer flex items-center gap-2 border border-slate-900 shrink-0 shadow-[4px_4px_0px_rgba(245,158,11,0.2)]"
                >
                  Enter Control Console <ChevronRight className="w-4 h-4 text-amber-500 shrink-0" />
                </button>
              </div>

            </motion.div>
          )}

          {/* CUSTOMER SELF-BOOKING FLOATING CONTAINER */}
          {viewMode === 'booking' && (
            <motion.div
              key="booking"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="w-full"
              id="booking-viewport"
            >
              <CustomerBooking
                services={services}
                barbers={barbers}
                appointments={appointments}
                customers={customers}
                onBookAppointment={handleBookAppointment}
                onCancel={() => setViewMode('lobby')}
              />
            </motion.div>
          )}

          {/* INTERNAL ADMIN DESK / MANAGEMENT PANEL */}
          {viewMode === 'admin' && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="w-full"
              id="admin-viewport"
            >
              <AdminPanel
                services={services}
                onUpdateServices={setServices}
                barbers={barbers}
                appointments={appointments}
                retailSales={retailSales}
                onUpdateAppointments={handleUpdateAppointments}
                onUpdateBarbers={handleUpdateBarbers}
                onAddRetailSale={handleAddRetailSale}
                customers={customers}
                onUpdateCustomers={setCustomers}
                smsLogs={smsLogs}
                onUpdateSmsLogs={setSmsLogs}
                notificationSettings={notificationSettings}
                onUpdateNotificationSettings={setNotificationSettings}
              />
            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* FOOTER SECTION */}
      <footer className="mt-16 border-t-2 border-slate-900 pt-8 pb-12 flex flex-col sm:flex-row justify-between items-center text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 gap-4 container mx-auto px-6" id="main-global-footer">
        <div className="flex flex-wrap gap-x-8 gap-y-2 justify-center sm:justify-start">
          <span className="text-slate-900 border-2 border-slate-900 bg-white px-2 py-0.5 font-bold">System: Stable</span>
          <span className="self-center">Cloud Sync: Active</span>
          <span className="self-center">Ledger: Local persistence</span>
        </div>
        <div className="flex items-center gap-3 text-slate-900">
          <div className="flex items-center bg-white border-2 border-slate-900 px-3 py-1 font-mono text-[10px] font-black text-slate-800 shadow-[2px_2px_0px_#f59e0b]">
            <span>TODAY: {todayStr}</span>
            <button
              onClick={() => {
                const tomorrow = getNextDateStr(todayStr);
                setTodayStr(tomorrow);
              }}
              className="ml-2 px-1.5 py-0.5 bg-amber-400 hover:bg-amber-500 border border-slate-900 font-sans font-black text-[9px] cursor-pointer"
              title="Click to roll system date forward 24h"
            >
              +24H
            </button>
          </div>
          <div className="w-4 h-0.5 bg-slate-900 hidden sm:block"></div>
          <span>Vance &amp; Pierce &copy; 2026</span>
        </div>
      </footer>

    </div>
  );
}
