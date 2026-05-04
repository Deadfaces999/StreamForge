'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Avatar } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { RealtimeChannel } from '@supabase/supabase-js';


interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  text: string;
  timestamp: string;
}

interface PartyChatProps {
  partyId: string;
  currentUserId: string;
  currentUsername: string;
  currentDisplayName: string;
  currentAvatarUrl: string | null;
  disabled?: boolean;
}

export function PartyChat({
  partyId,
  currentUserId,
  currentUsername,
  currentDisplayName,
  currentAvatarUrl,
  disabled,
}: PartyChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const channelRef = useRef<RealtimeChannel | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Stable ref for currentUserId so the broadcast handler closure doesn't go stale
  const currentUserIdRef = useRef(currentUserId);
  useEffect(() => {
    currentUserIdRef.current = currentUserId;
  }, [currentUserId]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    const supabase = createClient();
    const chatChannel = supabase.channel(`party-chat-${partyId}`);

    chatChannel
      .on('broadcast', { event: 'chat_message' }, ({ payload }) => {
        const msg = payload as ChatMessage;
        // Skip own messages — added optimistically in sendMessage
        if (msg.userId === currentUserIdRef.current) return;
        setMessages((prev) => [...prev.slice(-99), msg]); // keep last 100
      })
      .subscribe();

    channelRef.current = chatChannel;

    return () => {
      chatChannel.unsubscribe();
      channelRef.current = null;
    };
  }, [partyId]);

  const sendMessage = useCallback(async () => {
    if (!inputText.trim() || !channelRef.current) return;

    const message: ChatMessage = {
      id: `${Date.now()}-${currentUserId}`,
      userId: currentUserId,
      username: currentUsername,
      displayName: currentDisplayName,
      avatarUrl: currentAvatarUrl,
      text: inputText.trim(),
      timestamp: new Date().toISOString(),
    };

    await channelRef.current.send({
      type: 'broadcast',
      event: 'chat_message',
      payload: message,
    });

    // Optimistically add own message
    setMessages((prev) => [...prev.slice(-99), message]);
    setInputText('');
  }, [inputText, currentUserId, currentUsername, currentDisplayName, currentAvatarUrl]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full glass rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/10">
        <h3 className="text-sm font-semibold text-white/70">Party Chat</h3>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0">
        {messages.length === 0 && (
          <p className="text-center text-xs text-white/30 py-4">
            No messages yet — say hello! 👋
          </p>
        )}
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isOwn = msg.userId === currentUserId;
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
                className={cn('flex items-start gap-2', isOwn && 'flex-row-reverse')}
              >
                <Avatar
                  src={msg.avatarUrl}
                  fallback={msg.displayName}
                  size="xs"
                  className="shrink-0 mt-0.5"
                />
                <div className={cn('max-w-[75%]', isOwn && 'items-end flex flex-col')}>
                  {!isOwn && (
                    <span className="text-[10px] text-white/40 mb-0.5 ml-1">
                      {msg.displayName}
                    </span>
                  )}
                  <div
                    className={cn(
                      'px-3 py-2 rounded-2xl text-sm',
                      isOwn
                        ? 'bg-electric-purple/30 text-white rounded-tr-sm'
                        : 'bg-white/8 text-white/90 rounded-tl-sm'
                    )}
                  >
                    {msg.text}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-3 py-3 border-t border-white/10">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={disabled ? 'Party has ended' : 'Say something...'}
            maxLength={200}
            aria-label="Chat message"
            disabled={disabled}
            className={cn(
              'flex-1 h-9 px-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm',
              'placeholder:text-white/20 focus:outline-none focus:border-electric-purple/50',
              'transition-colors'
            )}
          />
          <button
            onClick={sendMessage}
            disabled={!inputText.trim() || disabled}
            className={cn(
              'h-9 w-9 rounded-xl flex items-center justify-center transition-colors shrink-0',
              inputText.trim() && !disabled
                ? 'bg-electric-purple text-white hover:bg-[#6a3de8]'
                : 'bg-white/5 text-white/20 cursor-not-allowed'
            )}
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
