import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { StatCard } from "@/components/StatCard";
import { GraduationCap, Users, BookOpen, Award, Edit2, Camera, Mail, Building2, Phone, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";

const publications = [
  { title: "Novel Synthesis Pathways in Organic Chemistry", journal: "J. Chem. Soc.", year: "2023" },
  { title: "Green Chemistry Applications in Nile Valley Region", journal: "Env. Chem. Lett.", year: "2022" },
  { title: "Molecular Simulation of Drug Candidate Compounds", journal: "J. Med. Chem.", year: "2021" },
];

export default function FacultyProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    facultyCode: "",
    department: "",
    specialization: "",
    academicRank: ""
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        phone: user.phone || "",
        facultyCode: user.profile?.facultyCode || "",
        department: user.profile?.department || "",
        specialization: user.profile?.specialization || "",
        academicRank: user.profile?.academicRank || ""
      });
    }
  }, [user]);

  const updateMutation = useMutation({
    mutationFn: (data: typeof formData) => apiClient.put('/api/auth/profile', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
      setIsEditing(false);
      toast({ title: "Success", description: "Profile updated successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update profile", variant: "destructive" });
    }
  });

  return (
    <Layout>
      <div className="space-y-6 max-w-4xl">
        <div className="flex justify-between items-start flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">My Profile</h2>
            <p className="text-muted-foreground text-sm">Your academic and administrative information.</p>
          </div>
          {!isEditing && (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)} data-testid="button-edit-profile">
              <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
            </Button>
          )}
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-[hsl(270_56%_28%)] to-[hsl(270_56%_40%)]" />
            <CardContent className="pt-0">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-10 pb-2">
                <div className="relative">
                  <div className="w-20 h-20 rounded-2xl bg-white dark:bg-card border-4 border-background shadow-md flex items-center justify-center">
                    <span className="text-2xl font-bold text-purple-600">
                      {user?.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                  <button className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow">
                    <Camera className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex-1 pb-1">
                  <h3 className="text-xl font-bold">{user?.name}</h3>
                  <p className="text-muted-foreground text-sm">{user?.email}</p>
                </div>
                <div className="flex gap-2 flex-wrap pb-1">
                  <Badge className="bg-purple-600 hover:bg-purple-700">Faculty</Badge>
                  {user?.profile?.academicRank && <Badge variant="secondary">{user.profile.academicRank}</Badge>}
                  {user?.profile?.department && <Badge variant="outline">{user.profile.department}</Badge>}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-4">
          <StatCard title="Courses Taught" value="4" icon={<BookOpen className="w-5 h-5" />} color="purple" />
          <StatCard title="Students" value="35" icon={<Users className="w-5 h-5" />} color="blue" />
          <StatCard title="Publications" value="12" icon={<Award className="w-5 h-5" />} color="indigo" trend="Peer-reviewed" />
          <StatCard title="Years Experience" value="8" icon={<GraduationCap className="w-5 h-5" />} color="green" />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-primary" /> Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Full Name</Label>
                  <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} disabled={!isEditing} className={`h-9 ${!isEditing ? "bg-muted/50" : ""}`} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Faculty ID</Label>
                  <Input value={formData.facultyCode} onChange={e => setFormData({ ...formData, facultyCode: e.target.value })} disabled={!isEditing} className={`h-9 ${!isEditing ? "bg-muted/50" : ""}`} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Email</Label>
                  <Input value={user?.email || ""} disabled className="h-9 bg-muted/50" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Phone</Label>
                  <Input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} disabled={!isEditing} type="tel" className={`h-9 ${!isEditing ? "bg-muted/50" : ""}`} />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Academic Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Department</Label>
                  <Input value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} disabled={!isEditing} className={`h-9 ${!isEditing ? "bg-muted/50" : ""}`} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Rank</Label>
                  <Input value={formData.academicRank} onChange={e => setFormData({ ...formData, academicRank: e.target.value })} disabled={!isEditing} className={`h-9 ${!isEditing ? "bg-muted/50" : ""}`} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Specialization</Label>
                  <Input value={formData.specialization} onChange={e => setFormData({ ...formData, specialization: e.target.value })} disabled={!isEditing} className={`h-9 ${!isEditing ? "bg-muted/50" : ""}`} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Office (Read Only)</Label>
                  <Input value="Building B, Room 205" disabled className="h-9 bg-muted/50" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Award className="w-4 h-4 text-primary" /> Recent Publications
              </CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              {publications.map((p, i) => (
                <div key={i} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-medium leading-snug">{p.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{p.journal} · {p.year}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {isEditing && (
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => {
              setIsEditing(false);
              setFormData({
                name: user?.name || "",
                phone: user?.phone || "",
                facultyCode: user?.profile?.facultyCode || "",
                department: user?.profile?.department || "",
                specialization: user?.profile?.specialization || "",
                academicRank: user?.profile?.academicRank || ""
              });
            }} disabled={updateMutation.isPending}>Cancel</Button>
            <Button onClick={() => updateMutation.mutate(formData)} disabled={updateMutation.isPending}>
              {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </div>
        )}
      </div>
    </Layout>
  );
}
