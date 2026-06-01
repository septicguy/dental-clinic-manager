import { useMemo, useState } from "react";
import { useAppointments, useDoctors, usePatients, useDeletePatient, useCreatePatient, useCreateAppointment, useCreateDailyRecord, useDailyDates } from "@/hooks/use-clinic";
import { AddPatientDialog } from "@/components/AddPatientDialog";
import { StatsCard } from "@/components/StatsCard";
import { Users, CalendarCheck, Activity, UserPlus, Trash2, Calendar as CalendarIcon, Plus, History } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { isToday, format, startOfDay } from "date-fns";
import { ar } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function Dashboard() {
  const { data: doctors, isLoading: loadingDoctors } = useDoctors();
  const { data: patients, isLoading: loadingPatients } = usePatients();
  const { data: appointments, isLoading: loadingAppointments } = useAppointments();
  const { data: availableDates } = useDailyDates();
  const deletePatient = useDeletePatient();
  const createPatient = useCreatePatient();
  const createAppointment = useCreateAppointment();
  const createDailyRecord = useCreateDailyRecord();

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isAddAppointmentOpen, setIsAddAppointmentOpen] = useState(false);
  const [newPatientName, setNewPatientName] = useState("");
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("");
  const [appointmentNotes, setAppointmentNotes] = useState("");

  const [isDailyRecordOpen, setIsDailyRecordOpen] = useState(false);
  const [dailyPatientName, setDailyPatientName] = useState("");
  const [dailyDoctorId, setDailyDoctorId] = useState("");

  const todayStr = format(new Date(), "yyyy-MM-dd");

  const currentDate = useMemo(() => {
    return format(new Date(), "eeee, d MMMM yyyy", { locale: ar });
  }, []);

  const filteredAppointments = useMemo(() => {
    if (!appointments || !selectedDate) return [];
    return appointments.filter(a => {
      const appDate = new Date(a.date);
      return startOfDay(appDate).getTime() === startOfDay(selectedDate).getTime();
    });
  }, [appointments, selectedDate]);

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatientName || !selectedDoctorId || !selectedDate) return;

    try {
      // First create the patient
      const patient = await createPatient.mutateAsync({
        name: newPatientName,
        doctorId: parseInt(selectedDoctorId),
      });

      // Then create the appointment for that patient
      await createAppointment.mutateAsync({
        patientId: patient.id,
        doctorId: parseInt(selectedDoctorId),
        date: selectedDate,
        notes: appointmentNotes,
        status: "scheduled"
      });

      setIsAddAppointmentOpen(false);
      setNewPatientName("");
      setSelectedDoctorId("");
      setAppointmentNotes("");
    } catch (error) {
      console.error("Failed to add appointment:", error);
    }
  };

  const handleDailyAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dailyPatientName || !dailyDoctorId) return;

    try {
      await createDailyRecord.mutateAsync({
        doctorId: parseInt(dailyDoctorId),
        patientName: dailyPatientName,
        visitDate: todayStr,
      });
      setIsDailyRecordOpen(false);
      setDailyPatientName("");
      setDailyDoctorId("");
    } catch (error) {
      console.error("Failed to add daily record:", error);
    }
  };

  // Calculate Stats
  const stats = useMemo(() => {
    if (!patients || !appointments) return null;
    
    const patientsToday = patients.filter(p => p.createdAt && isToday(new Date(p.createdAt))).length;
    const appointmentsToday = appointments.filter(a => isToday(new Date(a.date))).length;

    return {
      totalPatients: patients.length,
      patientsToday,
      appointmentsToday
    };
  }, [patients, appointments]);

  // Group patients by doctor and sort by ID
  const patientsByDoctor = useMemo(() => {
    if (!doctors || !patients) return {};
    
    const grouped: Record<number, typeof patients> = {};
    doctors.forEach(doc => {
      grouped[doc.id] = patients
        .filter(p => p.doctorId === doc.id)
        .sort((a, b) => a.id - b.id); // Sort by patient number ASC
    });
    return grouped;
  }, [doctors, patients]);

  if (loadingDoctors || loadingPatients || loadingAppointments) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-primary mb-1">
            <CalendarIcon className="w-5 h-5" />
            <span className="font-medium">{currentDate}</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">لوحة التحكم</h1>
          <p className="text-muted-foreground">نظرة عامة على إحصائيات العيادة والسجلات اليومية</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" className="gap-2">
            <Link href={`/daily/${todayStr}`}>
              سجل اليوم
            </Link>
          </Button>
          <AddPatientDialog />
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard
          title="إجمالي المرضى"
          value={stats?.totalPatients || 0}
          icon={Users}
          className="border-blue-100 bg-gradient-to-br from-blue-50 to-white"
        />
        <StatsCard
          title="مرضى اليوم"
          value={stats?.patientsToday || 0}
          icon={UserPlus}
          className="border-green-100 bg-gradient-to-br from-green-50 to-white"
        />
        <StatsCard
          title="مواعيد اليوم"
          value={stats?.appointmentsToday || 0}
          icon={CalendarCheck}
          className="border-purple-100 bg-gradient-to-br from-purple-50 to-white"
        />
      </div>

      {/* View Previous Days */}
      {availableDates && availableDates.length > 0 && (
        <Card className="border-primary/10 shadow-sm">
          <CardHeader className="py-3 px-4 flex flex-row items-center gap-2">
            <History className="w-4 h-4 text-primary" />
            <CardTitle className="text-sm font-bold tracking-tight">السجلات السابقة</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="flex flex-wrap gap-2">
              {availableDates.map(date => (
                <Button key={date} variant="secondary" size="sm" asChild className="text-xs h-8 px-3 rounded-full">
                  <Link href={`/daily/${date}`}>{date}</Link>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Calendar and Selected Day Appointments */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="overflow-hidden border-primary/10 shadow-sm">
            <CardHeader className="bg-primary/5 border-b py-3 px-4">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-primary" />
                تقويم المواعيد
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="w-full"
                locale={ar}
              />
            </CardContent>
          </Card>

          <Card className="border-primary/10 shadow-sm">
            <CardHeader className="py-3 px-4 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-bold">
                مواعيد {selectedDate ? format(selectedDate, "d MMMM", { locale: ar }) : ""}
              </CardTitle>
              <Dialog open={isAddAppointmentOpen} onOpenChange={setIsAddAppointmentOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" className="h-7 px-2 text-xs gap-1">
                    <Plus className="w-3 h-3" />
                    حجز موعد
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="text-center">حجز موعد سريع</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleQuickAdd} className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">اسم المريض</label>
                      <Input
                        placeholder="اكتب اسم المريض هنا..."
                        value={newPatientName}
                        onChange={(e) => setNewPatientName(e.target.value)}
                        className="text-right"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">الطبيب</label>
                      <Select value={selectedDoctorId} onValueChange={setSelectedDoctorId} required>
                        <SelectTrigger className="text-right" dir="rtl">
                          <SelectValue placeholder="اختر الطبيب..." />
                        </SelectTrigger>
                        <SelectContent dir="rtl">
                          {doctors?.map((doc) => (
                            <SelectItem key={doc.id} value={doc.id.toString()}>
                              {doc.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">ملاحظات</label>
                      <Input
                        placeholder="أي ملاحظات إضافية..."
                        value={appointmentNotes}
                        onChange={(e) => setAppointmentNotes(e.target.value)}
                        className="text-right"
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={createPatient.isPending || createAppointment.isPending}>
                      حفظ الموعد
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              {filteredAppointments.length === 0 ? (
                <p className="text-center py-8 text-sm text-muted-foreground">لا توجد مواعيد لهذا اليوم</p>
              ) : (
                <ul className="space-y-3">
                  {filteredAppointments.map((app) => (
                    <li key={app.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/30 border border-transparent hover:border-primary/20 transition-all">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold">{app.patient.name}</span>
                        <span className="text-[10px] text-muted-foreground">{app.doctor.name}</span>
                      </div>
                      <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                        {format(new Date(app.date), "HH:mm")}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Doctor Grouped Lists */}
        <div className="lg:col-span-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {doctors?.map((doctor) => (
          <div 
            key={doctor.id} 
            className="bg-card rounded-2xl border shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow duration-300"
          >
            <div className="p-4 bg-secondary/30 border-b flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white border shadow-sm flex items-center justify-center text-primary font-bold">
                  {doctor.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{doctor.name}</h3>
                  <p className="text-xs text-muted-foreground">قائمة المرضى</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Dialog open={isDailyRecordOpen && dailyDoctorId === doctor.id.toString()} onOpenChange={(open) => {
                  setIsDailyRecordOpen(open);
                  if (open) setDailyDoctorId(doctor.id.toString());
                }}>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline" className="h-8 px-2 text-[10px] gap-1 bg-primary/5 border-primary/20 text-primary hover:bg-primary hover:text-white transition-colors">
                      <UserPlus className="w-3 h-3" />
                      إضافة مراجع اليوم
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle className="text-center">إضافة مراجع اليوم للطبيب {doctor.name}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleDailyAdd} className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">اسم المراجع</label>
                        <Input
                          placeholder="اكتب اسم المراجع هنا..."
                          value={dailyPatientName}
                          onChange={(e) => setDailyPatientName(e.target.value)}
                          className="text-right"
                          required
                        />
                      </div>
                      <Button type="submit" className="w-full" disabled={createDailyRecord.isPending}>
                        حفظ في سجل اليوم
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
                <span className="bg-background border px-2 py-1 rounded-md text-xs font-medium text-muted-foreground">
                  {patientsByDoctor[doctor.id]?.length || 0} مريض
                </span>
              </div>
            </div>

            <div className="p-4 flex-1 max-h-[400px] overflow-y-auto custom-scrollbar">
              {!patientsByDoctor[doctor.id]?.length ? (
                <div className="h-32 flex flex-col items-center justify-center text-muted-foreground text-sm border-2 border-dashed border-muted rounded-xl bg-muted/20">
                  <Activity className="w-8 h-8 mb-2 opacity-20" />
                  <p>لا يوجد مرضى مسجلين</p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {patientsByDoctor[doctor.id]?.map((patient) => (
                    <li 
                      key={patient.id}
                      className="group flex items-center justify-between gap-3 p-3 rounded-xl bg-background border hover:border-primary/30 hover:shadow-sm transition-all"
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary font-bold text-sm shrink-0">
                          {patient.id}
                        </span>
                        <span className="font-medium text-foreground truncate">{patient.name}</span>
                      </div>

                      {/* Delete Button with Confirmation */}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>حذف سجل المريض</AlertDialogTitle>
                            <AlertDialogDescription>
                              هل أنت متأكد من حذف المريض {patient.name}؟ سيتم حذف جميع المواعيد المرتبطة به نهائياً.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                            <AlertDialogAction 
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={() => deletePatient.mutate(patient.id)}
                            >
                              حذف نهائي
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-64 rounded-2xl" />)}
      </div>
    </div>
  );
}
