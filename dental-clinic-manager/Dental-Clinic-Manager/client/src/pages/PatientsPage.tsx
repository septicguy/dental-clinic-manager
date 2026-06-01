import { usePatients, useDeletePatient } from "@/hooks/use-clinic";
import { AddPatientDialog } from "@/components/AddPatientDialog";
import { Button } from "@/components/ui/button";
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
import { Trash2, Search, User, FileDigit } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function PatientsPage() {
  const { data: patients, isLoading } = usePatients();
  const deletePatient = useDeletePatient();
  const [search, setSearch] = useState("");

  const filteredPatients = patients?.filter(p => 
    p.name.includes(search) || p.id.toString().includes(search)
  );

  if (isLoading) return <PatientsSkeleton />;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">سجل المرضى</h1>
          <p className="text-muted-foreground mt-1">قائمة جميع المرضى المسجلين في النظام</p>
        </div>
        <AddPatientDialog />
      </header>

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-muted/20 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:w-72">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="بحث بالاسم أو الرقم..." 
              className="pr-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="text-sm text-muted-foreground font-medium bg-secondary px-3 py-1 rounded-full">
            العدد الكلي: {filteredPatients?.length || 0}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-secondary/50 text-muted-foreground font-medium border-b">
              <tr>
                <th className="px-6 py-4">رقم الملف</th>
                <th className="px-6 py-4">اسم المريض</th>
                <th className="px-6 py-4">تاريخ التسجيل</th>
                <th className="px-6 py-4">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredPatients?.map((patient) => (
                <tr key={patient.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                        <FileDigit className="w-4 h-4 text-primary/50" />
                        <span className="font-mono font-bold text-primary">#{patient.id}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-muted-foreground border">
                        <User className="w-4 h-4" />
                      </div>
                      {patient.name}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">
                    {new Date(patient.createdAt!).toLocaleDateString('ar-EG')}
                  </td>
                  <td className="px-6 py-4">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-4 h-4 ml-2" />
                          حذف
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>حذف سجل المريض</AlertDialogTitle>
                          <AlertDialogDescription>
                            هل أنت متأكد من حذف المريض {patient.name}؟ سيتم حذف جميع المواعيد المرتبطة به.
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
                  </td>
                </tr>
              ))}
              {filteredPatients?.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                    لا توجد نتائج مطابقة للبحث
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function PatientsSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      <Skeleton className="h-96 w-full rounded-2xl" />
    </div>
  );
}
