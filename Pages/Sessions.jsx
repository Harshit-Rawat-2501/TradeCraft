
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Calendar, Clock, MapPin, Video, MessageSquare,
  CheckCircle2, XCircle, MoreHorizontal
} from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import ReviewDialog from "../Components/sessions/ReviewDialog.jsx";

export default function Sessions() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("all");

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['userSessions', user?.email],
    queryFn: async () => {
      if (!user) return [];
      const [requested, provided] = await Promise.all([
        base44.entities.Session.filter({ requester_id: user.email }),
        base44.entities.Session.filter({ provider_id: user.email }),
      ]);
      return [...requested, ...provided].sort((a, b) => 
        new Date(b.created_date) - new Date(a.created_date)
      );
    },
    enabled: !!user,
  });

  const { data: allUsers = [] } = useQuery({
    queryKey: ['allUsers'],
    queryFn: () => base44.entities.User.list(),
  });

  const updateSessionMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Session.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSessions'] });
    },
  });

  const handleAccept = (session) => {
    updateSessionMutation.mutate({ id: session.id, data: { status: 'accepted' } });
  };

  const handleDecline = (session) => {
    updateSessionMutation.mutate({ id: session.id, data: { status: 'declined' } });
  };

  const handleComplete = async (session) => {
    await base44.entities.Transaction.create({
      from_user_id: session.requester_id,
      to_user_id: session.provider_id,
      amount: session.credits_amount,
      type: 'session_payment',
      session_id: session.id,
      description: `Payment for ${session.skill_name} session`
    });

    const requester = allUsers.find(u => u.email === session.requester_id);
    const provider = allUsers.find(u => u.email === session.provider_id);
    
    // This is a simplification. In a real app, you'd use a backend transaction.
    // Here we update each user, which could fail halfway.
    if (requester) {
        // Can't update other users, so we can't subtract credits.
        // The current user might be the requester or provider.
        if (user.email === requester.email) {
            await base44.auth.updateMe({ credits: (requester.credits || 0) - session.credits_amount });
        }
    }
    // We can't update other users. This needs a backend function. For now, only the current user's credits can be updated.
    
    await updateSessionMutation.mutateAsync({ 
      id: session.id, 
      data: { status: 'completed' } 
    });
    
    queryClient.invalidateQueries({ queryKey: ['currentUser'] });
    queryClient.invalidateQueries({ queryKey: ['allUsers']});
  };

  const getOtherUser = (session) => {
    const otherEmail = session.requester_id === user?.email 
      ? session.provider_id 
      : session.requester_id;
    return allUsers.find(u => u.email === otherEmail);
  };

  const tabs = ["all", "pending", "upcoming", "completed", "archived"];
  const filteredSessions = sessions.filter(session => {
    if (activeTab === "all") return true;
    if (activeTab === "pending") return session.status === "pending";
    if (activeTab === "upcoming") return session.status === "accepted";
    if (activeTab === "completed") return session.status === "completed";
    if (activeTab === "archived") return ["declined", "cancelled"].includes(session.status);
    return true;
  });

  const sessionTypeIcons = {
    video: <Video className="w-4 h-4" />,
    'in-person': <MapPin className="w-4 h-4" />,
    chat: <MessageSquare className="w-4 h-4" />
  };

  return (
    <div className="min-h-screen p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Calendar className="w-10 h-10 text-orange-600" />
            My Sessions
          </h1>
          <p className="text-gray-600 text-lg">
            Manage your skill exchange sessions
          </p>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white border border-orange-200">
            {tabs.map(tab => (
              <TabsTrigger key={tab} value={tab}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {sessions.filter(s => {
                    if (tab === "pending") return s.status === "pending";
                    if (tab === "upcoming") return s.status === "accepted";
                    return false;
                }).length > 0 && (
                  <Badge className="ml-2 bg-orange-600">
                    {sessions.filter(s => {
                        if (tab === "pending") return s.status === "pending";
                        if (tab === "upcoming") return s.status === "accepted";
                        return false;
                    }).length}
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeTab} className="space-y-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6 h-36 bg-gray-100 rounded-lg" />
                  </Card>
                ))}
              </div>
            ) : filteredSessions.length > 0 ? (
              <AnimatePresence>
                {filteredSessions.map((session) => {
                  const otherUser = getOtherUser(session);
                  const isProvider = session.provider_id === user?.email;
                  const isPending = session.status === 'pending';
                  const isAccepted = session.status === 'accepted';
                  const isCompleted = session.status === 'completed';

                  return (
                    <motion.div
                      key={session.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                    >
                      <Card className="hover:shadow-lg transition-all duration-200 border-orange-100">
                        <CardContent className="p-6">
                          <div className="flex flex-col md:flex-row justify-between items-start">
                            <div className="flex items-start gap-4 flex-1">
                              <Link to={`${createPageUrl("UserProfile")}?email=${otherUser?.email}`}>
                                <Avatar className="w-14 h-14 border-2 border-orange-200 hover:border-orange-400 transition-colors">
                                  <AvatarImage src={otherUser?.profile_image} />
                                  <AvatarFallback className="bg-gradient-to-br from-orange-400 to-purple-500 text-white font-bold">
                                    {otherUser?.full_name?.charAt(0) || otherUser?.email.charAt(0)}
                                  </AvatarFallback>
                                </Avatar>
                              </Link>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                  <h3 className="text-xl font-bold text-gray-900">
                                    {session.skill_name}
                                  </h3>
                                  <Badge className={
                                    isPending ? "bg-yellow-100 text-yellow-700" :
                                    isAccepted ? "bg-green-100 text-green-700" :
                                    isCompleted ? "bg-blue-100 text-blue-700" :
                                    "bg-gray-100 text-gray-700"
                                  }>
                                    {session.status}
                                  </Badge>
                                  <Badge variant="outline" className="flex items-center gap-1">
                                    {sessionTypeIcons[session.session_type]}
                                    {session.session_type}
                                  </Badge>
                                </div>
                                <p className="text-gray-600 mb-3">
                                  {isProvider ? 'Teaching' : 'Learning from'}{' '}
                                  <Link 
                                    to={`${createPageUrl("UserProfile")}?email=${otherUser?.email}`}
                                    className="font-semibold text-orange-600 hover:text-orange-700"
                                  >
                                    {otherUser?.full_name || otherUser?.email}
                                  </Link>
                                </p>

                                <div className="grid md:grid-cols-3 gap-3 text-sm mb-3">
                                  {session.scheduled_date && (
                                    <div className="flex items-center gap-2 text-gray-600">
                                      <Clock className="w-4 h-4 text-orange-500" />
                                      {format(new Date(session.scheduled_date), "MMM d, yyyy 'at' h:mm a")}
                                    </div>
                                  )}
                                  <div className="flex items-center gap-2 text-gray-600">
                                    <span className="font-medium">Duration:</span>
                                    {session.duration_hours}hr
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold text-orange-600">
                                      {session.credits_amount} credits
                                    </span>
                                  </div>
                                </div>

                                {session.message && (
                                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-700">{session.message}</p>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 mt-4 md:mt-0 self-start">
                              {isPending && isProvider && (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={() => handleAccept(session)}
                                    className="bg-green-600 hover:bg-green-700 text-white"
                                  >
                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                    Accept
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleDecline(session)}
                                    className="border-red-300 text-red-600 hover:bg-red-50"
                                  >
                                    <XCircle className="w-4 h-4 mr-1" />
                                    Decline
                                  </Button>
                                </>
                              )}
                              
                              {isAccepted && (
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button size="sm" variant="outline">
                                      <MoreHorizontal className="w-4 h-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent>
                                    <DropdownMenuItem onClick={() => handleComplete(session)}>
                                      <CheckCircle2 className="w-4 h-4 mr-2" />
                                      Mark as Completed
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              )}

                              {isCompleted && (
                                <ReviewDialog 
                                  session={session}
                                  revieweeId={isProvider ? session.requester_id : session.provider_id}
                                  revieweeName={otherUser?.full_name}
                                  currentUserEmail={user?.email}
                                />
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            ) : (
              <div className="text-center py-16">
                <Calendar className="w-20 h-20 mx-auto text-gray-300 mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  No {activeTab === "all" ? "" : activeTab} sessions
                </h3>
                <p className="text-gray-500 mb-6">
                  Start exploring skills to schedule your first session!
                </p>
                <Link to={createPageUrl("Explore")}>
                  <Button className="bg-gradient-to-r from-orange-500 to-purple-600 text-white">
                    Explore Skills
                  </Button>
                </Link>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
