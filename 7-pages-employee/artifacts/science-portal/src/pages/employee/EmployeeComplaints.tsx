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
import { Plus, Search, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { mockData } from "@/data/mockData";

export default function EmployeeComplaints() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<typeof mockData.complaints[0] | null>(null);
  const [search, setSearch] = useState("");

  const filtered = mockData.complaints.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.category.toLowerCase().includes(search.toLowerCase())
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
                <div className="space-y-1">
                  <Label>Category</Label>
                  <Select>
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
                  <Input data-testid="input-title" placeholder="Brief description of the issue" />
                </div>
                <div className="space-y-1">
                  <Label>Details</Label>
                  <Textarea data-testid="textarea-details" placeholder="Provide full details of the complaint..." rows={4} />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button data-testid="button-submit" onClick={() => setOpen(false)}>Submit</Button>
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
          {filtered.map((complaint, i) => (
            <motion.div key={complaint.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
              <Card
                className="cursor-pointer hover:shadow-md transition-shadow"
                data-testid={`card-complaint-${complaint.id}`}
                onClick={() => setSelected(complaint)}
              >
                <CardContent className="flex items-center justify-between py-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-medium text-sm">{complaint.title}</span>
                      <Badge variant="outline" className="text-xs">{complaint.category}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{complaint.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">{complaint.date}</p>
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    <StatusBadge status={complaint.status} />
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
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
                  <DialogTitle className="flex items-center gap-3">
                    {selected.title}
                    <StatusBadge status={selected.status} />
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="outline">{selected.category}</Badge>
                    <span>•</span>
                    <span>{selected.date}</span>
                    <span>•</span>
                    <span className="font-mono text-xs">{selected.id}</span>
                  </div>
                  <p className="text-sm">{selected.description}</p>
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
