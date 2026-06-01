import { useState } from "react";
import { useUpdateDoctor } from "@/hooks/use-clinic";
import { type Doctor } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Edit2, Loader2 } from "lucide-react";

interface EditDoctorDialogProps {
  doctor: Doctor;
}

export function EditDoctorDialog({ doctor }: EditDoctorDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(doctor.name);
  
  const updateDoctor = useUpdateDoctor();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || name === doctor.name) return;

    updateDoctor.mutate({
      id: doctor.id,
      name,
    }, {
      onSuccess: () => {
        setOpen(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
          <Edit2 className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>تعديل بيانات الطبيب</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">اسم الطبيب</label>
            <Input 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-right"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            disabled={updateDoctor.isPending || name === doctor.name}
          >
            {updateDoctor.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "حفظ التغييرات"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
