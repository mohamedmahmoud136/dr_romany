import { Layout } from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { StatCard } from "@/components/StatCard";
import { GraduationCap, Users, BookOpen, Award, Edit2, Camera, Mail, Building2, Phone } from "lucide-react";
import { motion } from "framer-motion";

const publications = [
  { title: "Novel Synthesis Pathways in Organic Chemistry", journal: "J. Chem. Soc.", year: "2023" },
  { title: "Green Chemistry Applications in Nile Valley Region", journal: "Env. Chem. Lett.", year: "2022" },
  { title: "Molecular Simulation of Drug Candidate Compounds", journal: "J. Med. Chem.", year: "2021" },
];

export default function FacultyProfile() {
  const { user } = useAuth();

  return (
    <Layout>
      <div className="space-y-6 max-w-4xl">
        <div className="flex justify-between items-start flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">My Profile</h2>
            <p className="text-muted-foreground text-sm">Your academic and administrative information.</p>
          </div>
          <Button variant="outline" size="sm" data-testid="button-edit-profile">
            <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
          </Button>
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
                  <p className="text-muted-foreground text-sm">{user?.details}</p>
                </div>
                <div className="flex gap-2 flex-wrap pb-1">
                  <Badge className="bg-purple-600 hover:bg-purple-700">Faculty</Badge>
                  <Badge variant="secondary">Associate Professor</Badge>
                  <Badge variant="outline">Chemistry Dept.</Badge>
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
                  <Input data-testid="input-name" defaultValue={user?.name} className="h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Faculty ID</Label>
                  <Input data-testid="input-faculty-id" defaultValue="F204" disabled className="h-9 bg-muted/50" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Email</Label>
                  <Input data-testid="input-email" defaultValue="sara.ibrahim@sci.nvu.edu" type="email" className="h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Phone</Label>
                  <Input data-testid="input-phone" defaultValue="+20 100 987 6543" type="tel" className="h-9" />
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
                {[
                  { icon: Building2, label: "Department", value: "Chemistry" },
                  { icon: GraduationCap, label: "Rank", value: "Associate Professor" },
                  { icon: Award, label: "Specialization", value: "Organic & Medicinal Chemistry" },
                  { icon: Phone, label: "Office Extension", value: "Ext. 1204" },
                  { icon: Mail, label: "Office", value: "Building B, Room 205" },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 py-1.5">
                    <item.icon className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="text-sm font-medium">{item.value}</p>
                    </div>
                  </div>
                ))}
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

        <div className="flex justify-end gap-2">
          <Button variant="outline" data-testid="button-cancel">Cancel</Button>
          <Button data-testid="button-save">Save Changes</Button>
        </div>
      </div>
    </Layout>
  );
}
