/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Clock, 
  Sparkles, 
  PieChart as PieIcon, 
  UserPlus, 
  ShoppingBag, 
  Calendar, 
  Award, 
  CheckCircle2, 
  Trash2, 
  UserCheck, 
  Plus, 
  Check, 
  CalendarRange, 
  Scissors, 
  Search, 
  Check as CheckIcon,
  ChevronDown
} from 'lucide-react';
import { Service, Barber, Appointment, RetailSale, CustomerProfile, SmsLog, NotificationSettings } from '../types';

interface AdminPanelProps {
  services: Service[];
  onUpdateServices: (services: Service[]) => void;
  barbers: Barber[];
  appointments: Appointment[];
  retailSales: RetailSale[];
  onUpdateAppointments: (appointments: Appointment[]) => void;
  onUpdateBarbers: (barbers: Barber[]) => void;
  onAddRetailSale: (sale: RetailSale) => void;
  customers: CustomerProfile[];
  onUpdateCustomers: (customers: CustomerProfile[]) => void;
  smsLogs: SmsLog[];
  onUpdateSmsLogs: (smsLogs: SmsLog[]) => void;
  notificationSettings: NotificationSettings;
  onUpdateNotificationSettings: (settings: NotificationSettings) => void;
}

export default function AdminPanel({
  services,
  onUpdateServices,
  barbers,
  appointments,
  retailSales,
  onUpdateAppointments,
  onUpdateBarbers,
  onAddRetailSale,
  customers,
  onUpdateCustomers,
  smsLogs,
  onUpdateSmsLogs,
  notificationSettings,
  onUpdateNotificationSettings
}: AdminPanelProps) {
  // Navigation inside Admin Panel
  const [activeTab, setActiveTab] = useState<'earnings' | 'schedule' | 'bookings' | 'retail' | 'services' | 'clients' | 'sms'>('earnings');
  
  // Date filter for tracking (default: Today 2026-05-26)
  const [selectedAdminDate, setSelectedAdminDate] = useState<string>('2026-05-26');
  
  // States for Settlement / Checkout
  const [checkoutApt, setCheckoutApt] = useState<Appointment | null>(null);
  const [tipAmount, setTipAmount] = useState<number>(0);
  
  // States for Quick Manual Booking Form (Admin Desk)
  const [quickCustomerName, setQuickCustomerName] = useState<string>('');
  const [quickCustomerPhone, setQuickCustomerPhone] = useState<string>('');
  const [quickBarberId, setQuickBarberId] = useState<string>('');
  const [quickServiceId, setQuickServiceId] = useState<string>('');
  const [quickTimeSlot, setQuickTimeSlot] = useState<string>('12:00');
  
  // States for Dynamic Retail Sale Form
  const [retailProductName, setRetailProductName] = useState<string>('');
  const [retailCategory, setRetailCategory] = useState<'styling' | 'shave' | 'beard' | 'merchandise'>('styling');
  const [retailQty, setRetailQty] = useState<number>(1);
  const [retailPrice, setRetailPrice] = useState<number>(25);
  const [retailBarberId, setRetailBarberId] = useState<string>('');

  // Service Customization states
  const [serviceFormMode, setServiceFormMode] = useState<'create' | 'edit'>('create');
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceName, setServiceName] = useState('');
  const [servicePrice, setServicePrice] = useState<number>(30);
  const [serviceDuration, setServiceDuration] = useState<number>(30);
  const [serviceCategory, setServiceCategory] = useState<'hair' | 'beard' | 'combo' | 'treatment'>('hair');
  const [serviceDescription, setServiceDescription] = useState('');

  // Customers/Clients states
  const [clientFormMode, setClientFormMode] = useState<'create' | 'edit'>('create');
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPrefBarber, setClientPrefBarber] = useState('');
  const [clientPrefStyle, setClientPrefStyle] = useState('');
  const [clientNotes, setClientNotes] = useState('');
  const [clientQuery, setClientQuery] = useState('');

  // SMS Alert composer
  const [smsRecipient, setSmsRecipient] = useState('');
  const [smsRecipientName, setSmsRecipientName] = useState('');
  const [smsRole, setSmsRole] = useState<'customer' | 'barber'>('customer');
  const [smsText, setSmsText] = useState('');
  const [smsType, setSmsType] = useState<'reminder' | 'booking' | 'cancellation'>('reminder');
  const [smsSubTab, setSmsSubTab] = useState<'logs' | 'settings'>('logs');

  // Active hover tooltip stats for custom SVG line chart
  const [hoveredChartPoint, setHoveredChartPoint] = useState<any | null>(null);

  // Search Filter for bookings
  const [bookingSearch, setBookingSearch] = useState<string>('');

  // Date list for selection
  const adminDates = ['2026-05-23', '2026-05-24', '2026-05-25', '2026-05-26'];

  // Calculate stats for the *currently selected admin date*
  const currentDailyStats = useMemo(() => {
    const dayApts = appointments.filter(a => a.date === selectedAdminDate && a.status !== 'cancelled');
    const completedApts = dayApts.filter(a => a.status === 'completed');
    const daySales = retailSales.filter(s => s.date === selectedAdminDate);

    const appointmentsRevenue = completedApts.reduce((sum, a) => sum + a.pricePaid, 0);
    const totalTips = completedApts.reduce((sum, a) => sum + a.tip, 0);
    const retailRevenue = daySales.reduce((sum, s) => sum + (s.price * s.qty), 0);

    const totalRevenue = appointmentsRevenue + totalTips + retailRevenue;
    
    return {
      totalRevenue,
      appointmentsRevenue,
      totalTips,
      retailRevenue,
      bookingsCount: dayApts.length,
      completedCount: completedApts.length,
      averageTicket: completedApts.length > 0 ? (appointmentsRevenue / completedApts.length) : 0,
    };
  }, [appointments, retailSales, selectedAdminDate]);

  // Generate analytical dataset of overall trend earnings for the line chart (daily totals on May 23rd to 26th)
  const historicalTrends = useMemo(() => {
    return adminDates.map(date => {
      const dayApts = appointments.filter(a => a.date === date && a.status === 'completed');
      const daySales = retailSales.filter(s => s.date === date);

      const aptRev = dayApts.reduce((sum, a) => sum + a.pricePaid + a.tip, 0);
      const retailRev = daySales.reduce((sum, s) => sum + (s.price * s.qty), 0);
      const total = aptRev + retailRev;

      // Label formatted cleanly
      const dayLabel = new Date(date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      return {
        date,
        label: dayLabel,
        total,
        appointments: aptRev,
        retail: retailRev,
        count: dayApts.length
      };
    });
  }, [appointments, retailSales]);

  // Barber Performance leaderboard (total completed haircut revenue + retail commissions on this date)
  const barberLeaderboard = useMemo(() => {
    return barbers.map(barber => {
      const barberApts = appointments.filter(a => a.date === selectedAdminDate && a.barberId === barber.id && a.status === 'completed');
      const barberSales = retailSales.filter(s => s.date === selectedAdminDate && s.barberId === barber.id);

      const serviceRevenue = barberApts.reduce((sum, a) => sum + a.pricePaid, 0);
      const totalTips = barberApts.reduce((sum, a) => sum + a.tip, 0);
      const retailRevenue = barberSales.reduce((sum, s) => sum + (s.price * s.qty), 0);

      return {
        ...barber,
        serviceRevenue,
        totalTips,
        retailRevenue,
        totalGenerated: serviceRevenue + totalTips + retailRevenue,
        appointmentsLed: barberApts.length
      };
    }).sort((a, b) => b.totalGenerated - a.totalGenerated);
  }, [barbers, appointments, retailSales, selectedAdminDate]);

  // Service popular metric
  const servicePopularity = useMemo(() => {
    const serviceMap: { [key: string]: { name: string; count: number; totalRev: number } } = {};
    
    // Seed keys with all services
    services.forEach(s => {
      serviceMap[s.id] = { name: s.name, count: 0, totalRev: 0 };
    });

    appointments.filter(a => a.date === selectedAdminDate && a.status === 'completed').forEach(apt => {
      apt.services.forEach(s => {
        if (serviceMap[s.id]) {
          serviceMap[s.id].count += 1;
          serviceMap[s.id].totalRev += s.price;
        } else {
          serviceMap[s.id] = { name: s.name, count: 1, totalRev: s.price };
        }
      });
    });

    return Object.values(serviceMap).sort((a,b) => b.count - a.count);
  }, [services, appointments, selectedAdminDate]);

  // Settle Appointment check-out
  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!checkoutApt) return;

    const updated = appointments.map(apt => {
      if (apt.id === checkoutApt.id) {
        return {
          ...apt,
          status: 'completed' as const,
          tip: Number(tipAmount)
        };
      }
      return apt;
    });

    onUpdateAppointments(updated);
    setCheckoutApt(null);
    setTipAmount(0);
  };

  // Change appointment status (pending, check-in, check-out, cancelled)
  const handleUpdateStatus = (aptId: string, status: Appointment['status']) => {
    if (status === 'completed') {
      const apt = appointments.find(a => a.id === aptId);
      if (apt) {
        setCheckoutApt(apt);
        setTipAmount(Math.round(apt.pricePaid * 0.15)); // default 15% tip preset
      }
      return;
    }

    const updated = appointments.map(apt => {
      if (apt.id === aptId) {
        return { ...apt, status };
      }
      return apt;
    });
    onUpdateAppointments(updated);
  };

  // Quick Walk-In Booking Handler
  const handleQuickBooking = (e: FormEvent) => {
    e.preventDefault();
    if (!quickCustomerName || !quickBarberId || !quickServiceId) return;

    const selectedBarber = barbers.find(b => b.id === quickBarberId);
    const selectedService = services.find(s => s.id === quickServiceId);
    if (!selectedBarber || !selectedService) return;

    const walkInApt: Appointment = {
      id: `walk-${Math.random().toString(36).substring(2, 9)}`,
      barberId: selectedBarber.id,
      barberName: selectedBarber.name,
      services: [selectedService],
      customerName: quickCustomerName,
      customerPhone: quickCustomerPhone || 'Desk Walk-in',
      customerEmail: 'walkin@desk.com',
      date: selectedAdminDate,
      timeSlot: quickTimeSlot,
      status: 'completed', // Walk-ins completed at checkout typically
      pricePaid: selectedService.price,
      tip: 0
    };

    onUpdateAppointments([...appointments, walkInApt]);
    
    // Reset form
    setQuickCustomerName('');
    setQuickCustomerPhone('');
    setQuickBarberId('');
    setQuickServiceId('');
  };

  // Quick Retail Sale Handler
  const handleRetailSaleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!retailProductName || !retailQty || !retailPrice) return;

    const newSale: RetailSale = {
      id: `rtl-${Math.random().toString(36).substring(2, 9)}`,
      productName: retailProductName,
      category: retailCategory,
      qty: Number(retailQty),
      price: Number(retailPrice),
      barberId: retailBarberId || undefined,
      date: selectedAdminDate
    };

    onAddRetailSale(newSale);

    // Reset Form
    setRetailProductName('');
    setRetailQty(1);
    setRetailPrice(20);
    setRetailBarberId('');
  };

  // Staff Schedule parameters modifier
  const handleToggleStaffStatus = (barberId: string) => {
    const nextStates: Barber['status'][] = ['available', 'on-break', 'off-duty'];
    
    const updated = barbers.map(b => {
      if (b.id === barberId) {
        const currIndex = nextStates.indexOf(b.status);
        const nextIndex = (currIndex + 1) % nextStates.length;
        return { ...b, status: nextStates[nextIndex] };
      }
      return b;
    });
    onUpdateBarbers(updated);
  };

  const handleToggleStaffWorkingDays = (barberId: string, day: number) => {
    const updated = barbers.map(b => {
      if (b.id === barberId) {
        let nextDays = [...b.workingDays];
        if (nextDays.includes(day)) {
          // Keep at least one day
          if (nextDays.length > 1) {
            nextDays = nextDays.filter(d => d !== day);
          }
        } else {
          nextDays.push(day);
        }
        return { ...b, workingDays: nextDays.sort() };
      }
      return b;
    });
    onUpdateBarbers(updated);
  };

  // Filters appointments listed in current view table
  const filteredAppointmentsList = useMemo(() => {
    return appointments.filter(a => {
      const matchDate = a.date === selectedAdminDate;
      const matchSearch = bookingSearch === '' || 
        a.customerName.toLowerCase().includes(bookingSearch.toLowerCase()) ||
        a.barberName.toLowerCase().includes(bookingSearch.toLowerCase()) ||
        a.services.some(s => s.name.toLowerCase().includes(bookingSearch.toLowerCase()));
      return matchDate && matchSearch;
    }).sort((a,b) => a.timeSlot.localeCompare(b.timeSlot));
  }, [appointments, selectedAdminDate, bookingSearch]);


  // SVG Area Chart parameters
  const svgChartDimensions = { width: 440, height: 160 };
  const maxHistoricRevenue = useMemo(() => {
    const maxVal = Math.max(...historicalTrends.map(t => t.total));
    return maxVal > 0 ? maxVal * 1.15 : 500; // adding margins
  }, [historicalTrends]);

  const svgLinePoints = useMemo(() => {
    if (historicalTrends.length === 0) return '';
    return historicalTrends.map((t, index) => {
      const x = (index / (historicalTrends.length - 1)) * (svgChartDimensions.width - 40) + 20;
      const y = svgChartDimensions.height - (t.total / maxHistoricRevenue) * (svgChartDimensions.height - 30) - 15;
      return `${x},${y}`;
    }).join(' ');
  }, [historicalTrends, maxHistoricRevenue]);

  return (
    <div className="w-full bg-white border-2 border-slate-900 text-slate-950 overflow-hidden shadow-[12px_12px_0px_rgba(15,23,42,0.08)] flex flex-col h-full min-h-[640px]" id="admin-management-panel">
      
      {/* HEADER SECTION WITH NAVIGATION & DATE SELECTOR */}
      <div className="bg-slate-900 p-6 border-b-2 border-slate-905 text-white" id="admin-header">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white text-slate-900 flex items-center justify-center shrink-0">
              <div className="w-4 h-4 border border-slate-900 rotate-45 flex items-center justify-center">
                <div className="w-1 h-1 bg-amber-500"></div>
              </div>
            </div>
            <div>
              <h2 className="text-sm font-black tracking-widest text-white flex items-center gap-1.5 uppercase">
                Admin Control Desk
              </h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1">Grooming ledger schedules, over-the-counter sales, &amp; retail diagnostics.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Quick date picker tabs */}
            <div className="flex items-center bg-slate-800 px-3 py-1.5 border border-slate-700">
              <Calendar className="w-3.5 h-3.5 text-amber-500 mr-2 shrink-0" />
              <select
                value={selectedAdminDate}
                onChange={(e) => setSelectedAdminDate(e.target.value)}
                className="bg-transparent text-xs font-black text-slate-100 focus:outline-none pr-1 focus:ring-0 uppercase tracking-wider select-white"
                id="admin-date-selector"
              >
                {adminDates.map((date) => {
                  const label = date === '2026-05-26' ? 'Today' : new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                  return (
                    <option key={date} value={date} className="bg-slate-900 text-slate-100 text-xs py-1">
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Main Tabs */}
            <div className="flex flex-wrap bg-slate-800 p-1 border border-slate-750 gap-0.5 md:gap-0">
              {(['earnings', 'schedule', 'bookings', 'retail', 'services', 'clients', 'sms'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                    activeTab === tab 
                      ? 'bg-amber-500 text-slate-900 font-black' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-750'
                  }`}
                  id={`tab-btn-${tab}`}
                >
                  {tab === 'sms' ? 'SMS Center' : tab === 'clients' ? 'Clients' : tab}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* RENDER ACTIVE TAB BODY */}
      <div className="flex-1 p-6 md:p-8 bg-slate-50" id="admin-main-body">
        
        {/* TAB 1: DASHBOARD & DAILY EARNINGS */}
        {activeTab === 'earnings' && (
          <div className="space-y-6" id="view-earnings">
            
            {/* Highlights Stats Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="stats-dashboard-row">
              <div className="p-4 bg-white border-2 border-slate-900 shadow-[4px_4px_0px_#000]">
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block mb-1 font-bold">Total Daily Revenue</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black text-slate-900 tracking-tighter font-mono">${currentDailyStats.totalRevenue}</span>
                  <span className="text-[10px] text-emerald-600 font-mono font-bold uppercase flex items-center gap-0.5">
                    <TrendingUp className="w-3 h-3" /> live
                  </span>
                </div>
                <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 mt-2 border-t border-slate-100 pt-1.5 font-bold">
                  <span>SERVICES: ${currentDailyStats.appointmentsRevenue}</span>
                  <span>RETAIL: ${currentDailyStats.retailRevenue}</span>
                </div>
              </div>

              <div className="p-4 bg-white border-2 border-slate-900 shadow-[4px_4px_0px_#000]">
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block mb-1 font-bold">Appointment Count</span>
                <span className="text-2xl font-black text-slate-900 tracking-tighter font-mono">{currentDailyStats.bookingsCount}</span>
                <div className="text-[9px] text-slate-500 font-mono mt-2 flex items-center gap-1 font-bold uppercase">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-500" />
                  <span>{currentDailyStats.completedCount} COMPLETED</span>
                </div>
              </div>

              <div className="p-4 bg-white border-2 border-slate-900 shadow-[4px_4px_0px_#000]">
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block mb-1 font-bold">Average Ticket Size</span>
                <span className="text-2xl font-black text-slate-900 tracking-tighter font-mono">${Math.round(currentDailyStats.averageTicket)}</span>
                <div className="text-[9px] text-slate-500 font-mono mt-2 font-bold uppercase tracking-tight">
                  Hair &amp; Beard Styling treatments
                </div>
              </div>

              <div className="p-4 bg-white border-2 border-slate-900 shadow-[4px_4px_0px_#f59e0b]">
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block mb-1 font-bold">Crew Tips Settle</span>
                <span className="text-2xl font-black text-amber-600 tracking-tighter font-mono">${currentDailyStats.totalTips}</span>
                <div className="text-[9px] text-slate-500 font-mono mt-2 font-bold uppercase">
                  Directly allocated to stylists
                </div>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              
              {/* HISTORICAL TREND RANGE CHART */}
              <div className="lg:col-span-8 bg-white border-2 border-slate-900 p-5 shadow-[6px_6px_0px_#000]">
                <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Earnings Trend Performance</h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase mt-0.5">combined sales metrics over daily cycles</p>
                  </div>
                  <div className="flex gap-4 text-[9px] font-mono font-bold uppercase">
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-slate-900 border border-black" /> Combined Cashflow</span>
                  </div>
                </div>

                {/* Built-in high-performance custom responsive SVG Area Line Chart */}
                <div className="relative pt-2" id="historical-trend-chart-box">
                  <svg 
                    viewBox={`0 0 ${svgChartDimensions.width} ${svgChartDimensions.height}`} 
                    className="w-full h-44 overflow-visible"
                  >
                    {/* Background Grids */}
                    {[0, 0.25, 0.5, 0.75, 1].map((p, i) => {
                      const y = 15 + p * (svgChartDimensions.height - 30);
                      const displayVal = Math.round(maxHistoricRevenue * (1 - p));
                      return (
                        <g key={i}>
                          <line 
                            x1="20" 
                            y1={y} 
                            x2={svgChartDimensions.width - 20} 
                            y2={y} 
                            stroke="#e2e8f0" 
                            strokeWidth="1.5" 
                          />
                          <text 
                            x="16" 
                            y={y + 3} 
                            fill="#64748b" 
                            fontSize="8" 
                            fontFamily="monospace" 
                            fontWeight="bold"
                            textAnchor="end"
                          >
                            ${displayVal}
                          </text>
                        </g>
                      );
                    })}

                    {/* Gradient fill pathway */}
                    <defs>
                      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.15" />
                        <stop offset="90%" stopColor="#f59e0b" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {historicalTrends.length > 0 && (
                      <path
                        d={`M 20,${svgChartDimensions.height - 15} L ${svgLinePoints} L ${svgChartDimensions.width - 20},${svgChartDimensions.height - 15} Z`}
                        fill="url(#areaGrad)"
                      />
                    )}

                    {/* Actual Trend line */}
                    <polyline
                      fill="none"
                      stroke="#0f172a"
                      strokeWidth="3.5"
                      points={svgLinePoints}
                      className="transition-all duration-300"
                    />

                    {/* Circles on datapoints */}
                    {historicalTrends.map((t, index) => {
                      const x = (index / (historicalTrends.length - 1)) * (svgChartDimensions.width - 40) + 20;
                      const y = svgChartDimensions.height - (t.total / maxHistoricRevenue) * (svgChartDimensions.height - 30) - 15;
                      const isHovered = hoveredChartPoint?.date === t.date;

                      return (
                        <circle
                          key={t.date}
                          cx={x}
                          cy={y}
                          r={isHovered ? 7 : 5}
                          fill={isHovered ? '#f59e0b' : '#0f172a'}
                          stroke="#ffffff"
                          strokeWidth="2"
                          className="cursor-pointer transition-all duration-150"
                          onMouseEnter={() => setHoveredChartPoint(t)}
                          onMouseLeave={() => setHoveredChartPoint(null)}
                        />
                      );
                    })}
                  </svg>

                  {/* Standard Chart X-Axis Labels */}
                  <div className="flex justify-between px-3 mt-1.5 border-t border-slate-100 pt-2">
                    {historicalTrends.map((t) => (
                      <span 
                        key={t.date} 
                        className={`text-[9px] font-mono uppercase tracking-wider transition-colors ${
                          selectedAdminDate === t.date ? 'text-amber-600 font-bold underline' : 'text-slate-500 font-bold'
                        }`}
                      >
                        {t.label}
                      </span>
                    ))}
                  </div>

                  {/* Interactive Dynamic Overlaid Tooltip banner */}
                  <div className="mt-3 min-h-12 bg-slate-55 bg-slate-50 border-2 border-slate-900 p-2.5 flex items-center justify-between">
                    {hoveredChartPoint ? (
                      <div className="flex items-center justify-between w-full">
                        <div>
                          <span className="text-[9px] text-amber-600 font-mono font-bold uppercase tracking-widest block">Cycle statistics for {hoveredChartPoint.label}</span>
                          <span className="font-bold text-xs text-slate-800 uppercase tracking-tight">
                            {hoveredChartPoint.count} sessions completed
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-slate-400 text-[9px] block font-mono font-bold uppercase">Cash Captured</span>
                          <span className="text-sm font-black text-slate-900 font-mono">${hoveredChartPoint.total}</span>
                        </div>
                      </div>
                    ) : (
                      <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Hover metrics points to isolate ledger breakdowns.
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* BARBER PERFORMANCE LEADERBOARD COOP */}
              <div className="lg:col-span-4 bg-white border-2 border-slate-900 p-5 shadow-[6px_6px_0px_#000] flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-1 border-b border-slate-200 pb-2">Stylist Standings</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide mb-4">Revenues generated on {selectedAdminDate}</p>
                  
                  <div className="space-y-3.5" id="leaderboard-list">
                    {barberLeaderboard.map((item, index) => {
                      const percentage = barberLeaderboard[0].totalGenerated > 0 
                        ? (item.totalGenerated / barberLeaderboard[0].totalGenerated) * 100 
                        : 0;

                      return (
                        <div key={item.id} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[9px] text-slate-400 font-black">0{index+1}</span>
                              <span className="font-bold text-slate-900 uppercase tracking-tight">{item.name}</span>
                              <span className="text-[9px] text-slate-500 font-bold font-mono">({item.appointmentsLed} shifts)</span>
                            </div>
                            <span className="font-mono font-black text-slate-900">${item.totalGenerated}</span>
                          </div>
                          
                          {/* Mini ratio bar */}
                          <div className="w-full bg-slate-100 h-2.5 border border-slate-900">
                            <div 
                              className="bg-slate-900 h-full transition-all duration-300 border-r border-amber-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          {item.totalTips > 0 && (
                            <div className="text-[9px] font-mono text-slate-500 text-right font-bold uppercase">
                              Gratuitous Tips: ${item.totalTips}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t-2 border-slate-100">
                  <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase">
                    <span>Active Force:</span>
                    <span className="text-slate-950 font-black">{barbers.filter(b => b.status === 'available').length} crew available today</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Popular service insights & Recent Walk-in / Retails list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="bg-white border-2 border-slate-900 p-5 shadow-[6px_6px_0px_#000]">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-1 border-b border-slate-200 pb-2">High Demand Services</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide mb-4">Treatment volume for {selectedAdminDate}</p>

                <div className="space-y-2.5">
                  {servicePopularity.map((s, idx) => (
                    <div key={s.name} className="flex justify-between items-center text-xs p-2.5 bg-slate-50 border border-slate-900 shadow-[2px_2px_0px_#000]">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 bg-slate-900 text-white flex items-center justify-center font-mono text-[9px] font-black">
                          {idx + 1}
                        </span>
                        <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">{s.name}</span>
                      </div>
                      <div className="flex items-center gap-3 font-mono text-[10px] font-bold">
                        <span className="text-slate-500">{s.count} SLOTS</span>
                        <span className="text-slate-950 font-black">${s.totalRev}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* RETAIL PRODUCTS OVERVIEW IN DASHBOARD */}
              <div className="bg-white border-2 border-slate-900 p-5 shadow-[6px_6px_0px_#000] flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-1 border-b border-slate-200 pb-2">Over-The-Counter Transactions</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide mb-4">Retail audit for {selectedAdminDate}</p>

                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {retailSales.filter(rs => rs.date === selectedAdminDate).length === 0 ? (
                      <div className="text-center py-8 text-slate-400 text-[10px] font-black uppercase italic">
                        No over-the-counter sales logged on this day.
                      </div>
                    ) : (
                      retailSales
                        .filter(rs => rs.date === selectedAdminDate)
                        .map((sale) => (
                          <div key={sale.id} className="flex justify-between items-center text-xs p-2.5 bg-slate-50 border border-slate-900 shadow-[2px_2px_0px_#000]">
                            <div>
                              <span className="font-black text-slate-900 uppercase text-[11px] tracking-tight block">{sale.productName}</span>
                              <span className="text-[9px] font-mono text-slate-400 font-bold uppercase">Section: {sale.category} &bull; Units: {sale.qty}</span>
                            </div>
                            <span className="font-mono font-black text-slate-900 shrink-0">${sale.qty * sale.price}</span>
                          </div>
                        ))
                    )}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-200">
                  <button
                    onClick={() => setActiveTab('retail')}
                    className="w-full text-center py-2.5 bg-amber-500 hover:bg-amber-600 border-2 border-slate-900 text-xs font-black uppercase tracking-widest text-slate-905 hover:shadow shadow-[2px_2px_0px_#000] transition-all cursor-pointer"
                  >
                    Manage Inventory &amp; Log Retail Sale
                  </button>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: STAFF SCHEDULES */}
        {activeTab === 'schedule' && (
          <div className="space-y-6" id="view-schedule">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b-2 border-slate-900">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">Staff Master rosters</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Control active shifts, update working days, and toggle real-time availability states.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="staff-shifts-grid">
              {barbers.map((barber) => {
                const isWorkingToday = barber.workingDays.includes(
                  new Date(selectedAdminDate + 'T00:00:00').getDay()
                );

                return (
                  <div key={barber.id} className="p-5 bg-white border-2 border-slate-900 shadow-[6px_6px_0px_rgba(15,23,42,0.06)] flex flex-col justify-between space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-11 h-11 border-2 border-slate-900 flex items-center justify-center font-black text-sm shadow-[2px_2px_0px_#000] shrink-0 ${barber.avatarColor}`}>
                          {barber.name.split(' ').map(n=>n[0]).join('')}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="font-extrabold text-xs text-slate-900 uppercase tracking-tight">{barber.name}</h4>
                            <span className="text-[8px] font-mono font-black bg-slate-900 text-amber-500 px-1.5 py-0.5 border border-slate-800 uppercase tracking-widest">
                              {barber.role}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500 block font-bold uppercase tracking-tight mt-1">SHIFT TIMING: {barber.shiftStart} - {barber.shiftEnd}</span>
                        </div>
                      </div>

                      {/* State Modifier button */}
                      <button
                        onClick={() => handleToggleStaffStatus(barber.id)}
                        className={`px-3 py-1.5 border-2 border-slate-900 text-[10px] font-mono font-black cursor-pointer uppercase tracking-wider transition-all ${
                          barber.status === 'available'
                            ? 'bg-emerald-400 text-slate-950 shadow-[2px_2px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none'
                            : barber.status === 'on-break'
                              ? 'bg-amber-400 text-slate-950 shadow-[2px_2px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none'
                              : 'bg-slate-100 text-slate-400 border-slate-300'
                        }`}
                        title="Click to toggle status available -> break -> off-duty"
                      >
                        {barber.status === 'available' && 'Available'}
                        {barber.status === 'on-break' && 'On-Break'}
                        {barber.status === 'off-duty' && 'Off-Duty'}
                      </button>
                    </div>

                    {/* Active working days selector block */}
                    <div className="space-y-1.5">
                      <span className="text-[8px] font-mono text-slate-450 text-slate-500 uppercase tracking-widest block font-bold">Assigned Grooming Days</span>
                      <div className="flex gap-1.5 flex-wrap">
                        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((dayChar, dayIdx) => {
                          const isAssigned = barber.workingDays.includes(dayIdx);
                          return (
                            <button
                              key={dayIdx}
                              onClick={() => handleToggleStaffWorkingDays(barber.id, dayIdx)}
                              className={`w-8 h-8 border-2 border-slate-900 text-xs font-mono font-black transition-all cursor-pointer ${
                                isAssigned 
                                  ? 'bg-amber-500 text-slate-950 shadow-[2px_2px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none' 
                                  : 'bg-white text-slate-400 hover:text-slate-900'
                              }`}
                            >
                              {dayChar}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] font-mono font-bold">
                      <span className="text-slate-400 uppercase">DAY COMPATIBILITY:</span>
                      {isWorkingToday ? (
                        <span className="text-emerald-700 font-bold flex items-center gap-1 uppercase tracking-tight">
                          <CheckIcon className="w-3.5 h-3.5" /> Working Today ({selectedAdminDate})
                        </span>
                      ) : (
                        <span className="text-slate-400 italic uppercase">Off-Duty on {selectedAdminDate}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: BOOKING MANAGEMENT */}
        {activeTab === 'bookings' && (
          <div className="space-y-6" id="view-bookings">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b-2 border-slate-900">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">Front Desk Queue</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Check-in customers, process cancellations, and update status metrics in real time.</p>
              </div>

              {/* Booking search bar */}
              <div className="relative w-full max-w-xs" id="booking-search-container">
                <Search className="absolute left-3 top-3.5 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="SEARCH QUEUE CLIENTS..."
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  className="w-full bg-white border-2 border-slate-900 text-xs text-slate-900 pl-9 pr-4 py-2 flex items-center focus:outline-none focus:ring-0 placeholder:text-slate-400 font-mono font-bold uppercase tracking-wider shadow-[2px_2px_0px_#000]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* APPOINTMENT ACTIONS SYSTEM */}
              <div className="lg:col-span-8 space-y-3">
                <h4 className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-1 font-black">GROOMING DOSSIER &bull; {selectedAdminDate}</h4>
                
                {filteredAppointmentsList.length === 0 ? (
                  <div className="text-center py-12 bg-white border-2 border-slate-90 threshold text-slate-400 text-[10px] font-black uppercase italic shadow-[4px_4px_0px_rgba(0,0,0,0.05)] border-slate-900">
                    {bookingSearch ? 'No matches discovered within active filter scope.' : 'No customer sessions registered on this date.'}
                  </div>
                ) : (
                  <div className="space-y-3" id="bookings-queue-stack">
                    {filteredAppointmentsList.map((apt) => (
                      <div key={apt.id} className="p-4 bg-white border-2 border-slate-900 shadow-[4px_4px_0px_rgba(15,23,42,0.06)] hover:bg-slate-50/50 transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-[9px] font-black text-slate-900 bg-amber-400 border border-slate-900 px-2 py-0.5">
                              {apt.timeSlot}
                            </span>
                            <span className="font-black text-xs text-slate-900 uppercase tracking-wide">{apt.customerName}</span>
                            <span className="text-[9px] text-slate-500 font-mono font-bold">({apt.customerPhone})</span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-slate-500 font-bold">
                            <span className="flex items-center gap-1.5 uppercase">
                              <Scissors className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                              <strong className="text-slate-800 font-black">
                                {apt.services.map(s => s.name).join(', ')}
                              </strong>
                            </span>
                            <span className="text-slate-300">&bull;</span>
                            <span className="text-slate-900 font-black font-mono">${apt.pricePaid}</span>
                            <span className="text-slate-300">&bull;</span>
                            <span className="text-[9px] font-mono bg-slate-900 text-amber-400 px-1.5 py-0.5 uppercase tracking-wider">
                              STYLUST: {apt.barberName}
                            </span>
                          </div>

                          {apt.notes && (
                            <p className="text-[9px] font-mono text-slate-400 uppercase tracking-tight max-w-sm">&ldquo;{apt.notes}&rdquo;</p>
                          )}
                        </div>

                        {/* Booking Status Action Row */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0 pt-1 sm:pt-0">
                          {apt.status === 'completed' && (
                            <div className="text-right">
                              <span className="text-[9px] bg-emerald-400 text-slate-905 border border-slate-900 px-2 py-1 font-mono uppercase tracking-widest font-black shadow-[2px_2px_0px_#000]">
                                Settle Done
                              </span>
                              {apt.tip > 0 && <span className="block text-[9px] text-amber-600 font-mono font-bold mt-1 uppercase">Gratuitous: +${apt.tip} tip</span>}
                            </div>
                          )}

                          {apt.status === 'pending' && (
                            <>
                              <button 
                                onClick={() => handleUpdateStatus(apt.id, 'checked-in')}
                                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 hover:text-amber-400 border-2 border-slate-900 text-white text-[10px] font-mono font-black uppercase tracking-wider transition-all shadow-[2px_2px_0px_#000] cursor-pointer"
                              >
                                Check-In
                              </button>
                              <button 
                                onClick={() => handleUpdateStatus(apt.id, 'cancelled')}
                                className="px-3 py-1.5 bg-white hover:bg-rose-50 border-2 border-slate-900 text-slate-800 text-[10px] font-mono font-black uppercase tracking-wider transition-all shadow-[2px_2px_0px_#000] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </>
                          )}

                          {apt.status === 'checked-in' && (
                            <>
                              <button 
                                onClick={() => handleUpdateStatus(apt.id, 'completed')}
                                className="px-3 py-1.5 bg-amber-405 bg-amber-500 hover:bg-amber-600 border-2 border-slate-900 text-slate-900 text-[10px] font-mono font-black uppercase tracking-wider transition-all shadow-[2px_2px_0px_#000] cursor-pointer"
                              >
                                Complete Settle
                              </button>
                              <button 
                                onClick={() => handleUpdateStatus(apt.id, 'no-show')}
                                className="px-3 py-1.5 bg-white hover:bg-slate-50 border-2 border-slate-900 text-slate-500 text-[10px] font-mono font-black uppercase tracking-wider transition-all shadow-[2px_2px_0px_#000] cursor-pointer"
                              >
                                No-Show
                              </button>
                            </>
                          )}

                          {apt.status === 'no-show' && (
                            <span className="text-[9px] bg-slate-100 text-slate-500 border-2 border-slate-900 px-2.5 py-1 font-mono uppercase tracking-widest font-black">
                              Unattended Shift
                            </span>
                          )}

                          {apt.status === 'cancelled' && (
                            <span className="text-[9px] bg-rose-50 text-rose-705 text-rose-700 border-2 border-rose-900 px-2.5 py-1 font-mono uppercase tracking-widest font-black">
                              Cancelled
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* QUICK DESK WALK-IN PROCESSOR */}
              <div className="lg:col-span-4 bg-white border-2 border-slate-900 p-5 shadow-[6px_6px_0px_#000]">
                <form onSubmit={handleQuickBooking} className="space-y-4">
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-1 border-b border-slate-200 pb-2">Manual Back-Desk Entry</h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Process immediate walk-in bookings without pre-scheduling.</p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Customer Name</label>
                      <input
                        required
                        type="text"
                        placeholder="WALK-IN GENTLEMAN"
                        value={quickCustomerName}
                        onChange={(e) => setQuickCustomerName(e.target.value)}
                        className="w-full bg-white border-2 border-slate-900 text-xs text-slate-900 px-3 py-2 focus:outline-none font-mono font-black"
                        id="walk-customer-name"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Customer Contact <span className="text-[8px] text-slate-400 font-black">(Optional)</span></label>
                      <input
                        type="text"
                        placeholder="Phone or Walk-in notes"
                        value={quickCustomerPhone}
                        onChange={(e) => setQuickCustomerPhone(e.target.value)}
                        className="w-full bg-white border-2 border-slate-900 text-xs text-slate-900 px-3 py-2 focus:outline-none font-mono font-black"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Barber</label>
                        <select
                          required
                          value={quickBarberId}
                          onChange={(e) => setQuickBarberId(e.target.value)}
                          className="w-full bg-white border-2 border-slate-900 text-[10px] text-slate-800 px-2 py-2 focus:outline-none font-mono font-black"
                          id="walk-barber"
                        >
                          <option value="">Choose ...</option>
                          {barbers.filter(b => b.status === 'available').map(b => (
                            <option key={b.id} value={b.id}>{b.name.toUpperCase()}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Service</label>
                        <select
                          required
                          value={quickServiceId}
                          onChange={(e) => setQuickServiceId(e.target.value)}
                          className="w-full bg-white border-2 border-slate-900 text-[10px] text-slate-800 px-2 py-2 focus:outline-none font-mono font-black"
                          id="walk-service"
                        >
                          <option value="">Choose ...</option>
                          {services.map(s => (
                            <option key={s.id} value={s.id}>{s.name.toUpperCase()} (${s.price})</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Select Hour</label>
                      <select
                        value={quickTimeSlot}
                        onChange={(e) => setQuickTimeSlot(e.target.value)}
                        className="w-full bg-white border-2 border-slate-900 text-[10px] text-slate-800 px-2.5 py-2 focus:outline-none font-mono font-black"
                      >
                        {['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'].map(tSlot => (
                          <option key={tSlot} value={tSlot}>{tSlot}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 mt-2 bg-slate-900 hover:bg-slate-800 border-2 border-slate-900 text-xs font-black uppercase tracking-widest text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-[3px_3px_0px_rgba(0,0,0,0.15)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                    id="btn-quick-walkin-submit"
                  >
                    <Plus className="w-3.5 h-3.5 text-white" /> Log Walk-In Settlement
                  </button>
                </form>
              </div>

            </div>
          </div>
        )}

        {/* TAB 4: RETAIL STOCK & PRODUCT LOGS */}
        {activeTab === 'retail' && (
          <div className="space-y-6" id="view-retail">
            <div className="pb-3 border-b-2 border-slate-900">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">Retail Stock Cashier</h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Sell hair clays, beard oils, and styling kits at front desk checkout register.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              
              {/* Product Inventory Catalog */}
              <div className="md:col-span-8 space-y-4">
                <h4 className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-black">PREMIUM PRODUCT CATALOG ITEMS</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="retail-items-shelf">
                  {[
                    { name: 'Clay Pomade - High Hold', price: 24.00, desc: 'All day clean matte texture look with sandalwood scent.' },
                    { name: 'Premium Sandalwood Beard Oil', price: 28.00, desc: 'Hydrating base oils to softens coarse facial beard.' },
                    { name: 'Precision Shave Balm', price: 18.00, desc: 'Soothes shaver irritation and razor burns immediately.' },
                    { name: 'Styling Texturizing Sea Salt Spray', price: 22.00, desc: 'Sunkissed organic texturizing volume spray.' }
                  ].map((product) => (
                    <div 
                      key={product.name}
                      onClick={() => {
                        setRetailProductName(product.name);
                        setRetailPrice(product.price);
                      }}
                      className="p-4 bg-white border-2 border-slate-900 hover:bg-slate-50 transition-all text-left cursor-pointer shadow-[3px_3px_0px_#000] active:translate-y-[1px] active:translate-x-[1px] active:shadow-none group"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className="font-extrabold text-xs text-slate-900 group-hover:text-amber-600 transition-colors uppercase tracking-tight">{product.name}</span>
                        <span className="text-[10px] font-mono font-black text-slate-905 bg-amber-400 px-2 py-0.5 border border-slate-900 shrink-0">${product.price}</span>
                      </div>
                      <p className="text-slate-500 text-[9px] font-bold uppercase mt-2 leading-relaxed">{product.desc}</p>
                      <span className="text-[8px] text-amber-650 mt-2.5 block font-mono font-black uppercase tracking-wider">Click to select item &rarr;</span>
                    </div>
                  ))}
                </div>

                {/* History list for currently selected date */}
                <div className="pt-4 space-y-2">
                  <h4 className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-black border-b border-slate-200 pb-1">RETAIL TRANSACTIONS &bull; {selectedAdminDate}</h4>
                  
                  {retailSales.filter(rs => rs.date === selectedAdminDate).length === 0 ? (
                    <div className="text-[10px] italic font-mono uppercase text-slate-450 py-6 text-center bg-white border-2 border-slate-200 border-dashed">
                      No retail items logged on this date.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto">
                      {retailSales.filter(rs => rs.date === selectedAdminDate).map((sale) => (
                        <div key={sale.id} className="flex justify-between items-center bg-white border-2 border-slate-900 px-4 py-3 text-xs shadow-[2px_2px_0px_rgba(0,0,0,0.04)]">
                          <div>
                            <span className="font-black text-slate-900 uppercase block text-[11px]">{sale.productName}</span>
                            <span className="text-[9px] text-slate-400 font-mono font-bold uppercase">Sold By: {barbers.find(b=>b.id === sale.barberId)?.name || 'Desk Staff'}</span>
                          </div>
                          <span className="font-mono text-slate-905 font-black shrink-0">${sale.qty * sale.price} ({sale.qty} pcs &bull; ${sale.price})</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Log retail form */}
              <div className="md:col-span-4 bg-white border-2 border-slate-900 p-5 shadow-[6px_6px_0px_#000]">
                <form onSubmit={handleRetailSaleSubmit} className="space-y-4">
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-1 border-b border-slate-200 pb-2">Checkout Product Sale</h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Register product items sold directly to customers over the counter.</p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Product Search / Name</label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. Clay Pomade - High Hold"
                        value={retailProductName}
                        onChange={(e) => setRetailProductName(e.target.value)}
                        className="w-full bg-white border-2 border-slate-900 text-xs text-slate-900 px-3 py-2 focus:outline-none font-mono font-black"
                        id="retail-product-name-input"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Category</label>
                      <select
                        value={retailCategory}
                        onChange={(e) => setRetailCategory(e.target.value as any)}
                        className="w-full bg-white border-2 border-slate-900 text-xs text-slate-900 px-2.5 py-2 focus:outline-none font-mono font-black"
                      >
                        <option value="styling">Styling Clay / Sprays</option>
                        <option value="beard">Beard Care / Oils</option>
                        <option value="shave">Shave Gels / Razors</option>
                        <option value="merchandise">Branded Merchandise</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Qty</label>
                        <input
                          required
                          type="number"
                          min="1"
                          max="20"
                          value={retailQty}
                          onChange={(e) => setRetailQty(Number(e.target.value))}
                          className="w-full bg-white border-2 border-slate-900 text-xs text-slate-900 px-3 py-2 focus:outline-none font-mono font-black"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Unit Price ($)</label>
                        <input
                          required
                          type="number"
                          min="1.00"
                          step="0.01"
                          value={retailPrice}
                          onChange={(e) => setRetailPrice(Number(e.target.value))}
                          className="w-full bg-white border-2 border-slate-900 text-xs text-slate-900 px-3 py-2 focus:outline-none font-mono font-black"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">Associated Stylist Commission</label>
                      <select
                        value={retailBarberId}
                        onChange={(e) => setRetailBarberId(e.target.value)}
                        className="w-full bg-white border-2 border-slate-900 text-xs text-slate-900 px-2.5 py-2 focus:outline-none font-mono font-black animate-none"
                        id="retail-staff-commission"
                      >
                        <option value="">No staff (Solely Desk)</option>
                        {barbers.map(b => (
                          <option key={b.id} value={b.id}>{b.name.toUpperCase()}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 mt-2 bg-slate-900 hover:bg-slate-800 border-2 border-slate-900 text-xs font-black uppercase tracking-widest text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-[3px_3px_0px_rgba(0,0,0,0.15)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                    id="btn-retail-sale-submit"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-white" /> Settle Transaction
                  </button>
                </form>
              </div>

            </div>
          </div>
        )}

        {/* TAB 5: SERVICES CUSTOMIZATION */}
        {activeTab === 'services' && (
          <div className="space-y-6" id="view-services">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b-2 border-slate-900 pb-4">
              <div>
                <h3 className="text-lg font-black uppercase text-slate-900 tracking-tight">Services Customization</h3>
                <p className="text-xs text-slate-500">Add, edit, and safely retire styling treatments listed on the front ledger.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form Side */}
              <div className="bg-white border-2 border-slate-900 p-6 shadow-[4px_4px_0px_#000] h-fit">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-4 border-b pb-2">
                  {serviceFormMode === 'create' ? 'Create New Service' : 'Modify Styling Service'}
                </h4>
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!serviceName.trim()) return;
                    if (serviceFormMode === 'create') {
                      const newSrv: Service = {
                        id: `s-${Math.random().toString(36).substring(2, 9)}`,
                        name: serviceName.trim(),
                        price: Number(servicePrice),
                        duration: Number(serviceDuration),
                        category: serviceCategory,
                        description: serviceDescription.trim() || 'No description listed.'
                      };
                      onUpdateServices([...services, newSrv]);
                    } else if (serviceFormMode === 'edit' && editingServiceId) {
                      const updated = services.map(s => s.id === editingServiceId ? {
                        ...s,
                        name: serviceName.trim(),
                        price: Number(servicePrice),
                        duration: Number(serviceDuration),
                        category: serviceCategory,
                        description: serviceDescription.trim() || 'No description listed.'
                      } : s);
                      onUpdateServices(updated);
                    }
                    // Reset
                    setServiceName('');
                    setServicePrice(30);
                    setServiceDuration(30);
                    setServiceCategory('hair');
                    setServiceDescription('');
                    setServiceFormMode('create');
                    setEditingServiceId(null);
                  }}
                  className="space-y-4 text-xs"
                >
                  <div className="space-y-1.5 text-left">
                    <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Service Title *</label>
                    <input
                      required
                      type="text"
                      value={serviceName}
                      onChange={(e) => setServiceName(e.target.value)}
                      placeholder="e.g. Skin Fade Haircut"
                      className="w-full bg-white border-2 border-slate-900 text-slate-900 px-3 py-2 focus:outline-none font-bold placeholder:text-slate-300"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-left">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Cost Price ($) *</label>
                      <input
                        required
                        type="number"
                        min="5"
                        max="300"
                        value={servicePrice}
                        onChange={(e) => setServicePrice(Number(e.target.value))}
                        className="w-full bg-white border-2 border-slate-905 border-slate-900 text-slate-900 px-3 py-2 font-mono font-bold focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Duration (min) *</label>
                      <input
                        required
                        type="number"
                        min="10"
                        max="240"
                        step="5"
                        value={serviceDuration}
                        onChange={(e) => setServiceDuration(Number(e.target.value))}
                        className="w-full bg-white border-2 border-slate-905 border-slate-900 text-slate-900 px-3 py-2 font-mono font-bold focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Styling Category *</label>
                    <select
                      value={serviceCategory}
                      onChange={(e: any) => setServiceCategory(e.target.value)}
                      className="w-full bg-white border-2 border-slate-905 border-slate-900 text-slate-900 px-3 py-2 focus:outline-none font-bold"
                    >
                      <option value="hair">HAIR CARE & HAIR CUT</option>
                      <option value="beard">BEARD TRIM & SCULPTING</option>
                      <option value="combo">COMBO SPECIALS</option>
                      <option value="treatment">TREATMENTS & FACIALS</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Details Description</label>
                    <textarea
                      rows={3}
                      value={serviceDescription}
                      onChange={(e) => setServiceDescription(e.target.value)}
                      placeholder="e.g. Scissor work, hot steam face wrapping, specialized massage..."
                      className="w-full bg-white border-2 border-slate-905 border-slate-900 text-slate-900 px-3 py-2 focus:outline-none placeholder:text-slate-300 resize-none font-medium text-slate-700"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      className="flex-1 py-2 px-3 bg-amber-500 hover:bg-amber-600 border-2 border-slate-905 border-slate-900 text-slate-950 font-black uppercase tracking-widest cursor-pointer text-[10px]"
                    >
                      {serviceFormMode === 'create' ? 'Add Service' : 'Apply Edit'}
                    </button>
                    {serviceFormMode === 'edit' && (
                      <button
                        type="button"
                        onClick={() => {
                          setServiceName('');
                          setServicePrice(30);
                          setServiceDuration(30);
                          setServiceCategory('hair');
                          setServiceDescription('');
                          setServiceFormMode('create');
                          setEditingServiceId(null);
                        }}
                        className="px-3 py-2 text-[10px] bg-white hover:bg-slate-100 border-2 border-slate-905 border-slate-900 text-slate-800 uppercase font-black tracking-widest cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Lists Side */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white border-2 border-slate-905 border-slate-900 p-4 shadow-[4px_4px_0px_#000]">
                  <span className="text-[10px] uppercase font-mono tracking-widest font-black text-slate-400 block mb-3">Active Services Registry ({services.length})</span>
                  <div className="divide-y-2 divide-slate-900">
                    {services.map((srv) => (
                      <div key={srv.id} className="py-4 flex justify-between items-start gap-4 hover:bg-slate-50 transition-all p-2 bg-white">
                        <div className="space-y-1 max-w-md text-left">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black uppercase tracking-tight text-slate-950">{srv.name}</span>
                            <span className="text-[9px] font-black uppercase tracking-widest font-mono bg-slate-100 text-slate-500 border border-slate-300 px-1.5 py-0.5">
                              {srv.category}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 leading-relaxed font-semibold">{srv.description}</p>
                          <div className="flex items-center gap-4 text-[10px] text-slate-400 font-mono font-bold">
                            <span>DURATION: {srv.duration} MIN</span>
                            <span>PRICE: ${srv.price}</span>
                          </div>
                        </div>

                        <div className="flex gap-1.5 shrink-0">
                          <button
                            onClick={() => {
                              setServiceName(srv.name);
                              setServicePrice(srv.price);
                              setServiceDuration(srv.duration);
                              setServiceCategory(srv.category as any);
                              setServiceDescription(srv.description || '');
                              setServiceFormMode('edit');
                              setEditingServiceId(srv.id);
                            }}
                            className="p-1 px-2 border-2 border-slate-905 border-slate-900 bg-white hover:bg-slate-100 font-black uppercase tracking-wider text-[9px] text-slate-905 text-slate-900 cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to retire and delete the ${srv.name} service?`)) {
                                onUpdateServices(services.filter(s => s.id !== srv.id));
                              }
                            }}
                            className="p-1 px-2 border-2 border-slate-950 border-slate-900 bg-red-55 border-slate-200 bg-red-50 hover:bg-red-100 text-red-705 text-red-700 font-black uppercase tracking-wider text-[9px] cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: CLIENTS */}
        {activeTab === 'clients' && (
          <div className="space-y-6" id="view-clients">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b-2 border-slate-900 pb-4">
              <div>
                <h3 className="text-lg font-black uppercase text-slate-900 tracking-tight">Registered Clients Database</h3>
                <p className="text-xs text-slate-500">Track user histories, styling preferences, and coordinate client VIP profiles.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Profile Editor Panel */}
              <div className="bg-white border-2 border-slate-909 border-slate-900 p-6 shadow-[4px_4px_0px_#000] h-fit">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-4 border-b pb-2">
                  {clientFormMode === 'create' ? 'Register New Profile' : 'Modify Client Profile'}
                </h4>
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!clientName.trim() || !clientPhone.trim()) return;

                    if (clientFormMode === 'create') {
                      const newProfile: CustomerProfile = {
                        id: `c-${Math.random().toString(36).substring(2, 9)}`,
                        name: clientName.trim(),
                        phone: clientPhone.trim(),
                        email: clientEmail.trim() || 'No email',
                        preferredBarberId: clientPrefBarber || undefined,
                        preferredStyle: clientPrefStyle || undefined,
                        notes: clientNotes.trim() || undefined
                      };
                      onUpdateCustomers([...customers, newProfile]);
                    } else if (clientFormMode === 'edit' && editingClientId) {
                      const updated = customers.map(c => c.id === editingClientId ? {
                        ...c,
                        name: clientName.trim(),
                        phone: clientPhone.trim(),
                        email: clientEmail.trim() || 'No email',
                        preferredBarberId: clientPrefBarber || undefined,
                        preferredStyle: clientPrefStyle || undefined,
                        notes: clientNotes.trim() || undefined
                      } : c);
                      onUpdateCustomers(updated);
                    }
                    // Reset
                    setClientName('');
                    setClientPhone('');
                    setClientEmail('');
                    setClientPrefBarber('');
                    setClientPrefStyle('');
                    setClientNotes('');
                    setEditingClientId(null);
                    setClientFormMode('create');
                  }}
                  className="space-y-4 text-xs"
                >
                  <div className="space-y-1.5 text-left">
                    <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Client Name *</label>
                    <input
                      required
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Christian Bale"
                      className="w-full bg-white border-2 border-slate-900 text-slate-900 px-3 py-2 focus:outline-none font-bold placeholder:text-slate-300"
                      id="cli-input-name"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-left">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Phone Number *</label>
                      <input
                        required
                        type="tel"
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="e.g. 555-0199"
                        className="w-full bg-white border-2 border-slate-900 text-slate-900 px-3 py-2 font-mono font-bold focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Email Address</label>
                      <input
                        type="email"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        placeholder="e.g. bale@wayne.com"
                        className="w-full bg-white border-2 border-slate-900 text-slate-900 px-3 py-2 font-mono font-bold focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Preferred Barber Choice</label>
                    <select
                      value={clientPrefBarber}
                      onChange={(e) => setClientPrefBarber(e.target.value)}
                      className="w-full bg-white border-2 border-slate-900 text-slate-900 px-3 py-2 font-bold focus:outline-none"
                    >
                      <option value="">No preference</option>
                      {barbers.map(b => (
                        <option key={b.id} value={b.id}>{b.name.toUpperCase()}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Preferred Haircut Style</label>
                    <input
                      type="text"
                      value={clientPrefStyle}
                      onChange={(e) => setClientPrefStyle(e.target.value)}
                      placeholder="e.g. High Skin Fade / Pompadour"
                      className="w-full bg-white border-2 border-slate-900 text-slate-900 px-3 py-2 font-bold focus:outline-none placeholder:text-slate-300"
                    />
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">VIP Styling Notes</label>
                    <textarea
                      rows={2}
                      value={clientNotes}
                      onChange={(e) => setClientNotes(e.target.value)}
                      placeholder="e.g. skin irritation issues, water temp prefer..."
                      className="w-full bg-white border-2 border-slate-900 text-slate-900 px-3 py-2 focus:outline-none placeholder:text-slate-350 resize-none font-medium text-slate-705"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      className="flex-1 py-1.5 px-3 bg-amber-500 hover:bg-amber-600 border-2 border-slate-900 text-slate-950 font-black uppercase tracking-widest cursor-pointer text-[10px]"
                    >
                      {clientFormMode === 'create' ? 'Create Client' : 'Apply Edit'}
                    </button>
                    {clientFormMode === 'edit' && (
                      <button
                        type="button"
                        onClick={() => {
                          setClientName('');
                          setClientPhone('');
                          setClientEmail('');
                          setClientPrefBarber('');
                          setClientPrefStyle('');
                          setClientNotes('');
                          setEditingClientId(null);
                          setClientFormMode('create');
                        }}
                        className="px-3 py-1.5 text-[10px] bg-white hover:bg-slate-100 border-2 border-slate-900 text-slate-800 uppercase font-black tracking-widest cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Profiles Dynamic Grid list side */}
              <div className="lg:col-span-2 space-y-4">
                {/* Search Bar */}
                <div className="relative animate-none mb-2">
                  <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={clientQuery}
                    onChange={(e) => setClientQuery(e.target.value)}
                    placeholder="Search Client Profiles by Name, Email, or Telephone..."
                    className="w-full bg-white border-2 border-slate-900 text-xs text-slate-900 pl-10 pr-4 py-3 font-semibold focus:outline-none shadow-[2px_2px_0px_#000]"
                    id="cli-search-bar"
                  />
                </div>

                <div className="space-y-4">
                  {customers
                    .filter(c => {
                      const q = clientQuery.trim().toLowerCase();
                      if (!q) return true;
                      return c.name.toLowerCase().includes(q) || 
                             c.phone.includes(q) || 
                             c.email.toLowerCase().includes(q);
                    })
                    .map((client) => {
                      // Fetch past appointment history for this client
                      const clientHistory = appointments.filter(apt => {
                        const cleanAptP = apt.customerPhone.replace(/[^0-9]/g, '');
                        const cleanClientP = client.phone.replace(/[^0-9]/g, '');
                        return (cleanAptP && cleanClientP && cleanClientP.includes(cleanAptP)) || 
                               apt.customerEmail.toLowerCase() === client.email.toLowerCase();
                      });

                      const favBarber = barbers.find(b => b.id === client.preferredBarberId);

                      return (
                        <div key={client.id} className="bg-white border-2 border-slate-900 p-5 shadow-[4px_4px_0px_#000] space-y-3">
                          <div className="flex justify-between items-start gap-4 pb-2 border-b border-slate-100 text-left">
                            <div>
                              <h4 className="text-sm font-black uppercase text-slate-950">{client.name}</h4>
                              <p className="font-mono text-[10px] text-slate-400 mt-1 uppercase tracking-wide">
                                ID: {client.id} | Email: {client.email} | Phone: {client.phone}
                              </p>
                            </div>
                            <div className="flex gap-1">
                              <button
                                onClick={() => {
                                  setClientName(client.name);
                                  setClientPhone(client.phone);
                                  setClientEmail(client.email);
                                  setClientPrefBarber(client.preferredBarberId || '');
                                  setClientPrefStyle(client.preferredStyle || '');
                                  setClientNotes(client.notes || '');
                                  setClientFormMode('edit');
                                  setEditingClientId(client.id);
                                }}
                                className="px-2 py-1 border-2 border-slate-900 bg-white hover:bg-slate-50 text-[10px] font-black uppercase tracking-wider cursor-pointer font-mono"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => {
                                  if (window.confirm(`Are you sure you want to delete profile for ${client.name}?`)) {
                                    onUpdateCustomers(customers.filter(c => c.id !== client.id));
                                  }
                                }}
                                className="px-2 py-1 border-2 border-slate-900 bg-red-50 hover:bg-red-100 text-red-700 text-[10px] font-black uppercase tracking-wider cursor-pointer font-mono text-center"
                              >
                                Delete
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-left">
                            <div className="p-2.5 bg-slate-50 border border-slate-200">
                              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block font-bold">PREFFERED STYLIST</span>
                              <span className="font-black text-slate-850 text-slate-800">{favBarber ? favBarber.name : 'No Preference'}</span>
                            </div>
                            <div className="p-2.5 bg-slate-50 border border-slate-200">
                              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block font-bold font-mono">STYLE PREFERENCE</span>
                              <span className="font-black text-slate-800 text-slate-705">{client.preferredStyle || 'None Listed'}</span>
                            </div>
                            <div className="p-2.5 bg-slate-50 border border-slate-200 col-span-2 sm:col-span-1">
                              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block font-bold">SESSIONS LEDGER</span>
                              <span className="font-mono font-black text-slate-800">{clientHistory.length} Outings</span>
                            </div>
                          </div>

                          {client.notes && (
                            <div className="text-[11px] p-2 bg-amber-50/50 border border-amber-200 italic font-medium leading-relaxed text-slate-600 text-left">
                              &ldquo;{client.notes}&rdquo;
                            </div>
                          )}

                          {/* Historical appointments history panel fold */}
                          {clientHistory.length > 0 && (
                            <div className="pt-2 text-left bg-white">
                              <span className="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-widest block mb-1">Sessions History Ledger</span>
                              <div className="max-h-24 overflow-y-auto border border-slate-200 divide-y divide-slate-100">
                                {clientHistory.map((apt) => (
                                  <div key={apt.id} className="p-2 flex justify-between items-center text-[10px] font-semibold text-slate-700 hover:bg-slate-50 bg-white">
                                    <div className="flex items-center gap-2">
                                      <span className="font-bold text-slate-900">{apt.date} at {apt.timeSlot}</span>
                                      <span className="text-slate-400">with {apt.barberName}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium text-[11px] text-slate-850">{apt.services.map(s => s.name).join(', ')}</span>
                                      <span className={`px-1.5 uppercase font-black text-[8px] border ${
                                        apt.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-350' :
                                        apt.status === 'cancelled' ? 'bg-red-50 text-red-700 border-red-200' :
                                        'bg-amber-50 text-amber-500 border-amber-200'
                                      }`}>
                                        {apt.status}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: OUTBOUND SMS DAEMON PANEL */}
        {activeTab === 'sms' && (() => {
          const mockSampleData = {
            customerName: 'Liam Neeson',
            customerPhone: '617-555-9003',
            customerEmail: 'liam.n@taken.org',
            barberName: 'Kai Aris',
            date: '2026-05-26',
            timeSlot: '14:00',
            services: 'Traditional Hot Towel Shave ($40)'
          };

          const getLivePreviewText = (template: string) => {
            let text = template;
            text = text.replace(/{customerName}/g, mockSampleData.customerName);
            text = text.replace(/{barberName}/g, mockSampleData.barberName);
            text = text.replace(/{date}/g, mockSampleData.date);
            text = text.replace(/{timeSlot}/g, mockSampleData.timeSlot);
            text = text.replace(/{services}/g, mockSampleData.services);
            text = text.replace(/{customerEmail}/g, mockSampleData.customerEmail);
            text = text.replace(/{customerPhone}/g, mockSampleData.customerPhone);
            return text;
          };

          return (
            <div className="space-y-6" id="view-sms">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b-2 border-slate-900 pb-4">
                <div>
                  <h3 className="text-lg font-black uppercase text-slate-905 text-slate-900 tracking-tight">Active SMS Notification Hub</h3>
                  <p className="text-xs text-slate-500">Track real-time SMS reminder delivery statuses, booking alerts, and cancellations daemon.</p>
                </div>
              </div>

              {/* Simulated Daemon Status Indicator Banner */}
              <div className="p-4 bg-emerald-50 border-2 border-emerald-500 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-left">
                <div className="flex items-center gap-3">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </span>
                  <div>
                    <h4 className="text-xs font-black uppercase text-slate-900 tracking-tight">SMS &amp; Email Daemon Status: RUNNING</h4>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono mt-0.5">Automated 24h client reminder queue checking is active.</p>
                  </div>
                </div>
                <div className="text-[10px] font-mono font-bold bg-white text-slate-800 border-2 border-slate-900 px-3 py-1 uppercase shrink-0">
                  DISPATCH QUEUE: {smsLogs.length} Outbound messages
                </div>
              </div>

              {/* Sub-tab navigation bar */}
              <div className="flex gap-2 border-b border-slate-300 pb-px">
                <button
                  type="button"
                  onClick={() => setSmsSubTab('logs')}
                  className={`px-4 py-2 font-mono text-xs font-black uppercase tracking-wider border-2 border-b-0 cursor-pointer transition-all ${
                    smsSubTab === 'logs'
                      ? 'bg-white border-slate-900 text-slate-900 translate-y-0.5 z-10 shadow-[2px_0px_0px_rgba(0,0,0,1)]'
                      : 'bg-slate-50 border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  📊 Real-Time Logs &amp; Outbox
                </button>
                <button
                  type="button"
                  onClick={() => setSmsSubTab('settings')}
                  className={`px-4 py-2 font-mono text-xs font-black uppercase tracking-wider border-2 border-b-0 cursor-pointer transition-all ${
                    smsSubTab === 'settings'
                      ? 'bg-white border-slate-900 text-slate-900 translate-y-0.5 z-10 shadow-[2px_0px_0px_rgba(0,0,0,1)]'
                      : 'bg-slate-50 border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  ⚙️ Automated Rules &amp; Templates
                </button>
              </div>

              {smsSubTab === 'logs' ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Quick Outbound Simulator */}
                  <div className="bg-white border-2 border-slate-900 p-6 shadow-[4px_4px_0px_#000] h-fit">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-4 border-b pb-2 flex items-center justify-start">
                      SMS Gateway Dispatcher
                    </h4>
                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!smsRecipient.trim() || !smsText.trim()) return;

                        const newMsg: SmsLog = {
                          id: `sms-manual-${Math.random().toString(36).substring(2, 9)}`,
                          recipient: smsRecipient.trim(),
                          recipientName: smsRecipientName.trim() || 'Custom Client',
                          role: smsRole,
                          message: smsText.trim(),
                          type: smsType,
                          status: 'delivered',
                          sentAt: `${new Date().toISOString().slice(0,10)} ${new Date().toTimeString().slice(0,5)}`,
                          appointmentId: 'manual-dispatch'
                        };

                        onUpdateSmsLogs([newMsg, ...smsLogs]);

                        // Reset
                        setSmsRecipient('');
                        setSmsRecipientName('');
                        setSmsText('');
                      }}
                      className="space-y-4 text-xs"
                    >
                      <div className="grid grid-cols-2 gap-3 text-left">
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Recipient Role *</label>
                          <select
                            value={smsRole}
                            onChange={(e: any) => setSmsRole(e.target.value)}
                            className="w-full bg-white border-2 border-slate-900 text-slate-900 px-3 py-2 focus:outline-none font-bold cursor-pointer"
                          >
                            <option value="customer">CUSTOMER</option>
                            <option value="barber">BARBER / STAFF</option>
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Alert Nature *</label>
                          <select
                            value={smsType}
                            onChange={(e: any) => setSmsType(e.target.value)}
                            className="w-full bg-white border-2 border-slate-900 text-slate-900 px-3 py-2 focus:outline-none font-bold cursor-pointer"
                          >
                            <option value="reminder">24H REMINDER</option>
                            <option value="booking">NEW BOOKING</option>
                            <option value="cancellation">CANCELLATION ALERT</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-left">
                        <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Recipient Name</label>
                        <input
                          type="text"
                          value={smsRecipientName}
                          onChange={(e) => setSmsRecipientName(e.target.value)}
                          placeholder="e.g. Liam Neeson or Vance"
                          className="w-full bg-white border-2 border-slate-900 text-slate-900 px-3 py-2 font-bold focus:outline-none placeholder:text-slate-300"
                        />
                      </div>

                      <div className="space-y-1.5 text-left">
                        <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Recipient Phone/Name *</label>
                        <input
                          required
                          type="text"
                          value={smsRecipient}
                          onChange={(e) => setSmsRecipient(e.target.value)}
                          placeholder="e.g. 617-555-9003"
                          className="w-full bg-white border-2 border-slate-900 text-slate-900 px-3 py-2 font-mono font-bold focus:outline-none placeholder:text-slate-300"
                        />
                      </div>

                      <div className="space-y-1.5 text-left">
                        <label className="text-[9px] font-mono text-slate-405 text-slate-400 uppercase tracking-widest block font-bold">SMS Message Body *</label>
                        <textarea
                          required
                          rows={3}
                          value={smsText}
                          onChange={(e) => setSmsText(e.target.value)}
                          placeholder="Type custom text alert..."
                          className="w-full bg-white border-2 border-slate-900 text-slate-900 px-3 py-2 focus:outline-none placeholder:text-slate-350 resize-none font-medium text-slate-700"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-widest cursor-pointer text-[10px] border-2 border-slate-900 shadow-[3px_3px_0px_rgba(0,0,0,0.15)] transition-all"
                      >
                        Simulate Gateway Outbox
                      </button>
                    </form>
                  </div>

                  {/* Dispatch Logs Queue View */}
                  <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white border-2 border-slate-900 p-4 shadow-[4px_4px_0px_#000]">
                      <span className="text-[10px] uppercase font-mono tracking-widest font-black text-slate-400 block mb-3">Gateway Dispatch Logs Queue</span>
                      <div className="space-y-3.5 divide-y divide-slate-100 text-left max-h-[600px] overflow-y-auto pr-1">
                        {smsLogs.map((log) => (
                          <div key={log.id} className="pt-3.5 first:pt-0 text-xs">
                            <div className="flex justify-between items-center text-[10.5px] font-mono text-slate-400 font-bold mb-1">
                              <span className="uppercase">{log.sentAt} | REF: {log.id}</span>
                              <span className={`${
                                log.channel === 'email' 
                                  ? 'bg-blue-50 text-blue-800 border border-blue-300' 
                                  : 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                              } px-1.5 py-0.5 font-bold uppercase tracking-wider text-[8px]`}>
                                {log.channel === 'email' ? 'EMAIL DISPATCHED' : 'SMS DISPATCHED'}
                              </span>
                            </div>
                            <p className="font-extrabold text-slate-900 leading-normal">
                              Recipient: <span className="font-bold text-slate-800">{log.recipientName}</span> ({log.recipient}) 
                              <span className="ml-2 bg-slate-100 border text-slate-500 px-1.5 py-0.5 text-[8px] uppercase tracking-widest font-mono font-black">{log.role}</span>
                            </p>
                            <p className="text-slate-600 mt-1 italic font-semibold leading-relaxed whitespace-pre-line">&ldquo;{log.message}&rdquo;</p>
                            <div className="mt-1 flex gap-2 font-mono text-[8px] tracking-widest text-slate-400 font-bold uppercase pt-1">
                              <span>NATURE: {log.type}</span>
                              <span>•</span>
                              <span>GATEWAY: {log.channel === 'email' ? 'Google Workspace SMTP' : 'Simulated Telco Pipeline'}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Column 1: Templates Editor */}
                  <div className="lg:col-span-8 space-y-6">
                    
                    {/* 1. Automated 24h reminders config */}
                    <div className="bg-white border-2 border-slate-900 p-5 shadow-[4px_4px_0px_#000] text-left space-y-4">
                      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3">
                        <div>
                          <h4 className="text-xs font-black uppercase text-slate-900 tracking-tight">24H Automated Client Reminders</h4>
                          <p className="text-[10px] text-slate-400 font-bold uppercase font-mono mt-0.5">Dispatched tomorrow morning relative to simulated date</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notificationSettings.enableReminders}
                            onChange={(e) => onUpdateNotificationSettings({
                              ...notificationSettings,
                              enableReminders: e.target.checked
                            })}
                            className="sr-only peer"
                          />
                          <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-400 border-2 border-slate-900"></div>
                        </label>
                      </div>

                      {notificationSettings.enableReminders ? (
                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">SMS Template Message</label>
                            <textarea
                              rows={3}
                              value={notificationSettings.reminderTemplate}
                              onChange={(e) => onUpdateNotificationSettings({
                                ...notificationSettings,
                                reminderTemplate: e.target.value
                              })}
                              placeholder="Hi {customerName}..."
                              className="w-full bg-white border-2 border-slate-900 text-xs text-slate-900 px-3 py-2 focus:outline-none font-bold"
                            />
                          </div>
                          {/* Live preview */}
                          <div className="bg-slate-50 border border-slate-300 p-3 rounded font-sans text-xs">
                            <span className="text-[8px] font-mono text-slate-400 font-extrabold uppercase tracking-wider block mb-1">💬 CLIENT SMS LIVE PREVIEW</span>
                            <p className="text-slate-700 italic font-semibold leading-relaxed">
                              {getLivePreviewText(notificationSettings.reminderTemplate)}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-400 italic font-semibold">Client 24h automated reminder scheduling is currently disabled.</p>
                      )}
                    </div>

                    {/* 2. Staff Booking Alerts config */}
                    <div className="bg-white border-2 border-slate-900 p-5 shadow-[4px_4px_0px_#000] text-left space-y-4">
                      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3">
                        <div>
                          <h4 className="text-xs font-black uppercase text-slate-900 tracking-tight">Staff New Booking Alerts</h4>
                          <p className="text-[10px] text-slate-400 font-bold uppercase font-mono mt-0.5">Dispatched in real-time when client places booking</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notificationSettings.enableBookingAlerts}
                            onChange={(e) => onUpdateNotificationSettings({
                              ...notificationSettings,
                              enableBookingAlerts: e.target.checked
                            })}
                            className="sr-only peer"
                          />
                          <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-400 border-2 border-slate-900"></div>
                        </label>
                      </div>

                      {notificationSettings.enableBookingAlerts ? (
                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">SMS Template Message</label>
                            <textarea
                              rows={3}
                              value={notificationSettings.bookingAlertTemplate}
                              onChange={(e) => onUpdateNotificationSettings({
                                ...notificationSettings,
                                bookingAlertTemplate: e.target.value
                              })}
                              placeholder="New Booking Alert..."
                              className="w-full bg-white border-2 border-slate-900 text-xs text-slate-900 px-3 py-2 focus:outline-none font-bold"
                            />
                          </div>
                          {/* Live preview */}
                          <div className="bg-slate-50 border border-slate-300 p-3 rounded font-sans text-xs">
                            <span className="text-[8px] font-mono text-slate-400 font-extrabold uppercase tracking-wider block mb-1">💬 STAFF SMS LIVE PREVIEW</span>
                            <p className="text-slate-700 italic font-semibold leading-relaxed">
                              {getLivePreviewText(notificationSettings.bookingAlertTemplate)}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-400 italic font-semibold">Staff booking alert dispatch is currently disabled.</p>
                      )}
                    </div>

                    {/* 3. Staff Cancellation Alerts config */}
                    <div className="bg-white border-2 border-slate-900 p-5 shadow-[4px_4px_0px_#000] text-left space-y-4">
                      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3">
                        <div>
                          <h4 className="text-xs font-black uppercase text-slate-900 tracking-tight">Staff Cancellation Alerts</h4>
                          <p className="text-[10px] text-slate-400 font-bold uppercase font-mono mt-0.5">Dispatched in real-time when booking is cancelled</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notificationSettings.enableCancellationAlerts}
                            onChange={(e) => onUpdateNotificationSettings({
                              ...notificationSettings,
                              enableCancellationAlerts: e.target.checked
                            })}
                            className="sr-only peer"
                          />
                          <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-400 border-2 border-slate-900"></div>
                        </label>
                      </div>

                      {notificationSettings.enableCancellationAlerts ? (
                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">SMS Template Message</label>
                            <textarea
                              rows={3}
                              value={notificationSettings.cancellationAlertTemplate}
                              onChange={(e) => onUpdateNotificationSettings({
                                ...notificationSettings,
                                cancellationAlertTemplate: e.target.value
                              })}
                              placeholder="Cancellation Alert..."
                              className="w-full bg-white border-2 border-slate-900 text-xs text-slate-900 px-3 py-2 focus:outline-none font-bold"
                            />
                          </div>
                          {/* Live preview */}
                          <div className="bg-slate-50 border border-slate-300 p-3 rounded font-sans text-xs">
                            <span className="text-[8px] font-mono text-slate-400 font-extrabold uppercase tracking-wider block mb-1">💬 STAFF SMS LIVE PREVIEW</span>
                            <p className="text-slate-700 italic font-semibold leading-relaxed">
                              {getLivePreviewText(notificationSettings.cancellationAlertTemplate)}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-400 italic font-semibold">Staff cancellation alert dispatch is currently disabled.</p>
                      )}
                    </div>
                  </div>

                  {/* Column 2: Guide & Routing */}
                  <div className="lg:col-span-4 space-y-6">
                    {/* Central Staff Routing Card */}
                    <div className="bg-white border-2 border-slate-900 p-5 shadow-[4px_4px_0px_#000] text-left space-y-4">
                      <h4 className="text-xs font-black uppercase text-slate-900 tracking-tight border-b-2 border-slate-900 pb-2 flex items-center gap-1.5">
                        🚨 Central Staff Alerts Routing
                      </h4>
                      <p className="text-[10px] text-slate-500 font-bold uppercase mt-1 leading-normal font-mono">
                        Mirror all booking &amp; cancellation staff alerts to the central desk manager
                      </p>

                      <div className="space-y-3.5 text-xs pt-1">
                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Manager Phone *</label>
                          <input
                            type="text"
                            value={notificationSettings.notifySpecificStaffPhone}
                            onChange={(e) => onUpdateNotificationSettings({
                              ...notificationSettings,
                              notifySpecificStaffPhone: e.target.value
                            })}
                            placeholder="e.g. 617-555-8800"
                            className="w-full bg-white border-2 border-slate-900 text-slate-900 px-3 py-2 font-mono font-bold focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Manager Email *</label>
                          <input
                            type="email"
                            value={notificationSettings.notifySpecificStaffEmail}
                            onChange={(e) => onUpdateNotificationSettings({
                              ...notificationSettings,
                              notifySpecificStaffEmail: e.target.value
                            })}
                            placeholder="e.g. manager@vance.com"
                            className="w-full bg-white border-2 border-slate-900 text-slate-900 px-3 py-2 font-mono font-bold focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Merge Tags Guide Card */}
                    <div className="bg-slate-900 text-white p-5 border-2 border-slate-900 shadow-[4px_4px_0px_rgba(245,158,11,0.2)] text-left space-y-3">
                      <h4 className="text-xs font-black uppercase text-amber-400 tracking-tight pb-1 border-b border-slate-800">
                        📝 Dynamic Template Merge Tags
                      </h4>
                      <p className="text-[10px] text-slate-400 leading-normal">
                        Insert these placeholders in your templates. They will dynamically evaluate on SMS pipeline dispatch:
                      </p>
                      <div className="space-y-2 font-mono text-[9px] text-slate-300">
                        <div className="flex justify-between border-b border-slate-800 pb-1">
                          <span className="font-bold text-amber-300">{"{customerName}"}</span>
                          <span>Client full name</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-1">
                          <span className="font-bold text-amber-300">{"{customerPhone}"}</span>
                          <span>Client phone number</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-1">
                          <span className="font-bold text-amber-300">{"{customerEmail}"}</span>
                          <span>Client email address</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-1">
                          <span className="font-bold text-amber-300">{"{barberName}"}</span>
                          <span>Assigned stylist name</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-1">
                          <span className="font-bold text-amber-300">{"{date}"}</span>
                          <span>Scheduled Date</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-1">
                          <span className="font-bold text-amber-300">{"{timeSlot}"}</span>
                          <span>Scheduled Time Slot</span>
                        </div>
                        <div className="flex justify-between pb-1">
                          <span className="font-bold text-amber-300">{"{services}"}</span>
                          <span>Names of selected services</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

      </div>

      {/* MODAL / BOTTOM SHEET OVERLAY FOR TIP AND COMPLETE SETTLEMENT */}
      <AnimatePresence>
        {checkoutApt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" id="checkout-modal">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.15 }}
              className="w-full max-w-md bg-white border-4 border-slate-900 overflow-hidden shadow-[12px_12px_0px_rgba(0,0,0,0.15)]"
            >
              <form onSubmit={handleCheckoutSubmit}>
                
                {/* Header title */}
                <div className="bg-slate-100 p-5 border-b-2 border-slate-900 flex justify-between items-center">
                  <div>
                    <h3 className="font-extrabold text-slate-910 text-slate-900 uppercase tracking-widest text-xs">Settle &amp; Checkout</h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase mt-0.5">Record payments and collect barber tip settlements.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckoutApt(null)}
                    className="text-slate-900 hover:text-slate-600 text-base font-black p-1 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                {/* Content body */}
                <div className="p-6 space-y-4">
                  <div className="bg-white border-2 border-slate-900 p-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-450 font-mono font-bold">CUSTOMER NAME:</span>
                      <span className="font-black text-slate-900 uppercase">{checkoutApt.customerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450 font-mono font-bold">STYLING EXPERT:</span>
                      <span className="font-black text-slate-900 uppercase">{checkoutApt.barberName}</span>
                    </div>
                    <div className="flex justify-between border-t-2 border-slate-100 pt-2 pb-1 text-slate-555">
                      <span className="font-bold uppercase text-[10px]">Services Selected:</span>
                      <span className="font-bold uppercase text-[10px] text-slate-800">{checkoutApt.services.map(s => s.name).join(', ')}</span>
                    </div>
                    <div className="flex justify-between text-xs font-black text-slate-900 pt-1 border-t-2 border-slate-100">
                      <span className="uppercase">Billing Charge:</span>
                      <span className="font-mono">${checkoutApt.pricePaid}</span>
                    </div>
                  </div>

                  {/* Tip calculator input */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Add Barber Tip ($)</label>
                    <div className="grid grid-cols-4 gap-2 mb-2">
                      {[
                        { label: 'No Tip', rate: 0 },
                        { label: '10%', rate: 0.10 },
                        { label: '15%', rate: 0.15 },
                        { label: '20%', rate: 0.20 }
                      ].map((preset) => {
                        const calculatedTip = Math.round(checkoutApt.pricePaid * preset.rate);
                        const isSelected = tipAmount === calculatedTip;
                        
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => setTipAmount(calculatedTip)}
                            className={`py-1.5 border-2 border-slate-905 border-slate-900 font-mono text-[9px] text-center transition-all cursor-pointer ${
                              isSelected 
                                ? 'bg-amber-400 text-slate-950 font-black shadow-[2px_2px_0px_#000]' 
                                : 'bg-white text-slate-700 hover:bg-slate-50 font-bold'
                            }`}
                          >
                            <span>{preset.label}</span>
                            {preset.rate > 0 && <span className="block text-[8px] opacity-80">${calculatedTip}</span>}
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative animate-none" id="tip-custom-holder">
                      <DollarSign className="absolute left-3 top-3 w-4 h-4 text-slate-900" />
                      <input
                        type="number"
                        min="0"
                        max="200"
                        value={tipAmount}
                        onChange={(e) => setTipAmount(Number(e.target.value))}
                        className="w-full bg-white border-2 border-slate-900 text-xs text-slate-920 text-slate-900 pl-9 pr-4 py-2.5 focus:outline-none font-mono font-black"
                        placeholder="Custom tip amount"
                        id="input-custom-tip"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-baseline pt-2 border-t-2 border-slate-950 text-xs">
                    <span className="text-slate-500 font-mono font-black">TOTAL TRANSACTION</span>
                    <span className="text-3xl font-black font-mono text-slate-950 tracking-tight">
                      ${checkoutApt.pricePaid + tipAmount}
                    </span>
                  </div>
                </div>

                {/* Footer buttons */}
                <div className="bg-slate-50 p-4 border-t-2 border-slate-900 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setCheckoutApt(null)}
                    className="px-4 py-2 bg-white border-2 border-slate-900 text-slate-800 hover:bg-slate-50 text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all active:translate-y-0.5"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-amber-400 hover:bg-amber-500 border-2 border-slate-900 text-slate-950 font-black text-[10px] uppercase tracking-widest shadow-[3px_3px_0px_#000] cursor-pointer hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
                    id="btn-checkout-confirm"
                  >
                    Confirm &amp; Record Revenue
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
