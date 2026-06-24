import { getProjectDetails } from '@/lib/actions/workspace';
import Link from 'next/link';
import { ChatInterface } from '@/components/shared/chat-interface';

export const metadata = {
  title: 'Project Messages | Innovation Labs',
};

export default async function MessagesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data, error } = await getProjectDetails(id);

  if (error || !data) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center text-center">
        <p className="text-destructive">Failed to load project details: {error}</p>
      </div>
    );
  }

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const project = data.project as any;
  /* eslint-enable @typescript-eslint/no-explicit-any */

  return (
    <div className="space-y-8 h-full flex flex-col">
      <div>
        <div className="flex items-center gap-4 mb-2">
          <Link href={`/workspace/projects/${project.id}`} className="text-muted-foreground hover:text-primary transition-colors text-sm">
            ← Back to Project
          </Link>
        </div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">Messages</h1>
        <p className="text-muted-foreground mt-2">Communicate directly with your project team.</p>
      </div>

      <div className="flex-1 min-h-[600px] max-w-4xl w-full">
        <ChatInterface projectId={project.id} />
      </div>
    </div>
  );
}
