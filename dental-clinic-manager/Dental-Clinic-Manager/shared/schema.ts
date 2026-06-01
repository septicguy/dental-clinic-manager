import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const doctors = pgTable("doctors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const patients = pgTable("patients", {
  id: serial("id").primaryKey(), // Serves as the unique patient number
  name: text("name").notNull(),
  doctorId: integer("doctor_id").references(() => doctors.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").references(() => patients.id).notNull(),
  doctorId: integer("doctor_id").references(() => doctors.id).notNull(),
  date: timestamp("appointment_date").notNull(),
  notes: text("notes"),
  status: text("status").notNull().default("scheduled"), // scheduled, completed
});

// Relations
export const doctorsRelations = relations(doctors, ({ many }) => ({
  patients: many(patients),
  appointments: many(appointments),
}));

export const patientsRelations = relations(patients, ({ one, many }) => ({
  doctor: one(doctors, {
    fields: [patients.doctorId],
    references: [doctors.id],
  }),
  appointments: many(appointments),
}));

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  patient: one(patients, {
    fields: [appointments.patientId],
    references: [patients.id],
  }),
  doctor: one(doctors, {
    fields: [appointments.doctorId],
    references: [doctors.id],
  }),
}));

export const dailyRecords = pgTable("daily_records", {
  id: serial("id").primaryKey(),
  doctorId: integer("doctor_id").references(() => doctors.id).notNull(),
  patientName: text("patient_name").notNull(),
  visitDate: text("visit_date").notNull(), // YYYY-MM-DD
});

export const dailyRecordsRelations = relations(dailyRecords, ({ one }) => ({
  doctor: one(doctors, {
    fields: [dailyRecords.doctorId],
    references: [doctors.id],
  }),
}));

// Schemas
export const insertDoctorSchema = createInsertSchema(doctors).omit({ id: true, createdAt: true });
export const insertPatientSchema = createInsertSchema(patients).omit({ id: true, createdAt: true });
export const insertAppointmentSchema = createInsertSchema(appointments, {
  date: z.coerce.date(),
}).omit({ id: true });
export const insertDailyRecordSchema = createInsertSchema(dailyRecords).omit({ id: true });

export type Doctor = typeof doctors.$inferSelect;
export type InsertDoctor = z.infer<typeof insertDoctorSchema>;
export type Patient = typeof patients.$inferSelect;
export type InsertPatient = z.infer<typeof insertPatientSchema>;
export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type DailyRecord = typeof dailyRecords.$inferSelect;
export type InsertDailyRecord = z.infer<typeof insertDailyRecordSchema>;
