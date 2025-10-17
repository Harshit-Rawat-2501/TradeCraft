import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  ArrowRight, Star, Users, Zap, Shield, TrendingUp,
  Sparkles, CheckCircle2, MessageSquare, Calendar
} from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Home() {
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me().catch(() => null),
  });

  const { data: stats } = useQuery({
    queryKey: ['platformStats'],
    queryFn: async () => {
      const [users, sessions, skills] = await Promise.all([
        base44.entities.User.list(),
        base44.entities.Session.filter({ status: 'completed' }),
        base44.entities.Skill.list(),
      ]);
      return {
        users: users.length,
        sessions: sessions.length,
        skills: skills.length,
      };
    },
  });

  const features = [
    {
      icon: TrendingUp,
      title: "Smart Matching",
      description: "AI-powered algorithm finds perfect skill exchange partners",
      color: "from-orange-500 to-red-500"
    },
    {
      icon: Zap,
      title: "Credit System",
      description: "Fair exchange with skill credits and multipliers",
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: Shield,
      title: "Trust & Safety",
      description: "Two-way reviews and reputation scoring",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: Users,
      title: "Community",
      description: "Join thousands learning and teaching together",
      color: "from-green-500 to-emerald-500"
    }
  ];

  const steps = [
    { icon: Users, text: "Create your profile with skills offered and needed" },
    { icon: Sparkles, text: "Get matched with complementary skill partners" },
    { icon: Calendar, text: "Schedule and complete skill exchange sessions" },
    { icon: Star, text: "Build reputation through reviews and ratings" }
  ];

  if (user) {
    return <DashboardView user={user} />;
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-500 via-purple-600 to-pink-600 text-white">
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200')] bg-cover bg-center opacity-10" />
        
        <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full mb-6">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">The Future of Learning</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Exchange Skills,
              <br />
              <span className="text-orange-200">Transform Lives</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-orange-100 mb-8 max-w-2xl mx-auto">
              Connect with people to trade expertise. Learn what you need, teach what you know. No money required.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                size="lg"
                onClick={() => base44.auth.redirectToLogin(createPageUrl("Home"))}
                className="bg-white text-purple-600 hover:bg-orange-50 px-8 py-6 text-lg font-semibold shadow-2xl hover:shadow-orange-300/50 transition-all duration-300"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Link to={createPageUrl("Explore")}>
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-transparent border-2 border-white text-white hover:bg-white/10 px-8 py-6 text-lg font-semibold"
                >
                  Explore Skills
                </Button>
              </Link>
            </div>

            {stats && (
              <div className="mt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-center"
                >
                  <div className="text-4xl font-bold mb-1">{stats.users}+</div>
                  <div className="text-orange-200 text-sm">Active Users</div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-center"
                >
                  <div className="text-4xl font-bold mb-1">{stats.skills}+</div>
                  <div className="text-orange-200 text-sm">Skills Listed</div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-center"
                >
                  <div className="text-4xl font-bold mb-1">{stats.sessions}+</div>
                  <div className="text-orange-200 text-sm">Sessions Done</div>
                </motion.div>
              </div>
            )}
          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-orange-50 to-transparent" />
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Why TradeCraft?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              The most advanced platform for peer-to-peer skill exchange
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="group hover:shadow-2xl transition-all duration-300 border-orange-100 hover:-translate-y-2">
                  <CardContent className="p-6">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 bg-gradient-to-br from-orange-50 to-purple-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              Start exchanging skills in four simple steps
            </p>
          </div>

          <div className="space-y-8">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="flex items-start gap-6 bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  {index + 1}
                </div>
                <div className="flex-1 flex items-center gap-4">
                  <step.icon className="w-8 h-8 text-orange-600 flex-shrink-0" />
                  <p className="text-lg text-gray-700">{step.text}</p>
                </div>
                <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0" />
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button
              size="lg"
              onClick={() => base44.auth.redirectToLogin(createPageUrl("Home"))}
              className="bg-gradient-to-r from-orange-500 to-purple-600 text-white px-8 py-6 text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300"
            >
              Join TradeCraft Today
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-purple-600 to-pink-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200')] bg-cover bg-center opacity-10" />
        
        <div className="relative max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Start Learning?
            </h2>
            <p className="text-xl text-purple-100 mb-8">
              Join our community and unlock a world of knowledge exchange
            </p>
            <Button
              size="lg"
              onClick={() => base44.auth.redirectToLogin(createPageUrl("Home"))}
              className="bg-white text-purple-600 hover:bg-orange-50 px-10 py-6 text-lg font-semibold shadow-2xl"
            >
              Create Free Account
              <Sparkles className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

function DashboardView({ user }) {
  const { data: sessions = [] } = useQuery({
    queryKey: ['userSessions', user.email],
    queryFn: async () => {
      const [requested, provided] = await Promise.all([
        base44.entities.Session.filter({ requester_id: user.email }),
        base44.entities.Session.filter({ provider_id: user.email }),
      ]);
      return [...requested, ...provided].sort((a, b) => 
        new Date(b.created_date) - new Date(a.created_date)
      );
    },
  });

  const { data: matches = [] } = useQuery({
    queryKey: ['potentialMatches', user.email],
    queryFn: async () => {
      const [myNeeds, allOffered, allUsers] = await Promise.all([
        base44.entities.Skill.filter({ user_id: user.email, type: 'needed' }),
        base44.entities.Skill.filter({ type: 'offered' }),
        base44.entities.User.list(),
      ]);
      
      const matchedUsers = new Set();
      const potentialMatches = [];
      
      for (const need of myNeeds) {
        for (const offer of allOffered) {
          if (offer.user_id !== user.email && 
              offer.skill_name.toLowerCase().includes(need.skill_name.toLowerCase())) {
            if (!matchedUsers.has(offer.user_id)) {
              matchedUsers.add(offer.user_id);
              const userData = allUsers.find(u => u.email === offer.user_id);
              if (userData) {
                potentialMatches.push({
                  user: userData,
                  skill: offer,
                  matchedNeed: need
                });
              }
            }
          }
        }
      }
      
      return potentialMatches.slice(0, 4);
    },
  });

  const pendingSessions = sessions.filter(s => s.status === 'pending' && s.provider_id === user.email).length;
  const upcomingSessions = sessions.filter(s => s.status === 'accepted').length;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
          Welcome back, {user.full_name || 'there'}! 👋
        </h1>
        <p className="text-gray-600 text-lg">
          Let's continue your learning journey
        </p>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="bg-gradient-to-br from-orange-500 to-red-500 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{upcomingSessions}</div>
            <div className="text-orange-100">Upcoming Sessions</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-pink-500 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <MessageSquare className="w-6 h-6" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{pendingSessions}</div>
            <div className="text-purple-100">Pending Requests</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{matches.length}</div>
            <div className="text-blue-100">New Matches</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-emerald-500 text-white border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Star className="w-6 h-6" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">
              {user.average_rating > 0 ? user.average_rating.toFixed(1) : '—'}
            </div>
            <div className="text-green-100">Your Rating</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Potential Matches */}
        <Card className="shadow-lg border-orange-100">
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Perfect Matches</h2>
              <Link to={createPageUrl("Explore")}>
                <Button variant="outline" size="sm">
                  View All
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            {matches.length > 0 ? (
              <div className="space-y-4">
                {matches.map(({user: matchUser, skill}, index) => (
                  <Link 
                    key={index} 
                    to={`${createPageUrl("UserProfile")}?email=${matchUser.email}`}
                  >
                    <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-orange-50 to-purple-50 rounded-xl hover:shadow-md transition-all duration-200 border border-orange-100">
                      <Avatar className="w-12 h-12">
                         <AvatarImage src={matchUser.profile_image} />
                         <AvatarFallback className="bg-gradient-to-br from-orange-400 to-purple-500 text-white font-bold text-lg">
                           {matchUser.full_name?.charAt(0) || matchUser.email.charAt(0)}
                         </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">
                          {matchUser.full_name || matchUser.email}
                        </div>
                        <div className="text-sm text-gray-600">
                          Teaches {skill.skill_name}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-sm text-orange-600 font-medium">
                          <Star className="w-4 h-4 fill-orange-600" />
                          {matchUser.average_rating > 0 ? matchUser.average_rating.toFixed(1) : 'New'}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Sparkles className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 mb-4">No matches yet</p>
                <Link to={createPageUrl("Profile")}>
                  <Button variant="outline">Add Skills to Get Matched</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Sessions */}
        <Card className="shadow-lg border-purple-100">
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Recent Activity</h2>
              <Link to={createPageUrl("Sessions")}>
                <Button variant="outline" size="sm">
                  All Sessions
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            {sessions.length > 0 ? (
              <div className="space-y-4">
                {sessions.slice(0, 4).map((session) => (
                  <div 
                    key={session.id}
                    className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:border-purple-200 transition-all duration-200"
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      session.status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
                      session.status === 'accepted' ? 'bg-green-100 text-green-600' :
                      session.status === 'completed' ? 'bg-blue-100 text-blue-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">
                        {session.skill_name}
                      </div>
                      <div className="text-sm text-gray-600">
                        {session.status.charAt(0).toUpperCase() + session.status.slice(1)}
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      {session.credits_amount}cr
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 mb-4">No sessions yet</p>
                <Link to={createPageUrl("Explore")}>
                  <Button variant="outline">Find Your First Match</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}