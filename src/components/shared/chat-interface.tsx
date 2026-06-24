'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Paperclip } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { createClient } from '@/lib/supabase/client';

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
  const supabase = createClient();

  useEffect(() => {
    if (!user) return;

    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*, profiles(name, role)')
        .eq('project_id', projectId)
        .order('created_at', { ascending: true });

      if (!error && data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const formatted = data.map((msg: any) => ({
          id: msg.id,
          sender_id: msg.sender_id,
          message: msg.message,
          created_at: msg.created_at,
          senderName: msg.profiles?.name,
          senderRole: msg.profiles?.role,
        }));
        setMessages(formatted);
      }
      setLoading(false);
    };

    fetchMessages();

    // Subscribe to new messages
    const channel = supabase
      .channel(`chat_${projectId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `project_id=eq.${projectId}`,
        },
        async (payload) => {
          // Fetch sender info for the new message
          const { data } = await supabase
            .from('profiles')
            .select('name, role')
            .eq('id', payload.new.sender_id)
            .single();

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const profileData = data as any;

          const newMsg: Message = {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ...(payload.new as any),
            senderName: profileData?.name,
            senderRole: profileData?.role,
          };
          
          setMessages((prev) => {
            // Check if we already have it (optimistic update)
            if (prev.some((m) => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [projectId, user, supabase]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;
    
    const msgText = newMessage.trim();
    setNewMessage('');
    
    const tempId = crypto.randomUUID();
    
    // Optimistic update
    const optimisticMessage: Message = {
      id: tempId,
      sender_id: user.id,
      message: msgText,
      created_at: new Date().toISOString(),
      senderName: profile?.name || 'You',
      senderRole: profile?.role,
    };
    
    setMessages((prev) => [...prev, optimisticMessage]);
    
    const { data, error } = await supabase
      .from('messages')
      .insert({
        project_id: projectId,
        sender_id: user.id,
        message: msgText,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any)
      .select('id, created_at')
      .single();
      
    if (error) {
      // Revert optimistic update on failure
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
    } else if (data) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const responseData = data as any;
      // Update temp id with real id
      setMessages((prev) => 
        prev.map((m) => m.id === tempId ? { ...m, id: responseData.id, created_at: responseData.created_at } : m)
      );
    }
  };

  if (loading) {
    return <Card className="flex flex-col h-[600px] animate-pulse items-center justify-center"><p>Loading messages...</p></Card>;
  }

  return (
    <Card className="flex flex-col h-[600px]">
      <CardHeader className="border-b">
        <CardTitle>Project Messages</CardTitle>
      </CardHeader>
      <CardContent ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            No messages yet. Say hello!
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender_id === user?.id;
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium text-muted-foreground">
                    {msg.senderName || 'Team'} {msg.senderRole && `(${msg.senderRole.replace('_', ' ')})`}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div 
                  className={`px-4 py-2 rounded-2xl max-w-[80%] ${
                    isMe 
                      ? 'bg-primary text-primary-foreground rounded-tr-none' 
                      : 'bg-muted text-foreground rounded-tl-none'
                  }`}
                >
                  <p className="text-sm break-words whitespace-pre-wrap">{msg.message}</p>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
      <CardFooter className="border-t p-4">
        <form onSubmit={handleSend} className="flex w-full gap-2">
          <Button type="button" variant="outline" size="icon" className="shrink-0" disabled title="Attachments coming soon">
            <Paperclip className="h-4 w-4" />
          </Button>
          <Input 
            placeholder="Type your message..." 
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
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
