import { useState } from "react";
import { useCreatePatient, useDoctors } from "@/hooks/use-clinic";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { UserPlus, Loader2 } from "lucide-react";

export function AddPatientDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [doctorId, setDoctorId] = useState<string>("");
  
  const createPatient = useCreatePatient();
  const { data: doctors } = useDoctors();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !doctorId) return;

    createPatient.mutate({
      name,
      doctorId: parseInt(doctorId),
    }, {
      onSuccess: () => {
        setOpen(false);
        setName("");
        setDoctorId("");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all">
          <UserPlus className="w-4 h-4" />
          إضافة مريض
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-center">تسجيل مريض جديد</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">اسم المريض</label>
            <Input 
              placeholder="الاسم الثلاثي..." 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-right"
              required
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">الطبيب المعالج</label>
            <Select value={doctorId} onValueChange={setDoctorId} required>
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

          <Button 
            type="submit" 
            className="w-full mt-2" 
            disabled={createPatient.isPending}
          >
            {createPatient.isPending ? (
              <>
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                جاري الحفظ...
              </>
            ) : (
              "حفظ البيانات"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
