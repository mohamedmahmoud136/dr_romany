import { Badge } from "@/components/ui/badge";

interface TimelineEvent {
  date: string;
  event: string;
  actor?: string;
  status?: string;
}

export function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <div className="space-y-0">
      {events.map((ev, i) => (
        <div key={i} className="flex gap-3">
          <div className="flex flex-col items-center">
            <div className="w-2.5 h-2.5 bg-primary rounded-full mt-1.5 flex-shrink-0" />
            {i !== events.length - 1 && <div className="w-px flex-1 bg-border my-1" />}
          </div>
          <div className={`flex-1 pb-4 ${i === events.length - 1 ? "pb-0" : ""}`}>
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium leading-tight">{ev.event}</p>
              {ev.status && <Badge variant="outline" className="text-xs flex-shrink-0">{ev.status}</Badge>}
            </div>
            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
              {ev.actor && <span className="font-medium">{ev.actor}</span>}
              {ev.actor && <span>·</span>}
              <span>{ev.date}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
