import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/contexts/AuthContext";
import { UserCircle, Mail, Phone, MapPin, Building2, Edit2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";

export default function EmployeeProfile() {
  const { user } = useAuth();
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
      <div className="space-y-6 max-w-3xl">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">My Profile</h2>
          <p className="text-muted-foreground">View and update your personal information.</p>
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                  <UserCircle className="w-12 h-12 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold">{user?.name}</h3>
                  <p className="text-muted-foreground capitalize">{user?.role} Staff</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge className="capitalize">{user?.role}</Badge>
                    <Badge variant="outline">Department: Administration</Badge>
                  </div>
                </div>
                {!isEditing && (
                  <Button variant="outline" size="sm" data-testid="button-edit-profile" onClick={() => setIsEditing(true)}>
                    <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <Label>Full Name</Label>
                  <Input 
                    data-testid="input-name" 
                    value={formData.name} 
                    onChange={e => setFormData({ ...formData, name: e.target.value })} 
                    disabled={!isEditing} 
                  />
                </div>
                <div className="space-y-1">
                  <Label>Employee ID</Label>
                  <Input data-testid="input-employee-id" value="E304" disabled className="bg-muted/50" />
                </div>
                <div className="space-y-1">
                  <Label>Email</Label>
                  <Input data-testid="input-email" value={user?.email || ""} disabled type="email" className="bg-muted/50" />
                </div>
                <div className="space-y-1">
                  <Label>Phone</Label>
                  <Input 
                    data-testid="input-phone" 
                    value={formData.phone} 
                    onChange={e => setFormData({ ...formData, phone: e.target.value })} 
                    disabled={!isEditing} 
                    type="tel" 
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Employment Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Building2 className="w-4 h-4" />
                  <div>
                    <p className="text-foreground font-medium">Department</p>
                    <p>Administration Office</p>
                  </div>
                </div>
                <Separator />
                <div className="flex items-center gap-3 text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <div>
                    <p className="text-foreground font-medium">Office Location</p>
                    <p>Building A, Room 102</p>
                  </div>
                </div>
                <Separator />
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Mail className="w-4 h-4" />
                  <div>
                    <p className="text-foreground font-medium">Work Email</p>
                    <p>{user?.email}</p>
                  </div>
                </div>
                <Separator />
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  <div>
                    <p className="text-foreground font-medium">Extension</p>
                    <p>Ext. 2034</p>
                  </div>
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
            }} disabled={updateMutation.isPending} data-testid="button-cancel">
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={updateMutation.isPending} data-testid="button-save">
              {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </div>
        )}
      </div>
    </Layout>
  );
}
