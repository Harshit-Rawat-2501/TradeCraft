import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Send, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatRelative } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Messages() {
  const queryClient = useQueryClient();
  const [selectedUserEmail, setSelectedUserEmail] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);

  const params = new URLSearchParams(window.location.search);
  const preselectedUserEmail = params.get('user');

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me().catch(() => null),
  });

  const { data: allUsers = [] } = useQuery({
    queryKey: ['allUsers'],
    queryFn: () => base44.entities.User.list(),
  });

  const { data: messages = [] } = useQuery({
    queryKey: ['allMessages', currentUser?.email],
    queryFn: async () => {
      if (!currentUser) return [];
      const [sent, received] = await Promise.all([
        base44.entities.Message.filter({ sender_id: currentUser.email }),
        base44.entities.Message.filter({ receiver_id: currentUser.email })
      ]);
      return [...sent, ...received].sort((a, b) => new Date(a.created_date) - new Date(b.created_date));
    },
    enabled: !!currentUser,
    refetchInterval: 5000,
  });

  useEffect(() => {
    if (preselectedUserEmail && !selectedUserEmail) {
      setSelectedUserEmail(preselectedUserEmail);
    }
  }, [preselectedUserEmail, selectedUserEmail, allUsers]);

  const markAsReadMutation = useMutation({
    mutationFn: async (messageIds) => {
      for (const id of messageIds) {
        await base44.entities.Message.update(id, { read: true });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allMessages'] });
      queryClient.invalidateQueries({ queryKey: ['unreadMessages'] });
    }
  });

  useEffect(() => {
    if (selectedUserEmail && currentUser) {
      const unreadMessageIds = messages
        .filter(m => m.sender_id === selectedUserEmail && m.receiver_id === currentUser.email && !m.read)
        .map(m => m.id);
      
      if (unreadMessageIds.length > 0) {
        markAsReadMutation.mutate(unreadMessageIds);
      }
    }
  }, [selectedUserEmail, messages, currentUser, markAsReadMutation]);

  const conversationPartners = [...new Set(
    messages.map(m => m.sender_id === currentUser?.email ? m.receiver_id : m.sender_id)
  )];

  if (preselectedUserEmail && !conversationPartners.includes(preselectedUserEmail)) {
    conversationPartners.unshift(preselectedUserEmail);
  }

  const conversationList = conversationPartners.map(email => {
    const user = allUsers.find(u => u.email === email);
    const lastMessage = messages.filter(m => m.sender_id === email || m.receiver_id === email).pop();
    const unreadCount = messages.filter(m => m.sender_id === email && m.receiver_id === currentUser?.email && !m.read).length;
    return { user, lastMessage, unreadCount };
  }).sort((a, b) => {
    if (!a.lastMessage) return 1;
    if (!b.lastMessage) return -1;
    return new Date(b.lastMessage.created_date) - new Date(a.lastMessage.created_date);
  });
  
  const selectedConversationMessages = messages.filter(
    m => (m.sender_id === currentUser?.email && m.receiver_id === selectedUserEmail) ||
         (m.sender_id === selectedUserEmail && m.receiver_id === currentUser?.email)
  );

  const selectedUserInfo = allUsers.find(u => u.email === selectedUserEmail);

  const sendMessageMutation = useMutation({
    mutationFn: (content) => base44.entities.Message.create({
      sender_id: currentUser.email,
      receiver_id: selectedUserEmail,
      content,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allMessages'] });
      setNewMessage("");
    }
  });

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim()) {
      sendMessageMutation.mutate(newMessage);
    }
  };
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selectedConversationMessages]);

  const isMobile = window.innerWidth < 768;

  return (
    <div className="min-h-screen flex flex-col p-6 md:p-8">
      <div className="max-w-7xl mx-auto w-full flex-1">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <MessageSquare className="w-10 h-10 text-orange-600" />
            Messages
          </h1>
          <p className="text-gray-600 text-lg">
            Communicate with your exchange partners
          </p>
        </motion.div>
        
        <Card className="flex-1 flex overflow-hidden border-orange-200 shadow-xl h-[calc(100vh-220px)]">
          {/* Conversation List */}
          <div className={`
            w-full md:w-1/3 border-r border-orange-100 flex flex-col
            ${isMobile && selectedUserEmail ? 'hidden' : 'flex'}
          `}>
            <div className="p-4 border-b border-orange-100">
              <h2 className="text-lg font-semibold text-gray-900">Conversations</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {conversationList.map(({ user, lastMessage, unreadCount }) => (
                <div
                  key={user?.email}
                  onClick={() => setSelectedUserEmail(user?.email)}
                  className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-orange-50 transition-all duration-200 ${
                    selectedUserEmail === user?.email ? 'bg-orange-100' : ''
                  }`}
                >
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={user?.profile_image} />
                    <AvatarFallback className="bg-gradient-to-br from-orange-400 to-purple-500 text-white font-bold">
                      {user?.full_name?.charAt(0) || user?.email.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 overflow-hidden">
                    <div className="flex justify-between items-center">
                      <h3 className="font-semibold text-gray-900 truncate">{user?.full_name || user?.email}</h3>
                      {unreadCount > 0 && <Badge className="bg-red-500">{unreadCount}</Badge>}
                    </div>
                    <p className="text-sm text-gray-600 truncate">
                      {lastMessage?.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Chat Window */}
          <div className={`
            w-full md:w-2/3 flex flex-col
            ${isMobile && !selectedUserEmail ? 'hidden' : 'flex'}
          `}>
            {selectedUserInfo ? (
              <>
                <div className="p-4 border-b border-orange-100 flex items-center gap-3">
                  {isMobile && (
                    <Button variant="ghost" size="icon" onClick={() => setSelectedUserEmail(null)}>
                      <ArrowLeft className="w-5 h-5" />
                    </Button>
                  )}
                  <Link to={`${createPageUrl("UserProfile")}?email=${selectedUserInfo.email}`}>
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={selectedUserInfo.profile_image} />
                      <AvatarFallback>{selectedUserInfo.full_name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                  </Link>
                  <h2 className="font-semibold text-lg text-gray-900">{selectedUserInfo.full_name}</h2>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  <AnimatePresence>
                    {selectedConversationMessages.map(message => (
                      <motion.div
                        key={message.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex items-end gap-2 ${
                          message.sender_id === currentUser?.email ? 'justify-end' : ''
                        }`}
                      >
                        {message.sender_id !== currentUser?.email && (
                          <Avatar className="w-8 h-8 self-end">
                            <AvatarImage src={selectedUserInfo.profile_image} />
                            <AvatarFallback>{selectedUserInfo.full_name?.charAt(0)}</AvatarFallback>
                          </Avatar>
                        )}
                        <div
                          className={`max-w-md p-3 rounded-2xl ${
                            message.sender_id === currentUser?.email
                              ? 'bg-gradient-to-r from-orange-500 to-purple-600 text-white rounded-br-none'
                              : 'bg-gray-100 text-gray-800 rounded-bl-none'
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <p className={`text-xs mt-1 ${
                            message.sender_id === currentUser?.email ? 'text-purple-100/70' : 'text-gray-500'
                          } text-right`}>
                            {formatRelative(new Date(message.created_date), new Date())}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="p-4 border-t border-orange-100 flex items-center gap-3">
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 h-12"
                  />
                  <Button 
                    type="submit" 
                    size="icon" 
                    className="w-12 h-12 bg-gradient-to-r from-orange-500 to-purple-600 text-white rounded-full flex-shrink-0"
                    disabled={sendMessageMutation.isLoading}
                  >
                    <Send className="w-5 h-5" />
                  </Button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-center">
                <div>
                  <MessageSquare className="w-20 h-20 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-xl font-semibold text-gray-700">Select a conversation</h3>
                  <p className="text-gray-500">
                    Or find someone new to talk to in the Explore tab
                  </p>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}