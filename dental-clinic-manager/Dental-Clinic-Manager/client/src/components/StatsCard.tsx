import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  className?: string;
  trend?: string;
}

export function StatsCard({ title, value, icon: Icon, className, trend }: StatsCardProps) {
  return (
    <div className={cn(
      "bg-card rounded-2xl p-6 border shadow-sm transition-all hover:shadow-md",
      className
    )}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-foreground">{value}</h3>
          {trend && <p className="text-xs text-green-600 mt-1 font-medium">{trend}</p>}
        </div>
        <div className="p-3 bg-background/50 rounded-xl">
          <Icon className="w-6 h-6 text-foreground/70" />
        </div>
      </div>
    </div>
  );
}
