import { useState } from "react";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/StatusBadge";
import { StatCard } from "@/components/StatCard";
import { Timeline } from "@/components/Timeline";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, ChevronRight, Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { mockData } from "@/data/mockData";

export default function StudentComplaints() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<typeof mockData.complaints[0] | null>(null);
  const [search, setSearch] = useState("");

  const filtered = mockData.complaints.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) || c.category.toLowerCase().includes(search.toLowerCase())
  );

  const pending = mockData.complaints.filter(c => c.status === "Pending").length;
  const underReview = mockData.complaints.filter(c => c.status === "Under Review").length;
  const resolved = mockData.complaints.filter(c => c.status === "Resolved" || c.status === "Closed").length;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Complaints</h2>
            <p className="text-muted-foreground text-sm">Submit and track your complaints.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-complaint"><Plus className="w-4 h-4 mr-2" /> File Complaint</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>Submit a Complaint</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select>
                    <SelectTrigger data-testid="select-category"><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="academic">Academic</SelectItem>
                      <SelectItem value="facilities">Facilities</SelectItem>
                      <SelectItem value="it">IT / Technical</SelectItem>
                      <SelectItem value="equipment">Equipment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Subject</Label>
                  <Input data-testid="input-subject" placeholder="Brief description" />
                </div>
                <div className="space-y-1.5">
                  <Label>Details</Label>
                  <Textarea data-testid="textarea-details" placeholder="Describe the issue in full..." rows={4} />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button data-testid="button-submit" onClick={() => setOpen(false)}>Submit</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard title="Pending" value={String(pending)} icon={<Clock className="w-5 h-5" />} color="amber" />
          <StatCard title="Under Review" value={String(underReview)} icon={<AlertCircle className="w-5 h-5" />} color="blue" />
          <StatCard title="Resolved" value={String(resolved)} icon={<CheckCircle2 className="w-5 h-5" />} color="green" />
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input data-testid="input-search" placeholder="Search complaints…" value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>

        <div className="space-y-3">
          {filtered.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="cursor-pointer hover:shadow-md transition-all hover:border-primary/30" data-testid={`card-complaint-${c.id}`} onClick={() => setSelected(c)}>
                <CardContent className="flex items-center justify-between py-4 px-5">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-sm">{c.title}</span>
                      <Badge variant="outline" className="text-xs">{c.category}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{c.description}</p>
                    <p className="text-xs text-muted-foreground/60 mt-1 font-mono">{c.id} · {c.date}</p>
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    <StatusBadge status={c.status} />
                    <ChevronRight className="w-4 h-4 text-muted-foreground/50" />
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
                  <DialogTitle className="flex flex-wrap items-center gap-2">
                    {selected.title}
                    <StatusBadge status={selected.status} />
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="outline">{selected.category}</Badge>
                    <span>·</span><span>{selected.date}</span>
                    <span>·</span><span className="font-mono text-xs">{selected.id}</span>
                  </div>
                  <p className="text-sm leading-relaxed">{selected.description}</p>
                  <div>
                    <h4 className="font-semibold text-sm mb-3">Status Timeline</h4>
                    <Timeline events={selected.timeline} />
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
