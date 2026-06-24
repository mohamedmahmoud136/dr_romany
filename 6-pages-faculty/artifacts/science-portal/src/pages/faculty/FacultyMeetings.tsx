import { useState } from "react";
import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, MapPin, Users, FileText, CheckCircle2, Upload, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { mockData } from "@/data/mockData";

export default function FacultyMeetings() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<typeof mockData.meetings[0] | null>(null);

  const upcoming = mockData.meetings.filter(m => m.status === "Upcoming").length;
  const completed = mockData.meetings.filter(m => m.status === "Completed").length;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Meetings</h2>
            <p className="text-muted-foreground text-sm">Departmental and faculty meetings management.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-schedule"><Plus className="w-4 h-4 mr-2" /> Schedule Meeting</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Schedule New Meeting</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <Label>Meeting Title</Label>
                  <Input data-testid="input-title" placeholder="Enter meeting title" className="h-9" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Date</Label>
                    <Input data-testid="input-date" type="date" className="h-9" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Time</Label>
                    <Input data-testid="input-time" type="time" className="h-9" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Location</Label>
                  <Select>
                    <SelectTrigger data-testid="select-location" className="h-9"><SelectValue placeholder="Select venue" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="conf-a">Conference Room A</SelectItem>
                      <SelectItem value="conf-b">Conference Room B</SelectItem>
                      <SelectItem value="dean">Dean's Office</SelectItem>
                      <SelectItem value="lecture">Lecture Hall 1</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Agenda</Label>
                  <Textarea data-testid="textarea-agenda" placeholder="Meeting agenda and objectives..." rows={3} />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button data-testid="button-submit" onClick={() => setOpen(false)}>Schedule</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard title="Upcoming" value={String(upcoming)} icon={<Calendar className="w-5 h-5" />} color="indigo" />
          <StatCard title="Completed" value={String(completed)} icon={<CheckCircle2 className="w-5 h-5" />} color="green" />
          <StatCard title="Total Meetings" value={String(mockData.meetings.length)} icon={<Users className="w-5 h-5" />} color="blue" />
        </div>

        <div className="space-y-3">
          {mockData.meetings.map((m, i) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
              <Card
                className="cursor-pointer hover:shadow-md transition-all hover:border-primary/30 group"
                data-testid={`card-meeting-${m.id}`}
                onClick={() => setSelected(m)}
              >
                <CardContent className="flex items-center gap-4 py-4 px-5">
                  <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0 border ${m.status === "Upcoming" ? "bg-primary/10 border-primary/20 text-primary" : "bg-muted border-border text-muted-foreground"}`}>
                    <span className="text-base font-bold leading-none">{m.date.split("-")[2]}</span>
                    <span className="text-[10px] mt-0.5 opacity-70">Mar</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-semibold text-sm">{m.title}</h3>
                      <Badge variant={m.status === "Upcoming" ? "default" : "secondary"} className="text-xs">{m.status}</Badge>
                      {m.hasMinutes && (
                        <Badge variant="outline" className="text-xs flex items-center gap-1">
                          <FileText className="w-2.5 h-2.5" /> Minutes
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{m.agenda}</p>
                    <div className="flex items-center gap-4 mt-1.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{m.time}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{m.location}</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{m.attendees.length}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <Dialog open={!!selected} onOpenChange={v => !v && setSelected(null)}>
          <DialogContent className="max-w-lg">
            {selected && (
              <>
                <DialogHeader>
                  <DialogTitle>{selected.title}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant={selected.status === "Upcoming" ? "default" : "secondary"}>{selected.status}</Badge>
                    <Badge variant="outline" className="font-mono text-xs">{selected.id}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="p-3 rounded-lg bg-muted/40">
                      <p className="text-xs text-muted-foreground mb-1">Date & Time</p>
                      <p className="font-semibold">{selected.date} · {selected.time}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/40">
                      <p className="text-xs text-muted-foreground mb-1">Location</p>
                      <p className="font-semibold">{selected.location}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Agenda</p>
                    <p className="text-sm leading-relaxed">{selected.agenda}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Attendees ({selected.attendees.length})</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selected.attendees.map((att, i) => (
                        <Badge key={i} variant="outline" className="text-xs">{att}</Badge>
                      ))}
                    </div>
                  </div>
                  {selected.hasMinutes ? (
                    <div className="flex items-center justify-between p-3 rounded-xl border bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <div>
                          <p className="text-sm font-medium">Meeting Minutes Available</p>
                          <p className="text-xs text-muted-foreground">minutes_{selected.id}.pdf</p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" data-testid="button-view-minutes">View</Button>
                    </div>
                  ) : selected.status === "Completed" ? (
                    <div className="rounded-xl border-2 border-dashed p-4 flex flex-col items-center gap-2 text-center">
                      <Upload className="w-5 h-5 text-muted-foreground" />
                      <p className="text-sm font-medium">Upload meeting minutes</p>
                      <Button size="sm" variant="outline" data-testid="button-upload-minutes">Upload PDF / Word</Button>
                    </div>
                  ) : null}
                  <div className="flex justify-end">
                    <Button onClick={() => setSelected(null)}>Close</Button>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
