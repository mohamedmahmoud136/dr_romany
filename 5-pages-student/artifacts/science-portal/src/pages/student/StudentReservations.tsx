import { useState } from "react";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/StatusBadge";
import { StatCard } from "@/components/StatCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Users, Plus, CheckCircle2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { mockData } from "@/data/mockData";

const borderAccent: Record<string, string> = {
  Confirmed: "border-l-emerald-500",
  Pending: "border-l-amber-500",
  Cancelled: "border-l-red-500",
};

export default function StudentReservations() {
  const [open, setOpen] = useState(false);

  const confirmed = mockData.reservations.filter(r => r.status === "Confirmed").length;
  const pending = mockData.reservations.filter(r => r.status === "Pending").length;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Reservations</h2>
            <p className="text-muted-foreground text-sm">Manage your lab and facility reservations.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-reservation"><Plus className="w-4 h-4 mr-2" /> New Reservation</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>Create Reservation</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <Label>Facility</Label>
                  <Select>
                    <SelectTrigger data-testid="select-facility"><SelectValue placeholder="Select facility" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="chem-a">Chemistry Lab A</SelectItem>
                      <SelectItem value="phys-b">Physics Lab B</SelectItem>
                      <SelectItem value="comp-2">Computer Lab 2</SelectItem>
                      <SelectItem value="bio">Biology Lab</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Date</Label>
                  <Input data-testid="input-date" type="date" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>From</Label>
                    <Input data-testid="input-from" type="time" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>To</Label>
                    <Input data-testid="input-to" type="time" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Purpose</Label>
                  <Input data-testid="input-purpose" placeholder="Reason for reservation" />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button data-testid="button-submit" onClick={() => setOpen(false)}>Reserve</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard title="Confirmed" value={String(confirmed)} icon={<CheckCircle2 className="w-5 h-5" />} color="green" />
          <StatCard title="Pending" value={String(pending)} icon={<AlertCircle className="w-5 h-5" />} color="amber" />
          <StatCard title="Total" value={String(mockData.reservations.length)} icon={<Calendar className="w-5 h-5" />} color="blue" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mockData.reservations.map((res, i) => (
            <motion.div key={res.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
              <Card className={`border-l-4 hover:shadow-md transition-all ${borderAccent[res.status] || ""}`} data-testid={`card-reservation-${res.id}`}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start gap-2">
                    <CardTitle className="text-sm leading-tight">{res.type}</CardTitle>
                    <StatusBadge status={res.status} />
                  </div>
                  <CardDescription className="text-xs">{res.purpose}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5 flex-shrink-0" /><span>{res.date}</span></div>
                  <div className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 flex-shrink-0" /><span>{res.timeSlot}</span></div>
                  <div className="flex items-center gap-2"><Users className="w-3.5 h-3.5 flex-shrink-0" /><span>Capacity: {res.capacity}</span></div>
                  <div className="pt-1">
                    <Badge variant="outline" className="font-mono text-xs">{res.id}</Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
