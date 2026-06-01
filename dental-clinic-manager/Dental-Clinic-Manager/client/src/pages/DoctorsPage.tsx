import { useState } from "react";
import { useDoctors, useCreateDoctor, useDeleteDoctor } from "@/hooks/use-clinic";
import { EditDoctorDialog } from "@/components/EditDoctorDialog";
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
import { Trash2, Plus, UserRound, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function DoctorsPage() {
  const { data: doctors, isLoading } = useDoctors();
  const createDoctor = useCreateDoctor();
  const deleteDoctor = useDeleteDoctor();
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newDoctorName, setNewDoctorName] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoctorName) return;
    createDoctor.mutate({ name: newDoctorName }, {
      onSuccess: () => {
        setIsAddOpen(false);
        setNewDoctorName("");
      }
    });
  };

  if (isLoading) return <DoctorsSkeleton />;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">إدارة الأطباء</h1>
          <p className="text-muted-foreground mt-1">إضافة وتعديل قائمة الأطباء في العيادة</p>
        </div>

        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" />
              إضافة طبيب
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إضافة طبيب جديد</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">اسم الطبيب</label>
                <Input 
                  placeholder="د. الاسم" 
                  value={newDoctorName}
                  onChange={(e) => setNewDoctorName(e.target.value)}
                  className="text-right"
                />
              </div>
              <Button type="submit" className="w-full" disabled={createDoctor.isPending}>
                {createDoctor.isPending ? "جاري الإضافة..." : "حفظ"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors?.map((doctor) => (
          <div 
            key={doctor.id} 
            className="group bg-card p-6 rounded-2xl border shadow-sm hover:shadow-md hover:border-primary/50 transition-all duration-300 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-primary/20 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                  <UserRound className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{doctor.name}</h3>
                  <p className="text-xs text-muted-foreground">المعرف: #{doctor.id}</p>
                </div>
              </div>
              
              <div className="flex gap-1">
                <EditDoctorDialog doctor={doctor} />
                
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                      <AlertDialogDescription>
                        سيتم حذف الطبيب {doctor.name} وجميع المرضى والمواعيد المرتبطة به. هذا الإجراء لا يمكن التراجع عنه.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>إلغاء</AlertDialogCancel>
                      <AlertDialogAction 
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        onClick={() => deleteDoctor.mutate(doctor.id)}
                      >
                        {deleteDoctor.isPending ? "جاري الحذف..." : "حذف"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DoctorsSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex justify-between">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
      </div>
    </div>
  );
}
