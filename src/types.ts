/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Service {
  id: string;
  name: string;
  price: number;
  duration: number; // in minutes
  category: 'hair' | 'beard' | 'combo' | 'treatment';
  description: string;
}

export interface Barber {
  id: string;
  name: string;
  role: 'Master Barber' | 'Senior Barber' | 'Junior Barber';
  avatarColor: string; // Tailwind bg color class
  rating: number;
  reviewsCount: number;
  specialties: string[];
  workingDays: number[]; // 0 = Sunday, 1 = Monday, etc.
  shiftStart: string; // "HH:MM"
  shiftEnd: string; // "HH:MM"
  status: 'available' | 'on-break' | 'off-duty';
}

export interface Appointment {
  id: string;
  barberId: string;
  barberName: string;
  services: Service[];
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // "HH:MM"
  status: 'pending' | 'checked-in' | 'completed' | 'no-show' | 'cancelled';
  notes?: string;
  pricePaid: number;
  tip: number;
  reminderChannel?: 'sms' | 'email' | 'both';
}

export interface RetailSale {
  id: string;
  productName: string;
  category: 'styling' | 'shave' | 'beard' | 'merchandise';
  qty: number;
  price: number;
  barberId?: string; // sold by which barber
  date: string; // YYYY-MM-DD
}

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  preferredBarberId?: string;
  preferredStyle?: string;
  notes?: string;
  reminderChannel?: 'sms' | 'email' | 'both';
}

export interface SmsLog {
  id: string;
  recipient: string;
  recipientName: string;
  role: 'customer' | 'barber';
  message: string;
  type: 'reminder' | 'booking' | 'cancellation';
  status: 'delivered' | 'failed' | 'scheduled';
  sentAt: string;
  appointmentId: string;
  channel?: 'sms' | 'email' | 'both';
}

export interface NotificationSettings {
  enableReminders: boolean;
  reminderTemplate: string;
  enableBookingAlerts: boolean;
  bookingAlertTemplate: string;
  enableCancellationAlerts: boolean;
  cancellationAlertTemplate: string;
  notifySpecificStaffPhone: string;
  notifySpecificStaffEmail: string;
}
