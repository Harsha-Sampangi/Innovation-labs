'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Task, TaskStatus } from '@/types/database';
import { createTask, updateTaskStatus } from '@/lib/actions/tasks';
import { Loader2, Plus, Clock } from 'lucide-react';

export function TasksList({ tasks, projectId, role }: { tasks: Task[], projectId: string, role: string }) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const canEdit = role === 'admin' || role === 'super_admin' || role === 'freelancer';

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    
    setIsAdding(true);
    await createTask(projectId, newTaskTitle.trim());
    setNewTaskTitle('');
    setIsAdding(false);
  };

  const handleToggleTask = async (taskId: string, currentStatus: TaskStatus) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    setUpdatingId(taskId);
    await updateTaskStatus(taskId, projectId, newStatus);
    setUpdatingId(null);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Internal Tasks</CardTitle>
        <CardDescription>Lightweight execution checklist for the team.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {tasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tasks defined yet.</p>
          ) : (
            <div className="space-y-2">
              {tasks.map((task) => (
                <div key={task.id} className="flex items-center space-x-2 border p-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <Checkbox 
                    id={`task-${task.id}`} 
                    checked={task.status === 'completed'}
                    disabled={!canEdit || updatingId === task.id}
                    onCheckedChange={() => handleToggleTask(task.id, task.status)}
                  />
                  <div className="flex-1">
                    <label 
                      htmlFor={`task-${task.id}`}
                      className={`text-sm font-medium leading-none cursor-pointer ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}
                    >
                      {task.title}
                    </label>
                  </div>
                  {updatingId === task.id && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
                  {task.status === 'pending' && <Clock className="h-3 w-3 text-muted-foreground" />}
                </div>
              ))}
            </div>
          )}

          {canEdit && (
            <form onSubmit={handleAddTask} className="flex gap-2 mt-4 pt-4 border-t">
              <Input 
                placeholder="Add a new task..." 
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                disabled={isAdding}
                className="flex-1"
              />
              <Button type="submit" disabled={isAdding || !newTaskTitle.trim()}>
                {isAdding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                <span className="sr-only">Add Task</span>
              </Button>
            </form>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
