import { getGlobalMessages } from '@/lib/actions/workspace-access';
import { requireInternalRole } from '@/lib/auth/helpers';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

export default async function AdminMessagesPage() {
  await requireInternalRole();
  const { data: messages, error } = await getGlobalMessages();

  if (error) {
    return <div className="p-8 text-destructive">Failed to load messages.</div>;
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2 mb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Cross-Project Messages</h2>
          <p className="text-muted-foreground">Recent communications across all your assigned projects.</p>
        </div>
      </div>
      
      {messages.length === 0 ? (
        <Card className="border-dashed bg-muted/30">
          <CardContent className="flex flex-col items-center justify-center py-24 text-center space-y-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <MessageSquare className="h-8 w-8" />
            </div>
            <CardTitle className="text-2xl">Inbox Zero</CardTitle>
            <CardDescription className="max-w-md text-base">
              You have no recent messages in your assigned projects.
            </CardDescription>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {messages.map((msg: any) => (
            <Link key={msg.id} href={`/admin/projects/${msg.project_id}`} className="block">
              <Card className="hover:bg-muted/50 transition-colors">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">{msg.projects?.project_name || 'Project'}</h3>
                      <p className="text-sm text-muted-foreground mb-2">From: {msg.profiles?.name || 'Unknown'}</p>
                      <p className="line-clamp-2 text-foreground/80">{msg.message}</p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">
                      {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true })}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
