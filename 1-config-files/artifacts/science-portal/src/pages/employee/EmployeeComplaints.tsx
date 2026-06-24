import { useState } from "react";
import { Layout } from "@/components/Layout";
import { StatusBadge } from "@/components/StatusBadge";
import { Timeline } from "@/components/Timeline";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, ChevronRight, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

export default function EmployeeComplaints() {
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

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Complaint Management</h2>
            <p className="text-muted-foreground">Submit and track workplace complaints.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-complaint"><Plus className="w-4 h-4 mr-2" /> File Complaint</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>File a Complaint</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                {createMutation.isError && (
                  <div className="p-3 bg-destructive/10 text-destructive text-sm rounded flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    {createMutation.error?.message}
                  </div>
                )}
                <div className="space-y-1">
                  <Label>Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="facilities">Facilities</SelectItem>
                      <SelectItem value="hr">HR / Personnel</SelectItem>
                      <SelectItem value="it">IT / Technical</SelectItem>
                      <SelectItem value="equipment">Equipment</SelectItem>
                      <SelectItem value="safety">Safety</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Title</Label>
                  <Input value={subject} onChange={e => setSubject(e.target.value)} data-testid="input-title" placeholder="Brief description of the issue" />
                </div>
                <div className="space-y-1">
                  <Label>Details</Label>
                  <Textarea value={details} onChange={e => setDetails(e.target.value)} data-testid="textarea-details" placeholder="Provide full details of the complaint..." rows={4} />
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

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-testid="input-search"
            placeholder="Search complaints..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="grid gap-3">
          {isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
          ) : isError ? (
            <div className="text-center py-8 text-destructive">Error: {error?.message}</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No complaints found.</div>
          ) : (
            filtered.map((complaint: any, i: number) => (
              <motion.div key={complaint.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
                <Card
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  data-testid={`card-complaint-${complaint.id}`}
                  onClick={() => setSelected(complaint)}
                >
                  <CardContent className="flex items-center justify-between py-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-medium text-sm capitalize">{complaint.subject}</span>
                        <Badge variant="outline" className="text-xs capitalize">{complaint.category}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{complaint.details}</p>
                      <p className="text-xs text-muted-foreground mt-1">{new Date(complaint.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-3 ml-4">
                      <StatusBadge status={complaint.status} />
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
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
                  <DialogTitle className="flex items-center gap-3">
                    <span className="capitalize">{selected.subject}</span>
                    <StatusBadge status={selected.status} />
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="outline" className="capitalize">{selected.category}</Badge>
                    <span>•</span>
                    <span>{new Date(selected.createdAt).toLocaleDateString()}</span>
                    <span>•</span>
                    <span className="font-mono text-xs">C{selected.id}</span>
                  </div>
                  <p className="text-sm">{selected.details}</p>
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
