'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User as UserIcon, Plus, Settings, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { assignUserToProject, removeUserFromProject } from '@/lib/actions/team';

export function AssignmentManager({ 
  projectId, 
  assignments, 
  availableTeam 
}: { 
  projectId: string;
  assignments: any[];
  availableTeam: any[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const router = useRouter();

  const assignedUserIds = assignments.map(a => a.user_id);
  const assignableTeam = availableTeam.filter(member => !assignedUserIds.includes(member.id));

  const handleAssign = async () => {
    if (!selectedUserId) return;
    setIsAssigning(true);
    
    try {
      const result = await assignUserToProject(projectId, selectedUserId);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success('Team member assigned successfully');
        setIsOpen(false);
        setSelectedUserId('');
        router.refresh();
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsAssigning(false);
    }
  };

  const handleRemove = async (assignmentId: string) => {
    setRemovingId(assignmentId);
    
    try {
      const result = await removeUserFromProject(assignmentId);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success('Team member removed successfully');
        router.refresh();
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Global Team Assignments</CardTitle>
            <CardDescription>Oversight of all members on this project</CardDescription>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Settings className="mr-2 h-4 w-4" />
                Manage
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Manage Team Assignments</DialogTitle>
                <DialogDescription>Assign a team member to this project.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a team member" />
                    </SelectTrigger>
                    <SelectContent>
                      {assignableTeam.length === 0 ? (
                        <SelectItem value="none" disabled>No available team members</SelectItem>
                      ) : (
                        assignableTeam.map(member => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.name} ({member.role.replace('_', ' ')})
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <Button 
                  onClick={handleAssign} 
                  className="w-full" 
                  disabled={isAssigning || !selectedUserId || selectedUserId === 'none'}
                >
                  {isAssigning ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                  Assign Member
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {assignments.length === 0 ? (
            <p className="text-muted-foreground text-sm italic">No team assigned yet.</p>
          ) : (
            assignments.map((assignment) => (
              <div key={assignment.id} className="flex justify-between items-center p-2 rounded hover:bg-muted/50">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 p-2 rounded-full">
                    <UserIcon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{assignment.profiles?.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {assignment.profiles?.role?.replace('_', ' ') || assignment.role?.replace('_', ' ')}
                    </p>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => handleRemove(assignment.id)}
                  disabled={removingId === assignment.id}
                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                >
                  {removingId === assignment.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                </Button>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
