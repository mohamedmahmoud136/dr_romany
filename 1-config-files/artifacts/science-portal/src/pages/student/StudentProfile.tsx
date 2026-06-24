import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { GraduationCap, Award, Edit2, Camera, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";

const courses = [
  { name: "Organic Chemistry II", credits: 3, grade: "A-" },
  { name: "Physics Lab III", credits: 2, grade: "B+" },
  { name: "Mathematical Analysis", credits: 4, grade: "A" },
  { name: "Computer Science Intro", credits: 3, grade: "B" },
];

export default function StudentProfile() {
  const { user } = useAuth();
  const profile = user?.profile;
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  const updateMutation = useMutation({
    mutationFn: (data: typeof formData) => apiClient.put('/api/auth/profile', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth-user'] });
      setIsEditing(false);
      toast({
        title: "Profile updated",
        description: "Your profile information has been saved successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update failed",
        description: error.message || "Something went wrong.",
        variant: "destructive",
      });
    }
  });

  const handleSave = () => {
    updateMutation.mutate(formData);
  };

  return (
    <Layout>
      <div className="space-y-6 max-w-4xl">
        <div className="flex justify-between items-start flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">My Profile</h2>
            <p className="text-muted-foreground text-sm">View and manage your academic profile.</p>
          </div>
          {!isEditing && (
            <Button variant="outline" size="sm" data-testid="button-edit-profile" onClick={() => setIsEditing(true)}>
              <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
            </Button>
          )}
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-[hsl(215_56%_22%)] to-[hsl(215_56%_32%)]" />
            <CardContent className="pt-0">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-10 pb-2">
                <div className="relative">
                  <div className="w-20 h-20 rounded-2xl bg-white dark:bg-card border-4 border-background shadow-md flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary">
                      {user?.name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "??"}
                    </span>
                  </div>
                  {isEditing && (
                    <button className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow hover:bg-primary/90">
                      <Camera className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <div className="flex-1 pb-1">
                  <h3 className="text-xl font-bold">{user?.name}</h3>
                  <p className="text-muted-foreground text-sm">{user?.email}</p>
                </div>
                <div className="flex gap-2 flex-wrap pb-1">
                  <Badge className="capitalize">{user?.role}</Badge>
                  <Badge variant="secondary">Level {profile?.level || 1}</Badge>
                  <Badge variant="outline" className="capitalize">{profile?.program || "General"}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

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
                  <Input 
                    value={formData.name} 
                    onChange={e => setFormData({ ...formData, name: e.target.value })} 
                    disabled={!isEditing} 
                    className="h-9" 
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Student ID</Label>
                  <Input 
                    value={profile?.studentCode || "N/A"} 
                    disabled 
                    className="h-9 bg-muted/50" 
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Email</Label>
                  <Input 
                    value={user?.email || ""} 
                    disabled 
                    type="email" 
                    className="h-9 bg-muted/50" 
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Phone</Label>
                  <Input 
                    value={formData.phone} 
                    onChange={e => setFormData({ ...formData, phone: e.target.value })} 
                    disabled={!isEditing} 
                    type="tel" 
                    className="h-9" 
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Award className="w-4 h-4 text-primary" /> Academic Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "GPA", value: profile?.gpa ? Number(profile.gpa).toFixed(2) : "N/A" },
                    { label: "Level", value: `Year ${profile?.level || 1}` },
                    { label: "Attendance", value: profile?.attendancePercentage ? `${profile.attendancePercentage}%` : "N/A" },
                    { label: "Status", value: profile?.status || "Active" },
                  ].map(item => (
                    <div key={item.label} className="p-3 rounded-xl bg-muted/40 border">
                      <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                      <p className="font-bold text-base capitalize">{item.value}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-muted-foreground">Degree Progress</span>
                    <span className="font-semibold">{Math.min((profile?.level || 1) * 25, 100)}%</span>
                  </div>
                  <Progress value={Math.min((profile?.level || 1) * 25, 100)} className="h-2" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {isEditing && (
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => {
              setIsEditing(false);
              setFormData({ name: user?.name || "", phone: user?.phone || "" });
            }} disabled={updateMutation.isPending}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={updateMutation.isPending}>
              {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </div>
        )}
      </div>
    </Layout>
  );
}
