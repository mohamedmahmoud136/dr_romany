import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Users, Shield, Settings, Activity, Server, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

const systemUsers = [
  { name: "Dr. Sara Ibrahim", role: "Faculty", status: "Active", lastLogin: "Today, 09:15 AM" },
  { name: "Ahmed Hassan", role: "Student", status: "Active", lastLogin: "Today, 08:45 AM" },
  { name: "Mohamed Ali", role: "Employee", status: "Active", lastLogin: "Yesterday, 05:00 PM" },
  { name: "Layla Mostafa", role: "Student", status: "Active", lastLogin: "Today, 07:30 AM" },
  { name: "Hassan Gamal", role: "Student", status: "Inactive", lastLogin: "1 week ago" },
];

const systemStats = [
  { label: "CPU Usage", value: "34%", ok: true },
  { label: "Memory", value: "2.1 / 8 GB", ok: true },
  { label: "Disk", value: "48%", ok: true },
  { label: "Active Sessions", value: "142", ok: true },
  { label: "Uptime", value: "99.9%", ok: true },
  { label: "Failed Logins (24h)", value: "7", ok: false },
];

export default function AdminSystem() {
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">System Management</h2>
          <p className="text-muted-foreground">Monitor and configure the portal system.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {systemStats.map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card>
                <CardContent className="pt-4 pb-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                      <p className="text-xl font-bold mt-1">{stat.value}</p>
                    </div>
                    <div className={`w-2 h-2 rounded-full ${stat.ok ? "bg-green-500" : "bg-yellow-500"}`} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base"><Users className="w-4 h-4" /> User Management</CardTitle>
                <CardDescription>Active portal users and access control</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {systemUsers.map((u, i) => (
                    <div key={i} className="flex items-center justify-between text-sm" data-testid={`row-user-${i}`}>
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                          {u.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-medium leading-tight">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.lastLogin}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{u.role}</Badge>
                        <Badge variant={u.status === "Active" ? "secondary" : "outline"} className="text-xs">{u.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base"><Settings className="w-4 h-4" /> System Configuration</CardTitle>
                <CardDescription>Portal settings and features</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {[
                  { label: "Maintenance Mode", description: "Put portal in read-only maintenance mode", id: "maintenance", defaultChecked: false },
                  { label: "Email Notifications", description: "Send email alerts for approvals and updates", id: "email-notif", defaultChecked: true },
                  { label: "Public Registration", description: "Allow new visitor registrations", id: "public-reg", defaultChecked: true },
                  { label: "Auto-Approval", description: "Auto-approve low-priority requests", id: "auto-approve", defaultChecked: false },
                ].map((setting) => (
                  <div key={setting.id} className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor={setting.id} className="text-sm font-medium">{setting.label}</Label>
                      <p className="text-xs text-muted-foreground">{setting.description}</p>
                    </div>
                    <Switch id={setting.id} data-testid={`switch-${setting.id}`} defaultChecked={setting.defaultChecked} />
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
