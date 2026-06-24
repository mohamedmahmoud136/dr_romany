import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Users, Loader2, Edit, Trash2, Power, Plus } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

export default function AdminSystem() {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isToggleOpen, setIsToggleOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  // Form states
  const [formData, setFormData] = useState<any>({});
  
  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => apiClient.get('/api/admin/users')
  });

  const addUserMutation = useMutation({
    mutationFn: (data: any) => apiClient.post('/api/admin/users', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setIsAddOpen(false);
      setFormData({});
    }
  });

  const editUserMutation = useMutation({
    mutationFn: (data: any) => apiClient.patch(`/api/admin/users/${selectedUser.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setIsEditOpen(false);
      setSelectedUser(null);
    }
  });

  const toggleUserMutation = useMutation({
    mutationFn: () => apiClient.patch(`/api/admin/users/${selectedUser.id}/toggle-active`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setIsToggleOpen(false);
      setSelectedUser(null);
    }
  });

  const deleteUserMutation = useMutation({
    mutationFn: () => apiClient.delete(`/api/admin/users/${selectedUser.id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setIsDeleteOpen(false);
      setSelectedUser(null);
    }
  });

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    addUserMutation.mutate(formData);
  };

  const handleEditUser = (e: React.FormEvent) => {
    e.preventDefault();
    editUserMutation.mutate(formData);
  };

  const roleColors: Record<string, string> = {
    student: 'bg-blue-100 text-blue-800 border-blue-200',
    faculty: 'bg-green-100 text-green-800 border-green-200',
    employee: 'bg-orange-100 text-orange-800 border-orange-200',
    admin: 'bg-red-100 text-red-800 border-red-200'
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">System Management</h2>
            <p className="text-muted-foreground text-sm">Manage portal users and permissions.</p>
          </div>
          <Button onClick={() => { setFormData({ role: 'student' }); setIsAddOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" /> Add User
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><Users className="w-4 h-4" /> Users List</CardTitle>
            <CardDescription>All registered users in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 rounded-tl-md">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3 rounded-tr-md text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users?.map((u: any) => (
                    <tr key={u.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium">{u.name}</td>
                      <td className="px-4 py-3">{u.email}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={roleColors[u.role] || ''}>{u.role}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        {u.isActive ? (
                          <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500"></span> Active</span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500"></span> Inactive</span>
                        )}
                      </td>
                      <td className="px-4 py-3">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-500" onClick={() => { setSelectedUser(u); setFormData({ name: u.name, email: u.email, role: u.role, isActive: u.isActive }); setIsEditOpen(true); }}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className={`h-8 w-8 ${u.isActive ? 'text-amber-500' : 'text-green-500'}`} onClick={() => { setSelectedUser(u); setIsToggleOpen(true); }}>
                          <Power className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => { setSelectedUser(u); setIsDeleteOpen(true); }}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {!users?.length && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                        No users found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Add User Modal */}
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New User</DialogTitle>
              <DialogDescription>Create a new user account with role-specific details.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddUser} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name *</Label>
                  <Input required value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input type="email" required value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Password *</Label>
                  <Input type="password" required minLength={8} value={formData.password || ''} onChange={e => setFormData({...formData, password: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Role *</Label>
                  <Select value={formData.role} onValueChange={v => setFormData({...formData, role: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="faculty">Faculty</SelectItem>
                      <SelectItem value="employee">Employee</SelectItem>
                      <SelectItem value="admin">Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {formData.role === 'student' && (
                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="space-y-2">
                    <Label>Student Code</Label>
                    <Input value={formData.studentCode || ''} onChange={e => setFormData({...formData, studentCode: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Program</Label>
                    <Input value={formData.program || ''} onChange={e => setFormData({...formData, program: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Level (1-4)</Label>
                    <Input type="number" min={1} max={4} value={formData.level || ''} onChange={e => setFormData({...formData, level: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>GPA</Label>
                    <Input type="number" step="0.01" max={4.0} value={formData.gpa || ''} onChange={e => setFormData({...formData, gpa: e.target.value})} />
                  </div>
                </div>
              )}

              {formData.role === 'faculty' && (
                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="space-y-2">
                    <Label>Department</Label>
                    <Input value={formData.department || ''} onChange={e => setFormData({...formData, department: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Specialization</Label>
                    <Input value={formData.specialization || ''} onChange={e => setFormData({...formData, specialization: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Academic Rank</Label>
                    <Input value={formData.academicRank || ''} onChange={e => setFormData({...formData, academicRank: e.target.value})} />
                  </div>
                </div>
              )}

              {formData.role === 'employee' && (
                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="space-y-2">
                    <Label>Department</Label>
                    <Input value={formData.department || ''} onChange={e => setFormData({...formData, department: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Position</Label>
                    <Input value={formData.position || ''} onChange={e => setFormData({...formData, position: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Hire Date</Label>
                    <Input type="date" value={formData.hireDate || ''} onChange={e => setFormData({...formData, hireDate: e.target.value})} />
                  </div>
                </div>
              )}

              <DialogFooter className="mt-6">
                <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={addUserMutation.isPending}>
                  {addUserMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Create User
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Edit User Modal */}
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEditUser} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input required value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" required value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={formData.role} onValueChange={v => setFormData({...formData, role: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="faculty">Faculty</SelectItem>
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="admin">Administrator</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={editUserMutation.isPending}>
                  {editUserMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Save Changes
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Toggle User Dialog */}
        <Dialog open={isToggleOpen} onOpenChange={setIsToggleOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedUser?.isActive ? 'Deactivate' : 'Activate'} User</DialogTitle>
              <DialogDescription>
                Are you sure you want to {selectedUser?.isActive ? 'deactivate' : 'activate'} {selectedUser?.name}?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsToggleOpen(false)}>Cancel</Button>
              <Button onClick={() => toggleUserMutation.mutate()} disabled={toggleUserMutation.isPending}>Confirm</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete User Dialog */}
        <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete User</DialogTitle>
              <DialogDescription>
                This will permanently delete {selectedUser?.name} and all related profiles. This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={() => deleteUserMutation.mutate()} disabled={deleteUserMutation.isPending}>Delete User</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </Layout>
  );
}
