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
import { Plus, Search, ChevronRight, Clock, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

export default function StudentComplaints() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);
  const [search, setSearch] = useState("");
  
  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");

  const queryClient = useQueryClient();

  const { data: complaints = [], isLoading, isError, error } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => apiClient.get('/api/complaints'),
  });

  const createMutation = useMutation({
    mutationFn: (newComplaint: any) => apiClient.post('/api/complaints', newComplaint),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      setOpen(false);
      setCategory("");
      setSubject("");
      setDetails("");
    }
  });

  const filtered = complaints.filter((c: any) =>
    (c.subject || "").toLowerCase().includes(search.toLowerCase()) || 
    (c.category || "").toLowerCase().includes(search.toLowerCase())
  );

  const pending = complaints.filter((c: any) => c.status === "pending").length;
  const underReview = complaints.filter((c: any) => c.status === "under_review").length;
  const resolved = complaints.filter((c: any) => c.status === "resolved" || c.status === "closed").length;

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
                {createMutation.isError && (
                  <div className="p-3 bg-destructive/10 text-destructive text-sm rounded flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    {createMutation.error?.message}
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select value={category} onValueChange={setCategory}>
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
                  <Input value={subject} onChange={e => setSubject(e.target.value)} data-testid="input-subject" placeholder="Brief description" />
                </div>
                <div className="space-y-1.5">
                  <Label>Details</Label>
                  <Textarea value={details} onChange={e => setDetails(e.target.value)} data-testid="textarea-details" placeholder="Describe the issue in full..." rows={4} />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setOpen(false)} disabled={createMutation.isPending}>Cancel</Button>
                  <Button data-testid="button-submit" onClick={() => createMutation.mutate({ category, title: subject, description: details })} disabled={createMutation.isPending || !category || !subject}>
                    {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Submit
                  </Button>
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
          {isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
          ) : isError ? (
            <div className="text-center py-8 text-destructive">Error: {error?.message}</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No complaints found.</div>
          ) : (
            filtered.map((c: any, i: number) => (
              <motion.div key={c.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="cursor-pointer hover:shadow-md transition-all hover:border-primary/30" data-testid={`card-complaint-${c.id}`} onClick={() => setSelected(c)}>
                  <CardContent className="flex items-center justify-between py-4 px-5">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm capitalize">{c.subject}</span>
                        <Badge variant="outline" className="text-xs capitalize">{c.category}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{c.details}</p>
                      <p className="text-xs text-muted-foreground/60 mt-1 font-mono">C{c.id} · {new Date(c.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-3 ml-4">
                      <StatusBadge status={c.status} />
                      <ChevronRight className="w-4 h-4 text-muted-foreground/50" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>

        <Dialog open={!!selected} onOpenChange={v => !v && setSelected(null)}>
          <DialogContent className="max-w-lg">
            {selected && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex flex-wrap items-center gap-2">
                    <span className="capitalize">{selected.subject}</span>
                    <StatusBadge status={selected.status} />
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="outline" className="capitalize">{selected.category}</Badge>
                    <span>·</span><span>{new Date(selected.createdAt).toLocaleDateString()}</span>
                    <span>·</span><span className="font-mono text-xs">C{selected.id}</span>
                  </div>
                  <p className="text-sm leading-relaxed">{selected.details}</p>
                  {selected.resolution && (
                    <div className="bg-muted p-3 rounded-md border text-sm mt-4">
                      <p className="font-medium mb-1">Resolution from Admin:</p>
                      <p className="text-muted-foreground">{selected.resolution}</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
