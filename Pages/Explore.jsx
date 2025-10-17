
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, Star, MapPin, Filter, TrendingUp, Sparkles,
  Users, Award, Compass
} from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Explore() {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("rating");

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me().catch(() => null),
  });

  const { data: allUsers = [], isLoading: usersLoading } = useQuery({
    queryKey: ['allUsers'],
    queryFn: () => base44.entities.User.list(),
  });

  const { data: allSkills = [], isLoading: skillsLoading } = useQuery({
    queryKey: ['allSkills'],
    queryFn: () => base44.entities.Skill.filter({ type: 'offered' }),
  });

  // Create enriched user profiles with their skills
  const userProfiles = allUsers
    .filter(u => u.email !== currentUser?.email)
    .map(user => {
      const userSkills = allSkills.filter(s => s.user_id === user.email);
      return { ...user, offeredSkills: userSkills };
    });

  // Filter and sort users
  const filteredUsers = userProfiles
    .filter(user => {
      // Search filter
      const matchesSearch = !searchQuery || 
        user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.offeredSkills.some(s => s.skill_name.toLowerCase().includes(searchQuery.toLowerCase()));

      // Category filter
      const matchesCategory = categoryFilter === "all" || 
        user.offeredSkills.some(s => s.category === categoryFilter);

      return matchesSearch && matchesCategory && user.offeredSkills.length > 0;
    })
    .sort((a, b) => {
      if (sortBy === "rating") return (b.average_rating || 0) - (a.average_rating || 0);
      if (sortBy === "sessions") return (b.total_sessions || 0) - (a.total_sessions || 0);
      if (sortBy === "skills") return b.offeredSkills.length - a.offeredSkills.length;
      return 0;
    });

  const categories = [
    "Technology", "Design", "Business", "Languages", "Music",
    "Arts & Crafts", "Cooking", "Fitness", "Writing", "Marketing",
    "Photography", "Other"
  ];
  
  const isLoading = usersLoading || skillsLoading;

  return (
    <div className="min-h-screen p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Compass className="w-10 h-10 text-orange-600" />
            Explore Skills
          </h1>
          <p className="text-gray-600 text-lg">
            Discover talented people ready to exchange skills
          </p>
        </motion.div>

        {/* Search and Filters */}
        <div className="grid md:grid-cols-12 gap-4 mb-8">
          <div className="md:col-span-6 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search by name, skill, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 text-lg border-orange-200 focus:border-orange-500"
            />
          </div>

          <div className="md:col-span-3">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-12 border-orange-200">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-3">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="h-12 border-orange-200">
                <TrendingUp className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rating">Highest Rated</SelectItem>
                <SelectItem value="sessions">Most Sessions</SelectItem>
                <SelectItem value="skills">Most Skills</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Found <span className="font-semibold text-orange-600">{filteredUsers.length}</span> skilled members
          </p>
        </div>

        {/* User Cards */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-32 bg-gray-200 rounded-lg mb-4" />
                  <div className="h-4 bg-gray-200 rounded mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredUsers.length > 0 ? (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredUsers.map((profile, index) => (
                <motion.div
                  key={profile.email}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link to={`${createPageUrl("UserProfile")}?email=${profile.email}`}>
                    <Card className="group hover:shadow-2xl transition-all duration-300 border-orange-100 hover:border-orange-300 h-full">
                      <CardContent className="p-6">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="w-16 h-16 border-2 border-orange-200 group-hover:border-orange-400 transition-colors">
                              <AvatarImage src={profile.profile_image} />
                              <AvatarFallback className="bg-gradient-to-br from-orange-400 to-purple-500 text-white font-bold text-xl">
                                {profile.full_name?.charAt(0) || profile.email.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h3 className="font-bold text-lg text-gray-900 group-hover:text-orange-600 transition-colors">
                                {profile.full_name || 'User'}
                              </h3>
                              {profile.location && (
                                <div className="flex items-center gap-1 text-sm text-gray-500">
                                  <MapPin className="w-3 h-3" />
                                  {profile.location}
                                </div>
                              )}
                            </div>
                          </div>
                          {profile.verified && (
                            <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                              <Sparkles className="w-3 h-3 mr-1" />
                              Verified
                            </Badge>
                          )}
                        </div>

                        {/* Stats */}
                        <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-100">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="font-semibold text-gray-900">
                              {profile.average_rating > 0 ? profile.average_rating.toFixed(1) : 'New'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-gray-600">
                            <Award className="w-4 h-4" />
                            <span className="text-sm">{profile.total_sessions || 0} sessions</span>
                          </div>
                        </div>

                        {/* Skills Offered */}
                        <div className="mb-3">
                          <div className="text-sm font-semibold text-gray-700 mb-2">
                            Offers ({profile.offeredSkills.length})
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {profile.offeredSkills.slice(0, 3).map((skill) => (
                              <Badge 
                                key={skill.id}
                                className="bg-gradient-to-r from-orange-100 to-purple-100 text-orange-700 border-orange-200"
                              >
                                {skill.skill_name}
                              </Badge>
                            ))}
                            {profile.offeredSkills.length > 3 && (
                              <Badge variant="outline">
                                +{profile.offeredSkills.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        {/* Bio Preview */}
                        {profile.bio && (
                          <p className="text-sm text-gray-600 mt-4 line-clamp-2">
                            {profile.bio}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="text-center py-16">
            <Users className="w-20 h-20 mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No matches found
            </h3>
            <p className="text-gray-500 mb-6">
              Try adjusting your search or filters
            </p>
            <Button
              onClick={() => {
                setSearchQuery("");
                setCategoryFilter("all");
              }}
              variant="outline"
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
