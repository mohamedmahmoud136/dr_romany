import { useState } from "react";
import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, MapPin, Users, FileText, CheckCircle2, Plus, Upload } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { useAuth } from "@/contexts/AuthContext";

export default function Meetings() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<any>(null);

  const [newMeeting, setNewMeeting] = useState({
    title: '',
    date: '',
    time: '',
    location: 'conf-a',
    agenda: ''
  });

  const { data: meetings = [], isLoading } = useQuery({
    queryKey: ['meetings'],
    queryFn: () => apiClient.get('/api/meetings')
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiClient.post('/api/meetings', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] });
      setOpen(false);
      setNewMeeting({ title: '', date: '', time: '', location: 'conf-a', agenda: '' });
    }
  });

  const upcoming = meetings.filter((m: any) => m.status === "scheduled" || m.status === "Upcoming").length;
  const completed = meetings.filter((m: any) => m.status === "completed" || m.status === "Completed").length;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Meetings</h2>
            <p className="text-muted-foreground">Schedule and manage faculty meetings.</p>
          </div>
          {user?.role === 'admin' && (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-new-meeting"><Plus className="w-4 h-4 mr-2" /> Schedule Meeting</Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Schedule New Meeting</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="space-y-1">
                    <Label>Meeting Title</Label>
                    <Input data-testid="input-title" placeholder="Enter meeting title" value={newMeeting.title} onChange={e => setNewMeeting({...newMeeting, title: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label>Date</Label>
                      <Input data-testid="input-date" type="date" value={newMeeting.date} onChange={e => setNewMeeting({...newMeeting, date: e.target.value})} />
                    </div>
                    <div className="space-y-1">
                      <Label>Time</Label>
                      <Input data-testid="input-time" type="time" value={newMeeting.time} onChange={e => setNewMeeting({...newMeeting, time: e.target.value})} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label>Location</Label>
                    <Select value={newMeeting.location} onValueChange={(val) => setNewMeeting({...newMeeting, location: val})}>
                      <SelectTrigger data-testid="select-location"><SelectValue placeholder="Select venue" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="conf-a">Conference Room A</SelectItem>
                        <SelectItem value="conf-b">Conference Room B</SelectItem>
                        <SelectItem value="dean">Dean's Office</SelectItem>
                        <SelectItem value="lecture">Lecture Hall 1</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label>Agenda</Label>
                    <Textarea data-testid="textarea-agenda" placeholder="Meeting agenda..." rows={3} value={newMeeting.agenda} onChange={e => setNewMeeting({...newMeeting, agenda: e.target.value})} />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button data-testid="button-submit" onClick={() => createMutation.mutate(newMeeting)} disabled={createMutation.isPending}>Schedule</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <StatCard title="Upcoming" value={String(upcoming)} icon={<Calendar className="w-5 h-5" />} color="indigo" />
          <StatCard title="Completed" value={String(completed)} icon={<CheckCircle2 className="w-5 h-5" />} color="green" />
          <StatCard title="Total Meetings" value={String(meetings.length)} icon={<Users className="w-5 h-5" />} color="blue" />
        </div>

        <div className="space-y-4">
          {meetings.map((meeting: any, i: number) => {
            const isUpcoming = meeting.status === "scheduled" || meeting.status === "Upcoming";
            return (
              <motion.div key={meeting.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <Card
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  data-testid={`card-meeting-${meeting.id}`}
                  onClick={() => setSelected(meeting)}
                >
                  <CardContent className="flex items-center justify-between py-5">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${isUpcoming ? "bg-primary/10" : "bg-muted"}`}>
                        <Calendar className={`w-5 h-5 ${isUpcoming ? "text-primary" : "text-muted-foreground"}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-sm">{meeting.title}</h3>
                          <Badge variant={isUpcoming ? "default" : "secondary"} className="text-xs">{meeting.status}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{meeting.agenda}</p>
                        <div className="flex items-center gap-4 mt-1.5 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {meeting.date} at {meeting.time}</span>
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {meeting.location}</span>
                          <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {meeting.attendees?.length || 0} attendees</span>
                        </div>
                      </div>
                    </div>
                    <div className="ml-4 flex items-center gap-2">
                      {meeting.hasMinutes && (
                        <Badge variant="outline" className="text-xs flex items-center gap-1">
                          <FileText className="w-3 h-3" /> Minutes
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <Dialog open={!!selected} onOpenChange={v => !v && setSelected(null)}>
          <DialogContent className="max-w-lg">
            {selected && (
              <>
                <DialogHeader>
                  <DialogTitle>{selected.title}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Badge variant={selected.status === "Upcoming" ? "default" : "secondary"}>{selected.status}</Badge>
                    <Badge variant="outline" className="font-mono text-xs">{selected.id}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><p className="text-muted-foreground text-xs mb-1">Date & Time</p><p className="font-medium">{selected.date} at {selected.time}</p></div>
                    <div><p className="text-muted-foreground text-xs mb-1">Location</p><p className="font-medium">{selected.location}</p></div>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Agenda</p>
                    <p className="text-sm">{selected.agenda}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs mb-2">Attendees ({selected.attendees?.length || 0})</p>
                    <div className="flex flex-wrap gap-2">
                      {selected.attendees?.map((att: any, i: number) => (
                        <Badge key={i} variant="outline" className="text-xs">{att}</Badge>
                      ))}
                    </div>
                  </div>
                  {selected.hasMinutes && (
                    <div className="rounded-lg border p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary" />
                        <div>
                          <p className="text-sm font-medium">Meeting Minutes</p>
                          <p className="text-xs text-muted-foreground">minutes_{selected.id}.pdf</p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" data-testid="button-view-minutes">View</Button>
                    </div>
                  )}
                  {user?.role === 'admin' && !selected.hasMinutes && (selected.status === "Completed" || selected.status === "completed") && (
                    <div className="rounded-lg border-2 border-dashed p-4 flex flex-col items-center gap-2">
                      <Upload className="w-5 h-5 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">Upload meeting minutes</p>
                      <Button size="sm" variant="outline" data-testid="button-upload-minutes">Upload PDF / Word</Button>
                    </div>
                  )}
                  <div className="flex justify-end">
                    <Button onClick={() => setSelected(null)} data-testid="button-close">Close</Button>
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
