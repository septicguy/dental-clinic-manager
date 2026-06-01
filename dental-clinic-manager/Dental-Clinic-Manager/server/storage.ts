import { db } from "./db";
import {
  doctors, patients, appointments, dailyRecords,
  type Doctor, type InsertDoctor,
  type Patient, type InsertPatient,
  type Appointment, type InsertAppointment,
  type DailyRecord, type InsertDailyRecord
} from "@shared/schema";
import { eq, and, gte, lte, desc, asc, sql } from "drizzle-orm";

export interface IStorage {
  // Doctors
  getDoctors(): Promise<Doctor[]>;
  getDoctor(id: number): Promise<Doctor | undefined>;
  createDoctor(doctor: InsertDoctor): Promise<Doctor>;
  updateDoctor(id: number, updates: Partial<InsertDoctor>): Promise<Doctor>;
  deleteDoctor(id: number): Promise<void>;

  // Patients
  getPatients(doctorId?: number): Promise<Patient[]>;
  getPatient(id: number): Promise<Patient | undefined>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  deletePatient(id: number): Promise<void>;

  // Appointments
  getAppointments(filters?: { date?: Date, doctorId?: number }): Promise<(Appointment & { patient: Patient, doctor: Doctor })[]>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: number, updates: Partial<InsertAppointment>): Promise<Appointment>;
  deleteAppointment(id: number): Promise<void>;

  // Daily Records
  getDailyRecords(date: string): Promise<(DailyRecord & { doctor: Doctor })[]>;
  getAvailableDates(): Promise<string[]>;
  createDailyRecord(record: InsertDailyRecord): Promise<DailyRecord>;
}

export class DatabaseStorage implements IStorage {
  // ... existing methods ...
  async getDoctors(): Promise<Doctor[]> {
    return await db.select().from(doctors).orderBy(doctors.id);
  }

  async getDoctor(id: number): Promise<Doctor | undefined> {
    const [doctor] = await db.select().from(doctors).where(eq(doctors.id, id));
    return doctor;
  }

  async createDoctor(insertDoctor: InsertDoctor): Promise<Doctor> {
    const [doctor] = await db.insert(doctors).values(insertDoctor).returning();
    return doctor;
  }

  async updateDoctor(id: number, updates: Partial<InsertDoctor>): Promise<Doctor> {
    const [doctor] = await db.update(doctors).set(updates).where(eq(doctors.id, id)).returning();
    return doctor;
  }

  async deleteDoctor(id: number): Promise<void> {
    await db.delete(appointments).where(eq(appointments.doctorId, id));
    await db.delete(dailyRecords).where(eq(dailyRecords.doctorId, id));
    await db.update(patients).set({ doctorId: null }).where(eq(patients.doctorId, id));
    await db.delete(doctors).where(eq(doctors.id, id));
  }

  async getPatients(doctorId?: number): Promise<Patient[]> {
    let query = db.select().from(patients);
    if (doctorId) {
      query = query.where(eq(patients.doctorId, doctorId));
    }
    return await query.orderBy(asc(patients.id));
  }

  async getPatient(id: number): Promise<Patient | undefined> {
    const [patient] = await db.select().from(patients).where(eq(patients.id, id));
    return patient;
  }

  async createPatient(insertPatient: InsertPatient): Promise<Patient> {
    const [patient] = await db.insert(patients).values(insertPatient).returning();
    return patient;
  }

  async deletePatient(id: number): Promise<void> {
    await db.delete(appointments).where(eq(appointments.patientId, id));
    await db.delete(patients).where(eq(patients.id, id));
  }

  async getAppointments(filters?: { date?: Date, doctorId?: number }): Promise<(Appointment & { patient: Patient, doctor: Doctor })[]> {
    let conditions = [];
    if (filters?.doctorId) {
      conditions.push(eq(appointments.doctorId, filters.doctorId));
    }
    if (filters?.date) {
      const startOfDay = new Date(filters.date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(filters.date);
      endOfDay.setHours(23, 59, 59, 999);
      conditions.push(and(gte(appointments.date, startOfDay), lte(appointments.date, endOfDay)));
    }

    return await db.select({
        id: appointments.id,
        patientId: appointments.patientId,
        doctorId: appointments.doctorId,
        date: appointments.date,
        notes: appointments.notes,
        status: appointments.status,
        patient: patients,
        doctor: doctors,
      })
      .from(appointments)
      .innerJoin(patients, eq(appointments.patientId, patients.id))
      .innerJoin(doctors, eq(appointments.doctorId, doctors.id))
      .where(and(...conditions))
      .orderBy(asc(appointments.date));
  }

  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    const [appointment] = await db.insert(appointments).values(insertAppointment).returning();
    return appointment;
  }

  async updateAppointment(id: number, updates: Partial<InsertAppointment>): Promise<Appointment> {
    const [appointment] = await db.update(appointments).set(updates).where(eq(appointments.id, id)).returning();
    return appointment;
  }

  async deleteAppointment(id: number): Promise<void> {
    await db.delete(appointments).where(eq(appointments.id, id));
  }

  // Daily Records
  async getDailyRecords(date: string): Promise<(DailyRecord & { doctor: Doctor })[]> {
    return await db.select({
      id: dailyRecords.id,
      doctorId: dailyRecords.doctorId,
      patientName: dailyRecords.patientName,
      visitDate: dailyRecords.visitDate,
      doctor: doctors,
    })
    .from(dailyRecords)
    .innerJoin(doctors, eq(dailyRecords.doctorId, doctors.id))
    .where(eq(dailyRecords.visitDate, date))
    .orderBy(asc(dailyRecords.id));
  }

  async getAvailableDates(): Promise<string[]> {
    const results = await db.select({ date: dailyRecords.visitDate })
      .from(dailyRecords)
      .groupBy(dailyRecords.visitDate)
      .orderBy(desc(dailyRecords.visitDate));
    return results.map(r => r.date);
  }

  async createDailyRecord(record: InsertDailyRecord): Promise<DailyRecord> {
    const [newRecord] = await db.insert(dailyRecords).values(record).returning();
    return newRecord;
  }
}

export const storage = new DatabaseStorage();
