import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { 
  type Doctor, type InsertDoctor, 
  type Patient, type InsertPatient, 
  type Appointment, type InsertAppointment 
} from "@shared/schema";

// Doctors Hooks
export function useDoctors() {
  return useQuery({
    queryKey: [api.doctors.list.path],
    queryFn: async () => {
      const res = await fetch(api.doctors.list.path);
      if (!res.ok) throw new Error("Failed to fetch doctors");
      return await res.json() as Doctor[];
    },
  });
}

export function useCreateDoctor() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: InsertDoctor) => {
      const res = await fetch(api.doctors.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create doctor");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.doctors.list.path] });
      toast({ title: "تم بنجاح", description: "تمت إضافة الطبيب بنجاح" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "خطأ", description: "فشل إضافة الطبيب" });
    }
  });
}

export function useUpdateDoctor() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<InsertDoctor> & { id: number }) => {
      const url = buildUrl(api.doctors.update.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update doctor");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.doctors.list.path] });
      toast({ title: "تم بنجاح", description: "تم تحديث بيانات الطبيب" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "خطأ", description: "فشل تحديث البيانات" });
    }
  });
}

export function useDeleteDoctor() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.doctors.delete.path, { id });
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete doctor");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.doctors.list.path] });
      // Also invalidate appointments and patients since they might cascade
      queryClient.invalidateQueries({ queryKey: [api.patients.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.appointments.list.path] });
      toast({ title: "تم بنجاح", description: "تم حذف الطبيب وسجلاته المرتبطة" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "خطأ", description: "فشل حذف الطبيب" });
    }
  });
}

// Patients Hooks
export function usePatients(doctorId?: number) {
  return useQuery({
    queryKey: [api.patients.list.path, doctorId],
    queryFn: async () => {
      const url = doctorId 
        ? `${api.patients.list.path}?doctorId=${doctorId}` 
        : api.patients.list.path;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch patients");
      return await res.json() as Patient[];
    },
  });
}

export function useCreatePatient() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertPatient) => {
      const res = await fetch(api.patients.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create patient");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.patients.list.path] });
      toast({ title: "تم بنجاح", description: "تم تسجيل المريض بنجاح" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "خطأ", description: "فشل تسجيل المريض" });
    }
  });
}

export function useDeletePatient() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.patients.delete.path, { id });
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete patient");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.patients.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.appointments.list.path] });
      toast({ title: "تم بنجاح", description: "تم حذف المريض وسجلاته" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "خطأ", description: "فشل حذف المريض" });
    }
  });
}

// Appointments Hooks
export function useAppointments(filters?: { date?: Date, doctorId?: number }) {
  const queryKey = [api.appointments.list.path, filters?.date?.toISOString(), filters?.doctorId];
  return useQuery({
    queryKey,
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.date) params.append("date", filters.date.toISOString());
      if (filters?.doctorId) params.append("doctorId", filters.doctorId.toString());
      
      const res = await fetch(`${api.appointments.list.path}?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch appointments");
      return await res.json() as (Appointment & { patient: Patient, doctor: Doctor })[];
    },
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertAppointment) => {
      const res = await fetch(api.appointments.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create appointment");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.appointments.list.path] });
      toast({ title: "تم بنجاح", description: "تم حجز الموعد بنجاح" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "خطأ", description: "فشل حجز الموعد" });
    }
  });
}

export function useDeleteAppointment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.appointments.delete.path, { id });
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete appointment");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.appointments.list.path] });
      toast({ title: "تم بنجاح", description: "تم إلغاء الموعد" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "خطأ", description: "فشل إلغاء الموعد" });
    }
  });
}

// Daily Records Hooks
export function useDailyRecords(date: string) {
  return useQuery({
    queryKey: ["/api/daily-records", date],
    queryFn: async () => {
      const res = await fetch(`/api/daily-records/${date}`);
      if (!res.ok) throw new Error("Failed to fetch daily records");
      return await res.json() as (DailyRecord & { doctor: Doctor })[];
    },
  });
}

export function useDailyDates() {
  return useQuery({
    queryKey: ["/api/daily-records/dates"],
    queryFn: async () => {
      const res = await fetch("/api/daily-records/dates");
      if (!res.ok) throw new Error("Failed to fetch daily dates");
      return await res.json() as string[];
    },
  });
}

export function useCreateDailyRecord() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertDailyRecord) => {
      const res = await fetch("/api/daily-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create daily record");
      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/daily-records", variables.visitDate] });
      queryClient.invalidateQueries({ queryKey: ["/api/daily-records/dates"] });
      toast({ title: "تم بنجاح", description: "تمت إضافة المريض للسجل اليومي" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "خطأ", description: "فشل إضافة المريض للسجل اليومي" });
    }
  });
}
