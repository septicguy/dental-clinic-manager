import { useMemo } from "react";
import { useParams, Link } from "wouter";
import { useDailyRecords } from "@/hooks/use-clinic";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, User } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DailyPage() {
  const { date } = useParams<{ date: string }>();
  const { data: records, isLoading } = useDailyRecords(date || "");

  const groupedByDoctor = useMemo(() => {
    if (!records) return {};
    const grouped: Record<number, { doctorName: string, patients: string[] }> = {};
    records.forEach(r => {
      if (!grouped[r.doctorId]) {
        grouped[r.doctorId] = { doctorName: r.doctor.name, patients: [] };
      }
      grouped[r.doctorId].patients.push(r.patientName);
    });
    return grouped;
  }, [records]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild className="rounded-full">
          <Link href="/">
            <ChevronRight className="w-6 h-6" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">سجل يوم: {date}</h1>
          <p className="text-muted-foreground">ملخص مراجعات المرضى لهذا اليوم</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.values(groupedByDoctor).map((group, idx) => (
          <Card key={idx} className="border-primary/10 shadow-sm overflow-hidden">
            <CardHeader className="bg-primary/5 border-b py-3 px-4 flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-bold">{group.doctorName}</CardTitle>
              <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                {group.patients.length} مريض
              </span>
            </CardHeader>
            <CardContent className="p-4">
              <ul className="space-y-2">
                {group.patients.map((name, pIdx) => (
                  <li key={pIdx} className="flex items-center gap-2 p-2 rounded-lg bg-muted/30 border border-transparent">
                    <User className="w-4 h-4 text-primary opacity-40" />
                    <span className="font-medium">{name}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
        {Object.keys(groupedByDoctor).length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-muted-foreground">
            <p className="text-xl">لا توجد سجلات لهذا اليوم</p>
          </div>
        )}
      </div>
    </div>
  );
}
