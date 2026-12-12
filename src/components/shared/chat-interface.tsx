'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Paperclip } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase/client';
import { collection, query, orderBy, onSnapshot, addDoc, getDoc, doc } from 'firebase/firestore';

interface Message {
  id: string;
  sender_id: string;
  message: string;
  created_at: string;
  senderName?: string;
  senderRole?: string;
}

export function ChatInterface({ projectId }: { projectId: string }) {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user || !projectId) return;

    const messagesRef = collection(db, 'projects', projectId, 'messages');
    const q = query(messagesRef, orderBy('created_at', 'asc'));

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const items: Message[] = [];
      const senderCache: Record<string, { name?: string; role?: string }> = {};

      for (const d of snapshot.docs) {
        const data = d.data();
        let senderInfo = senderCache[data.sender_id];

        if (!senderInfo && data.sender_id) {
          try {
            const pDoc = await getDoc(doc(db, 'profiles', data.sender_id));
            if (pDoc.exists()) {
              const pData = pDoc.data();
              senderInfo = { name: pData.name, role: pData.role };
              senderCache[data.sender_id] = senderInfo;
            }
          } catch {
            senderInfo = { name: 'User', role: 'member' };
          }
        }

        items.push({
          id: d.id,
          sender_id: data.sender_id,
          message: data.message,
          created_at: data.created_at,
          senderName: data.sender_name || senderInfo?.name,
          senderRole: data.sender_role || senderInfo?.role,
        });
      }

      setMessages(items);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [projectId, user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    const msgText = newMessage.trim();
    setNewMessage('');

    try {
      await addDoc(collection(db, 'projects', projectId, 'messages'), {
        project_id: projectId,
        sender_id: user.id,
        sender_name: profile?.name || user.name || 'User',
        sender_role: profile?.role || 'student',
        message: msgText,
        created_at: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="py-3 px-4 border-b">
        <CardTitle className="text-base font-medium">Project Discussions</CardTitle>
      </CardHeader>

      <CardContent ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
            Loading messages...
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((m) => {
            const isMe = m.sender_id === user?.id;
            return (
              <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium text-muted-foreground">
                    {isMe ? 'You' : m.senderName || 'Team Member'}
                  </span>
                  {m.senderRole && (
                    <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground capitalize">
                      {m.senderRole.replace('_', ' ')}
                    </span>
                  )}
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div
                  className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${
                    isMe
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-foreground'
                  }`}
                >
                  {m.message}
                </div>
              </div>
            );
          })
        )}
      </CardContent>

      <CardFooter className="p-3 border-t">
        <form onSubmit={handleSendMessage} className="flex w-full gap-2">
          <Button type="button" variant="ghost" size="icon" className="shrink-0 text-muted-foreground">
            <Paperclip className="h-4 w-4" />
          </Button>
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            className="flex-1"
          />
          <Button type="submit" size="icon" disabled={!newMessage.trim()} className="shrink-0">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
