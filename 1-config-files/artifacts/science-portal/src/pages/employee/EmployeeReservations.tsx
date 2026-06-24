import { useState } from "react";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/StatusBadge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, Users, Plus, AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

export default function EmployeeReservations() {
  const [open, setOpen] = useState(false);

  const [facility, setFacility] = useState("");
  const [date, setDate] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [purpose, setPurpose] = useState("");

  const queryClient = useQueryClient();

  const { data: reservations = [], isLoading, isError, error } = useQuery({
    queryKey: ['reservations'],
    queryFn: () => apiClient.get('/api/reservations'),
  });

  const createMutation = useMutation({
    mutationFn: (newRes: any) => apiClient.post('/api/reservations', newRes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      setOpen(false);
      setFacility("");
      setDate("");
      setFrom("");
      setTo("");
      setPurpose("");
    }
  });

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Reservation Management</h2>
            <p className="text-muted-foreground">Manage and track facility reservations.</p>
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
                {createMutation.isError && (
                  <div className="p-3 bg-destructive/10 text-destructive text-sm rounded flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    {createMutation.error?.message}
                  </div>
                )}
                <div className="space-y-1">
                  <Label>Facility</Label>
                  <Select value={facility} onValueChange={setFacility}>
                    <SelectTrigger data-testid="select-facility">
                      <SelectValue placeholder="Select facility" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="chem-a">Chemistry Lab A</SelectItem>
                      <SelectItem value="phys-b">Physics Lab B</SelectItem>
                      <SelectItem value="comp-2">Computer Lab 2</SelectItem>
                      <SelectItem value="sem-1">Seminar Room 1</SelectItem>
                      <SelectItem value="conf">Conference Hall</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Date</Label>
                  <Input value={date} onChange={e => setDate(e.target.value)} data-testid="input-date" type="date" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label>Start Time</Label>
                    <Input value={from} onChange={e => setFrom(e.target.value)} data-testid="input-start-time" type="time" />
                  </div>
                  <div className="space-y-1">
                    <Label>End Time</Label>
                    <Input value={to} onChange={e => setTo(e.target.value)} data-testid="input-end-time" type="time" />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Purpose</Label>
                  <Input value={purpose} onChange={e => setPurpose(e.target.value)} data-testid="input-purpose" placeholder="Reason for reservation" />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setOpen(false)} disabled={createMutation.isPending}>Cancel</Button>
                  <Button 
                    data-testid="button-submit" 
                    disabled={createMutation.isPending || !facility || !date || !from || !to}
                    onClick={() => createMutation.mutate({ type: facility, date: new Date(date).toISOString(), timeSlot: `${from} - ${to}`, purpose, capacity: 10 })}
                  >
                    {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Reserve
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            <div className="col-span-full flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
          ) : isError ? (
            <div className="col-span-full text-center py-8 text-destructive">Error: {error?.message}</div>
          ) : reservations.length === 0 ? (
            <div className="col-span-full text-center py-8 text-muted-foreground">No reservations found.</div>
          ) : (
            reservations.map((res: any, i: number) => (
              <motion.div
                key={res.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                <Card className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-base capitalize">{res.type}</CardTitle>
                      <StatusBadge status={res.status} />
                    </div>
                    <CardDescription>{res.purpose}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(res.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{res.timeSlot}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      <span>Capacity: {res.capacity || 10}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">R{res.id}</Badge>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}
