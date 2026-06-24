import { getProjectDetails } from '@/lib/actions/workspace';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileDown, FileIcon, SearchX } from 'lucide-react';
import Link from 'next/link';

export const metadata = {
  title: 'Project Deliverables | Innovation Labs',
};

// Helper function to format bytes to human readable size
function formatBytes(bytes: number, decimals = 2) {
  if (!+bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export default async function DeliverablesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data, error } = await getProjectDetails(id);

  if (error || !data) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center text-center">
        <p className="text-destructive">Failed to load deliverables: {error}</p>
      </div>
    );
  }

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const project = data.project as any;
  const deliverables = data.deliverables as any[];
  /* eslint-enable @typescript-eslint/no-explicit-any */

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-4 mb-2">
          <Link href={`/workspace/projects/${project.id}`} className="text-muted-foreground hover:text-primary transition-colors text-sm">
            ← Back to Project
          </Link>
        </div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">Deliverables</h1>
        <p className="text-muted-foreground mt-2">Download files and documentation for {project.project_name}.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Project Files</CardTitle>
          <CardDescription>
            All deliverables uploaded by the development team will appear here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {deliverables.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center border rounded-lg border-dashed">
              <div className="rounded-full bg-muted p-4 mb-4">
                <SearchX className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-medium">No deliverables yet</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Files will be uploaded here as the project progresses.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {deliverables.map((file) => (
                <div key={file.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="bg-primary/10 p-3 rounded-lg">
                      <FileIcon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium">{file.title}</h4>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                        <span>{file.version ? `v${file.version}` : 'v1.0'}</span>
                        <span>•</span>
                        <span>{file.file_size ? formatBytes(file.file_size) : 'Unknown size'}</span>
                        <span>•</span>
                        <span>{new Date(file.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <a href={file.file_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm">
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
    </div>
  );
}
