export interface Organization {
  id: string;
  name: string;
  category: string;
  address: string;
  phone: string;
  email: string;
  status: "ACTIVE" | "INACTIVE";
  professionalsCount: number;
  appointmentsToday: number;
  specialties: string[];
}

export interface Professional {
  id: string;
  organizationId: string;
  fullName: string;
  specialty: string;
  email: string;
  phone: string;
  licenseNumber: string;
  active: boolean;
}

export type DayOfWeek =
  | "Lunes"
  | "Martes"
  | "Miércoles"
  | "Jueves"
  | "Viernes"
  | "Sábado";

export interface ScheduleSlot {
  id: string;
  professionalId: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  active: boolean;
}

export type AppointmentStatus =
  | "PENDIENTE"
  | "CONFIRMADO"
  | "COMPLETADO"
  | "CANCELADO";

export interface Appointment {
  id: string;
  organizationId: string;
  organizationName: string;
  professionalId: string;
  professionalName: string;
  specialty: string;
  patientName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  reason: string;
  status: AppointmentStatus;
  notes?: string;
}

export const DAYS_OF_WEEK: DayOfWeek[] = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDIENTE: "Pendiente",
  CONFIRMADO: "Confirmado",
  COMPLETADO: "Completado",
  CANCELADO: "Cancelado",
};

export const APPOINTMENT_STATUS_COLORS: Record<
  AppointmentStatus,
  "warning" | "info" | "success" | "error"
> = {
  PENDIENTE: "warning",
  CONFIRMADO: "info",
  COMPLETADO: "success",
  CANCELADO: "error",
};
