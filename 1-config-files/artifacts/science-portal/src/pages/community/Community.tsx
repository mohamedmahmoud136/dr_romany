import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Megaphone,
  MessageSquare,
  GraduationCap,
  Plus,
  Pin,
  Eye,
  Pencil,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  Users,
  User,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

// ── Helpers ────────────────────────────────────────────────────────

function relativeArabicDate(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffWeek = Math.floor(diffDay / 7);
  const diffMonth = Math.floor(diffDay / 30);

  if (diffSec < 60) return "Just now";
  if (diffMin < 60) return `${diffMin} min ago`;
  if (diffHour < 24) return `${diffHour} hours ago`;
  if (diffDay < 7) return `${diffDay} days ago`;
  if (diffWeek < 4) return `${diffWeek} weeks ago`;
  if (diffMonth < 12) return `${diffMonth} months ago`;
  return date.toLocaleDateString("en-US");
}

function typeBadge(type: string) {
  const map: Record<string, { label: string; variant: string; className: string }> = {
    news: { label: "News", variant: "default", className: "bg-blue-500/15 text-blue-700 border-blue-200 hover:bg-blue-500/20" },
    announcement: { label: "Announcement", variant: "default", className: "bg-yellow-500/15 text-yellow-700 border-yellow-200 hover:bg-yellow-500/20" },
    event: { label: "Event", variant: "default", className: "bg-green-500/15 text-green-700 border-green-200 hover:bg-green-500/20" },
  };
  const config = map[type] || map.announcement;
  return <Badge variant="outline" className={config.className}>{config.label}</Badge>;
}

function categoryBadge(category: string) {
  const map: Record<string, { label: string; className: string }> = {
    academic: { label: "Academic", className: "bg-purple-500/15 text-purple-700 border-purple-200" },
    general: { label: "General", className: "bg-slate-500/15 text-slate-700 border-slate-200" },
    research: { label: "Research", className: "bg-teal-500/15 text-teal-700 border-teal-200" },
  };
  const config = map[category] || { label: category, className: "bg-slate-500/15 text-slate-700 border-slate-200" };
  return <Badge variant="outline" className={config.className}>{config.label}</Badge>;
}

function statusBadge(status: string) {
  const map: Record<string, { label: string; className: string }> = {
    upcoming: { label: "Upcoming", className: "bg-blue-500/15 text-blue-700 border-blue-200" },
    ongoing: { label: "Ongoing", className: "bg-green-500/15 text-green-700 border-green-200" },
    completed: { label: "Completed", className: "bg-gray-500/15 text-gray-500 border-gray-200" },
  };
  const config = map[status] || map.upcoming;
  return <Badge variant="outline" className={config.className}>{config.label}</Badge>;
}

// ── Types ──────────────────────────────────────────────────────────

interface Announcement {
  id: number;
  title: string;
  content: string;
  type: string;
  isPinned: boolean;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
  authorName: string | null;
}

interface ForumPost {
  id: number;
  title: string;
  content: string;
  category: string | null;
  isPinned: boolean;
  viewsCount: number;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
  authorName: string | null;
}

interface TrainingCourse {
  id: number;
  title: string;
  description: string | null;
  instructorName: string | null;
  durationHours: number | null;
  seatsAvailable: number | null;
  startDate: string | null;
  endDate: string | null;
  location: string | null;
  category: string | null;
  status: string;
  createdBy: number;
  createdAt: string;
  authorName: string | null;
}

// ── Main Component ─────────────────────────────────────────────────

export default function Community() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Community Service</h2>
          <p className="text-muted-foreground">
            Announcements, Forum, and Training Courses
          </p>
        </div>

        <Tabs defaultValue="announcements" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="announcements" className="gap-2">
              <Megaphone className="w-4 h-4" />
              Announcements
            </TabsTrigger>
            <TabsTrigger value="forum" className="gap-2">
              <MessageSquare className="w-4 h-4" />
              Forum
            </TabsTrigger>
            <TabsTrigger value="training" className="gap-2">
              <GraduationCap className="w-4 h-4" />
              Training Courses
            </TabsTrigger>
          </TabsList>

          <TabsContent value="announcements">
            <AnnouncementsTab isAdmin={isAdmin} />
          </TabsContent>
          <TabsContent value="forum">
            <ForumTab isAdmin={isAdmin} />
          </TabsContent>
          <TabsContent value="training">
            <TrainingTab isAdmin={isAdmin} />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

// ═══════════════════════════════════════════════════════════════════
// TAB 1: ANNOUNCEMENTS
// ═══════════════════════════════════════════════════════════════════

function AnnouncementsTab({ isAdmin }: { isAdmin: boolean }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editItem, setEditItem] = useState<Announcement | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [form, setForm] = useState({ title: "", content: "", type: "announcement", isPinned: false });

  const { data: announcements = [], isLoading } = useQuery<Announcement[]>({
    queryKey: ["community", "announcements"],
    queryFn: () => apiClient.get("/api/community/announcements"),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiClient.post("/api/community/announcements", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community", "announcements"] });
      setCreateOpen(false);
      setForm({ title: "", content: "", type: "announcement", isPinned: false });
      toast({ title: "Success", description: "Announcement added successfully" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => apiClient.patch(`/api/community/announcements/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community", "announcements"] });
      setEditItem(null);
      toast({ title: "Success", description: "Announcement updated successfully" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/api/community/announcements/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community", "announcements"] });
      setDeleteId(null);
      toast({ title: "Success", description: "Announcement deleted successfully" });
    },
  });

  const openEdit = (item: Announcement) => {
    setForm({ title: item.title, content: item.content, type: item.type, isPinned: item.isPinned });
    setEditItem(item);
  };

  return (
    <div className="space-y-4 mt-4">
      {isAdmin && (
        <div className="flex justify-end">
          <Button onClick={() => { setForm({ title: "", content: "", type: "announcement", isPinned: false }); setCreateOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" />
            Add Announcement
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : announcements.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">No announcements found</div>
      ) : (
        announcements.map((a, i) => (
          <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="pt-5 pb-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      {a.isPinned && <Pin className="w-4 h-4 text-amber-500 shrink-0" />}
                      <span className="font-semibold text-base">{a.title}</span>
                      {typeBadge(a.type)}
                    </div>
                    <p className={`text-sm text-muted-foreground ${expandedId === a.id ? "" : "line-clamp-2"}`}>
                      {a.content}
                    </p>
                    {a.content.length > 120 && (
                      <button
                        className="text-xs text-primary mt-1 flex items-center gap-1 hover:underline"
                        onClick={() => setExpandedId(expandedId === a.id ? null : a.id)}
                      >
                        {expandedId === a.id ? (
                          <><ChevronUp className="w-3 h-3" /> Show Less</>
                        ) : (
                          <><ChevronDown className="w-3 h-3" /> Show More</>
                        )}
                      </button>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">{relativeArabicDate(a.createdAt)}</p>
                  </div>
                  {isAdmin && (
                    <div className="flex gap-1 shrink-0">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(a)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteId(a.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))
      )}

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Add New Announcement</DialogTitle></DialogHeader>
          <AnnouncementForm form={form} setForm={setForm} onSubmit={() => createMutation.mutate(form)} isPending={createMutation.isPending} onCancel={() => setCreateOpen(false)} />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editItem} onOpenChange={(v) => !v && setEditItem(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Edit Announcement</DialogTitle></DialogHeader>
          <AnnouncementForm form={form} setForm={setForm} onSubmit={() => editItem && updateMutation.mutate({ id: editItem.id, data: form })} isPending={updateMutation.isPending} onCancel={() => setEditItem(null)} submitLabel="Update" />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteId !== null} onOpenChange={(v) => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Announcement</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to delete this announcement? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => deleteId && deleteMutation.mutate(deleteId)}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function AnnouncementForm({ form, setForm, onSubmit, isPending, onCancel, submitLabel = "Add" }: {
  form: { title: string; content: string; type: string; isPinned: boolean };
  setForm: (f: any) => void;
  onSubmit: () => void;
  isPending: boolean;
  onCancel: () => void;
  submitLabel?: string;
}) {
  return (
    <div className="space-y-4 pt-2">
      <div className="space-y-1">
        <Label>Title</Label>
        <Input placeholder="Announcement Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </div>
      <div className="space-y-1">
        <Label>Content</Label>
        <Textarea placeholder="Announcement content..." rows={4} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
      </div>
      <div className="space-y-1">
        <Label>Type</Label>
        <Select value={form.type} onValueChange={(val) => setForm({ ...form, type: val })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="announcement">Announcement</SelectItem>
            <SelectItem value="news">News</SelectItem>
            <SelectItem value="event">Event</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-2">
        <Switch checked={form.isPinned} onCheckedChange={(val) => setForm({ ...form, isPinned: val })} />
        <Label>Pin</Label>
      </div>
      <div className="flex gap-2 justify-end">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={onSubmit} disabled={isPending || !form.title || !form.content}>{submitLabel}</Button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// TAB 2: FORUM POSTS
// ═══════════════════════════════════════════════════════════════════

function ForumTab({ isAdmin }: { isAdmin: boolean }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editItem, setEditItem] = useState<ForumPost | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [form, setForm] = useState({ title: "", content: "", category: "general", isPinned: false });

  const { data: posts = [], isLoading } = useQuery<ForumPost[]>({
    queryKey: ["community", "posts"],
    queryFn: () => apiClient.get("/api/community/posts"),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiClient.post("/api/community/posts", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community", "posts"] });
      setCreateOpen(false);
      setForm({ title: "", content: "", category: "general", isPinned: false });
      toast({ title: "Success", description: "Post added successfully" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => apiClient.patch(`/api/community/posts/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community", "posts"] });
      setEditItem(null);
      toast({ title: "Success", description: "Post updated successfully" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/api/community/posts/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community", "posts"] });
      setDeleteId(null);
      toast({ title: "Success", description: "Post deleted successfully" });
    },
  });

  const openEdit = (item: ForumPost) => {
    setForm({ title: item.title, content: item.content, category: item.category || "general", isPinned: item.isPinned });
    setEditItem(item);
  };

  return (
    <div className="space-y-4 mt-4">
      {isAdmin && (
        <div className="flex justify-end">
          <Button onClick={() => { setForm({ title: "", content: "", category: "general", isPinned: false }); setCreateOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" />
            Add Post
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : posts.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">No posts found</div>
      ) : (
        posts.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="pt-5 pb-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      {p.isPinned && <Pin className="w-4 h-4 text-amber-500 shrink-0" />}
                      <span className="font-semibold text-base">{p.title}</span>
                      {p.category && categoryBadge(p.category)}
                    </div>
                    <p className={`text-sm text-muted-foreground ${expandedId === p.id ? "" : "line-clamp-2"}`}>
                      {p.content}
                    </p>
                    {p.content.length > 120 && (
                      <button
                        className="text-xs text-primary mt-1 flex items-center gap-1 hover:underline"
                        onClick={() => setExpandedId(expandedId === p.id ? null : p.id)}
                      >
                        {expandedId === p.id ? (
                          <><ChevronUp className="w-3 h-3" /> Show Less</>
                        ) : (
                          <><ChevronDown className="w-3 h-3" /> Show More</>
                        )}
                      </button>
                    )}
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                      <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {p.viewsCount ?? 0}</span>
                      <span className="flex items-center gap-1"><User className="w-3 h-3" /> {p.authorName || "Anonymous"}</span>
                      <span>{relativeArabicDate(p.createdAt)}</span>
                    </div>
                  </div>
                  {isAdmin && (
                    <div className="flex gap-1 shrink-0">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(p)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteId(p.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))
      )}

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Add New Post</DialogTitle></DialogHeader>
          <PostForm form={form} setForm={setForm} onSubmit={() => createMutation.mutate(form)} isPending={createMutation.isPending} onCancel={() => setCreateOpen(false)} />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editItem} onOpenChange={(v) => !v && setEditItem(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Edit Post</DialogTitle></DialogHeader>
          <PostForm form={form} setForm={setForm} onSubmit={() => editItem && updateMutation.mutate({ id: editItem.id, data: form })} isPending={updateMutation.isPending} onCancel={() => setEditItem(null)} submitLabel="Update" />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteId !== null} onOpenChange={(v) => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Post</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to delete this post? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => deleteId && deleteMutation.mutate(deleteId)}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function PostForm({ form, setForm, onSubmit, isPending, onCancel, submitLabel = "Add" }: {
  form: { title: string; content: string; category: string; isPinned: boolean };
  setForm: (f: any) => void;
  onSubmit: () => void;
  isPending: boolean;
  onCancel: () => void;
  submitLabel?: string;
}) {
  return (
    <div className="space-y-4 pt-2">
      <div className="space-y-1">
        <Label>Title</Label>
        <Input placeholder="Post Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </div>
      <div className="space-y-1">
        <Label>Content</Label>
        <Textarea placeholder="Post content..." rows={4} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
      </div>
      <div className="space-y-1">
        <Label>Category</Label>
        <Select value={form.category} onValueChange={(val) => setForm({ ...form, category: val })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="academic">Academic</SelectItem>
            <SelectItem value="general">General</SelectItem>
            <SelectItem value="research">Research</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-2">
        <Switch checked={form.isPinned} onCheckedChange={(val) => setForm({ ...form, isPinned: val })} />
        <Label>Pin</Label>
      </div>
      <div className="flex gap-2 justify-end">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={onSubmit} disabled={isPending || !form.title || !form.content}>{submitLabel}</Button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// TAB 3: TRAINING COURSES
// ═══════════════════════════════════════════════════════════════════

function TrainingTab({ isAdmin }: { isAdmin: boolean }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [editItem, setEditItem] = useState<TrainingCourse | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const emptyForm = {
    title: "", description: "", instructorName: "", durationHours: "",
    seatsAvailable: "", startDate: "", endDate: "", location: "",
    category: "", status: "upcoming",
  };
  const [form, setForm] = useState(emptyForm);

  const { data: courses = [], isLoading } = useQuery<TrainingCourse[]>({
    queryKey: ["community", "training"],
    queryFn: () => apiClient.get("/api/community/training"),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiClient.post("/api/community/training", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community", "training"] });
      setCreateOpen(false);
      setForm(emptyForm);
      toast({ title: "Success", description: "Training course added successfully" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => apiClient.patch(`/api/community/training/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community", "training"] });
      setEditItem(null);
      toast({ title: "Success", description: "Training course updated successfully" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/api/community/training/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["community", "training"] });
      setDeleteId(null);
      toast({ title: "Success", description: "Training course deleted successfully" });
    },
  });

  const openEdit = (item: TrainingCourse) => {
    setForm({
      title: item.title,
      description: item.description || "",
      instructorName: item.instructorName || "",
      durationHours: item.durationHours ? String(item.durationHours) : "",
      seatsAvailable: item.seatsAvailable ? String(item.seatsAvailable) : "",
      startDate: item.startDate || "",
      endDate: item.endDate || "",
      location: item.location || "",
      category: item.category || "",
      status: item.status || "upcoming",
    });
    setEditItem(item);
  };

  const buildPayload = () => ({
    title: form.title,
    description: form.description || undefined,
    instructorName: form.instructorName || undefined,
    durationHours: form.durationHours ? Number(form.durationHours) : undefined,
    seatsAvailable: form.seatsAvailable ? Number(form.seatsAvailable) : undefined,
    startDate: form.startDate || undefined,
    endDate: form.endDate || undefined,
    location: form.location || undefined,
    category: form.category || undefined,
    status: form.status || undefined,
  });

  return (
    <div className="space-y-4 mt-4">
      {isAdmin && (
        <div className="flex justify-end">
          <Button onClick={() => { setForm(emptyForm); setCreateOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" />
            Add Training Course
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : courses.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">No training courses found</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
              <Card className="hover:shadow-md transition-shadow h-full flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base leading-snug">{c.title}</CardTitle>
                    {isAdmin && (
                      <div className="flex gap-1 shrink-0">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(c)}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteId(c.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    {statusBadge(c.status)}
                    {c.category && <Badge variant="outline" className="text-xs">{c.category}</Badge>}
                  </div>
                </CardHeader>
                <CardContent className="flex-1 space-y-2 text-sm">
                  {c.description && <p className="text-muted-foreground line-clamp-2">{c.description}</p>}
                  <div className="space-y-1.5 pt-2">
                    {c.instructorName && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <User className="w-3.5 h-3.5 shrink-0" />
                        <span>{c.instructorName}</span>
                      </div>
                    )}
                    {c.durationHours && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>{c.durationHours} Hours</span>
                      </div>
                    )}
                    {c.seatsAvailable !== null && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Users className="w-3.5 h-3.5 shrink-0" />
                        <span>{c.seatsAvailable} Seats</span>
                      </div>
                    )}
                    {(c.startDate || c.endDate) && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {c.startDate && new Date(c.startDate).toLocaleDateString("en-US")}
                          {c.startDate && c.endDate && " — "}
                          {c.endDate && new Date(c.endDate).toLocaleDateString("en-US")}
                        </span>
                      </div>
                    )}
                    {c.location && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{c.location}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Add Training Course</DialogTitle></DialogHeader>
          <TrainingForm form={form} setForm={setForm} onSubmit={() => createMutation.mutate(buildPayload())} isPending={createMutation.isPending} onCancel={() => setCreateOpen(false)} />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editItem} onOpenChange={(v) => !v && setEditItem(null)}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit Training Course</DialogTitle></DialogHeader>
          <TrainingForm form={form} setForm={setForm} onSubmit={() => editItem && updateMutation.mutate({ id: editItem.id, data: buildPayload() })} isPending={updateMutation.isPending} onCancel={() => setEditItem(null)} submitLabel="Update" />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteId !== null} onOpenChange={(v) => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Training Course</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to delete this training course? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => deleteId && deleteMutation.mutate(deleteId)}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function TrainingForm({ form, setForm, onSubmit, isPending, onCancel, submitLabel = "Add" }: {
  form: { title: string; description: string; instructorName: string; durationHours: string; seatsAvailable: string; startDate: string; endDate: string; location: string; category: string; status: string };
  setForm: (f: any) => void;
  onSubmit: () => void;
  isPending: boolean;
  onCancel: () => void;
  submitLabel?: string;
}) {
  return (
    <div className="space-y-4 pt-2">
      <div className="space-y-1">
        <Label>Course Title</Label>
        <Input placeholder="Course Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </div>
      <div className="space-y-1">
        <Label>Description</Label>
        <Textarea placeholder="Course description..." rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label>Instructor Name</Label>
          <Input placeholder="Instructor Name" value={form.instructorName} onChange={(e) => setForm({ ...form, instructorName: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label>Duration (Hours)</Label>
          <Input type="number" placeholder="20" value={form.durationHours} onChange={(e) => setForm({ ...form, durationHours: e.target.value })} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label>Available Seats</Label>
          <Input type="number" placeholder="30" value={form.seatsAvailable} onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label>Status</Label>
          <Select value={form.status} onValueChange={(val) => setForm({ ...form, status: val })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="ongoing">Ongoing</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label>Start Date</Label>
          <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label>End Date</Label>
          <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label>Location</Label>
          <Input placeholder="Lab / Hall" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label>Category</Label>
          <Input placeholder="Programming, Research..." value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        </div>
      </div>
      <div className="flex gap-2 justify-end">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={onSubmit} disabled={isPending || !form.title}>{submitLabel}</Button>
      </div>
    </div>
  );
}
