import { useState } from "react";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/StatusBadge";
import { StatCard } from "@/components/StatCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, Users, CheckCircle2, AlertCircle, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { useAuth } from "@/contexts/AuthContext";

export default function Reservations() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  
  const [newReservation, setNewReservation] = useState({
    type: 'lab-training',
    date: '',
    timeSlot: '',
    capacity: '10',
    purpose: ''
  });

  const { data: reservations = [], isLoading } = useQuery({
    queryKey: ['reservations'],
    queryFn: () => apiClient.get('/api/reservations')
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiClient.post('/api/reservations', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      setOpen(false);
      setNewReservation({ type: 'lab-training', date: '', timeSlot: '', capacity: '10', purpose: '' });
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: number, status: string }) => apiClient.patch(`/api/reservations/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      setSelected(null);
    }
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => apiClient.patch(`/api/reservations/${id}/status`, { status: 'cancelled' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      setSelected(null);
    }
  });

  const confirmed = reservations.filter((r: any) => r.status === "confirmed").length;
  const pending = reservations.filter((r: any) => r.status === "pending").length;
  const cancelled = reservations.filter((r: any) => r.status === "cancelled").length;

  const statusColors: Record<string, string> = {
    confirmed: "border-green-200 dark:border-green-800",
    pending: "border-yellow-200 dark:border-yellow-800",
    cancelled: "border-red-200 dark:border-red-800",
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Reservations</h2>
            <p className="text-muted-foreground">Manage facility and lab reservations.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-reservation"><Plus className="w-4 h-4 mr-2" /> New Reservation</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create Reservation</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <Label>Facility Type</Label>
                  <Select value={newReservation.type} onValueChange={(val) => setNewReservation({...newReservation, type: val})}>
                    <SelectTrigger data-testid="select-type"><SelectValue placeholder="Select facility" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lab-training">Lab Reservation</SelectItem>
                      <SelectItem value="training">Training Reservation</SelectItem>
                      <SelectItem value="seminar">Seminar Room</SelectItem>
                      <SelectItem value="hall">Conference Hall</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Date</Label>
                  <Input data-testid="input-date" type="date" value={newReservation.date} onChange={e => setNewReservation({...newReservation, date: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <Label>Time Slot</Label>
                  <Input data-testid="input-time" type="text" placeholder="e.g. 10:00 AM - 12:00 PM" value={newReservation.timeSlot} onChange={e => setNewReservation({...newReservation, timeSlot: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <Label>Capacity</Label>
                  <Input data-testid="input-capacity" type="number" value={newReservation.capacity} onChange={e => setNewReservation({...newReservation, capacity: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <Label>Purpose</Label>
                  <Input data-testid="input-purpose" placeholder="Reason for reservation" value={newReservation.purpose} onChange={e => setNewReservation({...newReservation, purpose: e.target.value})} />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button data-testid="button-submit" onClick={() => createMutation.mutate({
                    ...newReservation,
                    capacity: parseInt(newReservation.capacity, 10)
                  })} disabled={createMutation.isPending}>Reserve</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <StatCard title="Confirmed" value={String(confirmed)} icon={<CheckCircle2 className="w-5 h-5" />} color="green" />
          <StatCard title="Pending" value={String(pending)} icon={<AlertCircle className="w-5 h-5" />} color="amber" />
          <StatCard title="Cancelled" value={String(cancelled)} icon={<Calendar className="w-5 h-5" />} color="red" />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reservations.map((res: any, i: number) => (
            <motion.div key={res.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card
                className={`cursor-pointer hover:shadow-md transition-shadow border-l-4 ${statusColors[res.status.toLowerCase()] || ""}`}
                data-testid={`card-reservation-${res.id}`}
                onClick={() => setSelected(res)}
              >
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-sm">{res.type}</CardTitle>
                    <StatusBadge status={res.status} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2"><Calendar className="w-4 h-4" /><span>{res.date}</span></div>
                  <div className="flex items-center gap-2"><Clock className="w-4 h-4" /><span>{res.timeSlot}</span></div>
                  <div className="flex items-center gap-2"><Users className="w-4 h-4" /><span>Capacity: {res.capacity}</span></div>
                  <p className="text-xs pt-1 border-t">{res.purpose}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <Dialog open={!!selected} onOpenChange={v => !v && setSelected(null)}>
          <DialogContent className="max-w-md">
            {selected && (
              <>
                <DialogHeader>
                  <DialogTitle>{selected.type}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={selected.status} />
                    <Badge variant="outline" className="font-mono text-xs">{selected.id}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><p className="text-muted-foreground text-xs">Date</p><p className="font-medium">{new Date(selected.date).toLocaleDateString()}</p></div>
                    <div><p className="text-muted-foreground text-xs">Time</p><p className="font-medium">{selected.timeSlot}</p></div>
                    <div><p className="text-muted-foreground text-xs">Capacity</p><p className="font-medium">{selected.capacity} persons</p></div>
                    <div><p className="text-muted-foreground text-xs">Purpose</p><p className="font-medium">{selected.purpose}</p></div>
                  </div>
                  <div className="flex gap-2 justify-end pt-2">
                    {(selected.status === "pending" || selected.status === "confirmed") && (
                      <Button variant="outline" className="text-destructive border-destructive/20" data-testid="button-cancel-reservation" onClick={() => cancelMutation.mutate(selected.id)}>Cancel Reservation</Button>
                    )}
                    {user?.role === 'admin' && selected.status === "pending" && (
                      <>
                        <Button variant="outline" className="text-red-600 border-red-200" onClick={() => updateMutation.mutate({ id: selected.id, status: 'cancelled' })}>Reject</Button>
                        <Button onClick={() => updateMutation.mutate({ id: selected.id, status: 'confirmed' })}>Confirm</Button>
                      </>
                    )}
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
