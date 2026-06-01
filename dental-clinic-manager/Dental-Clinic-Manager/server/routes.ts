import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Seed doctors if empty
  const existingDoctors = await storage.getDoctors();
  if (existingDoctors.length === 0) {
    const initialDoctors = ["د. أحمد", "د. علي", "د. سارة", "د. زينب", "د. عمر", "د. محمد"];
    for (const name of initialDoctors) {
      await storage.createDoctor({ name });
    }
    console.log("Seeded initial doctors");
  }

  // Doctors Routes
  app.get(api.doctors.list.path, async (req, res) => {
    const doctors = await storage.getDoctors();
    res.json(doctors);
  });

  app.post(api.doctors.create.path, async (req, res) => {
    try {
      const input = api.doctors.create.input.parse(req.body);
      const doctor = await storage.createDoctor(input);
      res.status(201).json(doctor);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.patch(api.doctors.update.path, async (req, res) => {
    try {
      const input = api.doctors.update.input.parse(req.body);
      const doctor = await storage.updateDoctor(Number(req.params.id), input);
      res.json(doctor);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.doctors.delete.path, async (req, res) => {
    await storage.deleteDoctor(Number(req.params.id));
    res.sendStatus(204);
  });

  // Patients Routes
  app.get(api.patients.list.path, async (req, res) => {
    const doctorId = req.query.doctorId ? Number(req.query.doctorId) : undefined;
    const patients = await storage.getPatients(doctorId);
    res.json(patients);
  });

  app.post(api.patients.create.path, async (req, res) => {
    try {
      const input = api.patients.create.input.parse(req.body);
      const patient = await storage.createPatient(input);
      res.status(201).json(patient);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.patients.delete.path, async (req, res) => {
    await storage.deletePatient(Number(req.params.id));
    res.sendStatus(204);
  });

  // Appointments Routes
  app.get(api.appointments.list.path, async (req, res) => {
    const date = req.query.date ? new Date(req.query.date as string) : undefined;
    const doctorId = req.query.doctorId ? Number(req.query.doctorId) : undefined;
    const appointments = await storage.getAppointments({ date, doctorId });
    res.json(appointments);
  });

  app.post(api.appointments.create.path, async (req, res) => {
    try {
      const input = api.appointments.create.input.parse(req.body);
      // Ensure date is a valid Date object if passed as string
      if (typeof input.date === 'string') {
        input.date = new Date(input.date);
      }
      const appointment = await storage.createAppointment(input);
      res.status(201).json(appointment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.patch(api.appointments.update.path, async (req, res) => {
    try {
      const input = api.appointments.update.input.parse(req.body);
      const appointment = await storage.updateAppointment(Number(req.params.id), input);
      res.json(appointment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.appointments.delete.path, async (req, res) => {
    await storage.deleteAppointment(Number(req.params.id));
    res.sendStatus(204);
  });

  // Daily Records Routes
  app.get("/api/daily-records/dates", async (req, res) => {
    const dates = await storage.getAvailableDates();
    res.json(dates);
  });

  app.get("/api/daily-records/:date", async (req, res) => {
    const records = await storage.getDailyRecords(req.params.date);
    res.json(records);
  });

  app.post("/api/daily-records", async (req, res) => {
    try {
      const input = api.dailyRecords.create.input.parse(req.body);
      const record = await storage.createDailyRecord(input);
      res.status(201).json(record);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  return httpServer;
}
