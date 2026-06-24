import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { ReactNode } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: string;
  trendDir?: "up" | "down" | "neutral";
  color?: "blue" | "green" | "red" | "amber" | "purple" | "indigo";
  className?: string;
}

const colorMap = {
  blue:   { bg: "bg-blue-50 dark:bg-blue-950/40",   icon: "bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400",   value: "text-blue-700 dark:text-blue-300",   bar: "bg-blue-500" },
  green:  { bg: "bg-emerald-50 dark:bg-emerald-950/40", icon: "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400", value: "text-emerald-700 dark:text-emerald-300", bar: "bg-emerald-500" },
  red:    { bg: "bg-red-50 dark:bg-red-950/40",     icon: "bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400",       value: "text-red-700 dark:text-red-300",     bar: "bg-red-500" },
  amber:  { bg: "bg-amber-50 dark:bg-amber-950/40", icon: "bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400", value: "text-amber-700 dark:text-amber-300", bar: "bg-amber-500" },
  purple: { bg: "bg-purple-50 dark:bg-purple-950/40", icon: "bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400", value: "text-purple-700 dark:text-purple-300", bar: "bg-purple-500" },
  indigo: { bg: "bg-indigo-50 dark:bg-indigo-950/40", icon: "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400", value: "text-indigo-700 dark:text-indigo-300", bar: "bg-indigo-500" },
};

export function StatCard({ title, value, icon, trend, trendDir = "neutral", color, className = "" }: StatCardProps) {
  const c = color ? colorMap[color] : null;
  const TrendIcon = trendDir === "up" ? TrendingUp : trendDir === "down" ? TrendingDown : Minus;
  const trendColor = trendDir === "up" ? "text-emerald-600 dark:text-emerald-400" : trendDir === "down" ? "text-red-500" : "text-muted-foreground";

  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 350, damping: 22 }}
      className={className}
    >
      <Card className={`relative overflow-hidden border transition-shadow hover:shadow-md ${c ? c.bg + " border-transparent" : ""}`}>
        {c && (
          <div className={`absolute top-0 left-0 right-0 h-0.5 ${c.bar} opacity-80`} />
        )}
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <p className={`text-xs font-semibold uppercase tracking-wider mb-2 ${c ? "text-muted-foreground" : "text-muted-foreground"}`}>
                {title}
              </p>
              <p className={`text-3xl font-bold tracking-tight leading-none ${c ? c.value : "text-foreground"}`}>
                {value}
              </p>
              {trend && (
                <div className={`flex items-center gap-1 mt-2.5 text-xs font-medium ${trendColor}`}>
                  <TrendIcon className="w-3 h-3 flex-shrink-0" />
                  <span>{trend}</span>
                </div>
              )}
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ml-3 ${c ? c.icon : "bg-muted text-muted-foreground"}`}>
              {icon}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
