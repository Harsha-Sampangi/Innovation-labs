'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Deliverable } from '@/types/database';
import { createDeliverable } from '@/lib/actions/deliverables';
import { FileDown, FileIcon, SearchX, Upload, Loader2, Lock, Eye } from 'lucide-react';

function formatBytes(bytes: number, decimals = 2) {
  if (!+bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function DeliverablesManager({ deliverables, projectId, role }: { deliverables: Deliverable[], projectId: string, role: string }) {
  const [isUploading, setIsUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [visibility, setVisibility] = useState<'student' | 'internal'>('student');
  
  const canUpload = role === 'admin' || role === 'super_admin' || role === 'freelancer';

  const handleSimulatedUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsUploading(true);
    // In Phase 2, we simulate actual file upload to Storage and just save the DB record
    const fakeUrl = `https://example.com/storage/${crypto.randomUUID()}`;
    const fakeSize = Math.floor(Math.random() * 5000000) + 100000;

    await createDeliverable(projectId, title.trim(), visibility, fakeUrl, fakeSize);
    
    setTitle('');
    setVisibility('student');
    setIsUploading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Deliverables</CardTitle>
        <CardDescription>Manage project files and documentation.</CardDescription>
      </CardHeader>
      <CardContent>
        {canUpload && (
          <form onSubmit={handleSimulatedUpload} className="flex flex-col sm:flex-row gap-4 mb-6 p-4 border rounded-lg bg-muted/20">
            <Input 
              placeholder="Deliverable title (e.g. Final Report PDF)" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isUploading}
              className="flex-1"
            />
            <Select 
              value={visibility} 
              onValueChange={(val) => setVisibility(val as 'student' | 'internal')}
              disabled={isUploading}
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Visibility" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="student">Student Visible</SelectItem>
                <SelectItem value="internal">Internal Only</SelectItem>
              </SelectContent>
            </Select>
            <Button type="submit" disabled={isUploading || !title.trim()}>
              {isUploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
              Upload
            </Button>
          </form>
        )}

        {deliverables.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center border rounded-lg border-dashed">
            <div className="rounded-full bg-muted p-4 mb-4">
              <SearchX className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="font-medium">No deliverables yet</h3>
            <p className="text-sm text-muted-foreground mt-1">Files will appear here when uploaded.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {deliverables.map((file) => (
              <div key={file.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors gap-4">
                <div className="flex items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-lg hidden sm:block">
                    <FileIcon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{file.title}</h4>
                      {file.visibility === 'internal' ? (
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <Lock className="h-3 w-3" /> Internal
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Eye className="h-3 w-3" /> Student Visible
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      <span>{file.version ? `v${file.version}` : 'v1.0'}</span>
                      <span>•</span>
                      <span>{file.file_size ? formatBytes(file.file_size) : 'Unknown size'}</span>
                      <span>•</span>
                      <span>{new Date(file.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <a href={file.file_url} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="w-full sm:w-auto">
                    <FileDown className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </a>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
