import { useState } from "react";
import { useAppointments, useDoctors, usePatients, useCreateAppointment, useDeleteAppointment } from "@/hooks/use-clinic";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";
import { format, isSameDay } from "date-fns";
import { ar } from "date-fns/locale";
import { Plus, Trash2, Clock, Calendar as CalendarIcon, User, Stethoscope } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export default function CalendarPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const { data: appointments, isLoading } = useAppointments();
  
  if (isLoading) return <CalendarSkeleton />;

  // Filter appointments for selected day
  const dayAppointments = appointments?.filter(a => 
    date && isSameDay(new Date(a.date), date)
  ) || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">جدول المواعيد</h1>
          <p className="text-muted-foreground mt-1">إدارة مواعيد المرضى والتقويم الشهري</p>
        </div>
        <AddAppointmentDialog defaultDate={date} />
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Calendar Column */}
        <div className="lg:col-span-8 xl:col-span-7">
          <div className="bg-card rounded-2xl border shadow-sm p-6">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="w-full"
              classNames={{
                month: "w-full space-y-4",
                table: "w-full border-collapse",
                head_row: "flex w-full justify-between",
                row: "flex w-full mt-2 justify-between",
                cell: "h-14 w-full text-center p-0 relative focus-within:relative focus-within:z-20",
                day: cn(
                  "h-14 w-14 p-0 font-normal aria-selected:opacity-100 rounded-xl hover:bg-secondary transition-colors",
                  "text-lg font-medium"
                ),
                day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground shadow-lg shadow-primary/25",
                day_today: "bg-secondary text-foreground font-bold border-2 border-primary/20",
              }}
              modifiers={{
                hasAppointment: (day) => appointments?.some(a => isSameDay(new Date(a.date), day)) ?? false
              }}
              modifiersClassNames={{
                hasAppointment: "after:content-[''] after:absolute after:bottom-2 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:bg-primary after:rounded-full"
              }}
              locale={ar}
            />
          </div>
        </div>

        {/* Day Details Column */}
        <div className="lg:col-span-4 xl:col-span-5">
          <div className="bg-card rounded-2xl border shadow-sm h-full flex flex-col">
            <div className="p-6 border-b bg-muted/20">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-primary" />
                مواعيد {date ? format(date, "d MMMM yyyy", { locale: ar }) : "حدد يوماً"}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {dayAppointments.length} موعد مسجل
              </p>
            </div>

            <div className="p-6 flex-1 overflow-y-auto max-h-[600px] space-y-4">
              {dayAppointments.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 min-h-[200px]">
                  <Clock className="w-12 h-12 mb-2" />
                  <p>لا توجد مواعيد لهذا اليوم</p>
                </div>
              ) : (
                dayAppointments.map(app => (
                  <AppointmentCard key={app.id} appointment={app} />
                ))
              )}
            </div>
            
            <div className="p-4 border-t bg-muted/10">
              <AddAppointmentDialog defaultDate={date} fullWidth />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AppointmentCard({ appointment }: { appointment: any }) {
  const deleteAppointment = useDeleteAppointment();
  
  return (
    <div className="p-4 rounded-xl border bg-background hover:shadow-md transition-shadow group relative">
      <div className="flex justify-between items-start">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
               <User className="w-4 h-4" />
             </div>
             <div>
               <p className="text-sm font-bold text-foreground">{appointment.patient.name}</p>
               <p className="text-xs text-muted-foreground font-mono">#{appointment.patient.id}</p>
             </div>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Stethoscope className="w-4 h-4" />
            <span>{appointment.doctor.name}</span>
          </div>
          
          {appointment.notes && (
             <div className="bg-secondary/50 p-2 rounded-lg text-xs text-muted-foreground mt-2">
               {appointment.notes}
             </div>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 left-2"
          onClick={() => deleteAppointment.mutate(appointment.id)}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

function AddAppointmentDialog({ defaultDate, fullWidth }: { defaultDate?: Date, fullWidth?: boolean }) {
  const [open, setOpen] = useState(false);
  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [notes, setNotes] = useState("");
  
  const { data: patients } = usePatients();
  const { data: doctors } = useDoctors();
  const createAppointment = useCreateAppointment();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !doctorId || !defaultDate) return;

    createAppointment.mutate({
      patientId: parseInt(patientId),
      doctorId: parseInt(doctorId),
      date: defaultDate, // Should handle time picking ideally
      notes
    }, {
      onSuccess: () => {
        setOpen(false);
        setPatientId("");
        setDoctorId("");
        setNotes("");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className={cn("gap-2", fullWidth && "w-full")}>
          <Plus className="w-4 h-4" />
          حجز موعد جديد
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>حجز موعد ليوم {defaultDate ? format(defaultDate, "d MMMM") : ""}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">المريض</label>
            <Select value={patientId} onValueChange={setPatientId}>
              <SelectTrigger className="text-right" dir="rtl">
                <SelectValue placeholder="اختر المريض..." />
              </SelectTrigger>
              <SelectContent dir="rtl" className="max-h-60">
                {patients?.map((p) => (
                  <SelectItem key={p.id} value={p.id.toString()}>
                    {p.name} (#{p.id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">الطبيب</label>
            <Select value={doctorId} onValueChange={setDoctorId}>
              <SelectTrigger className="text-right" dir="rtl">
                <SelectValue placeholder="اختر الطبيب..." />
              </SelectTrigger>
              <SelectContent dir="rtl">
                {doctors?.map((d) => (
                  <SelectItem key={d.id} value={d.id.toString()}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">ملاحظات</label>
            <Input 
              value={notes} 
              onChange={(e) => setNotes(e.target.value)} 
              placeholder="سبب الزيارة..."
              className="text-right"
            />
          </div>

          <Button type="submit" className="w-full mt-2" disabled={createAppointment.isPending}>
            {createAppointment.isPending ? "جاري الحجز..." : "تأكيد الحجز"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CalendarSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <Skeleton className="lg:col-span-8 h-[500px] rounded-2xl" />
        <Skeleton className="lg:col-span-4 h-[500px] rounded-2xl" />
      </div>
    </div>
  );
}
