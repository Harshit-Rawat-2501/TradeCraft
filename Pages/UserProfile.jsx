import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Star, MapPin, Award, TrendingUp, Sparkles,
  MessageSquare, ArrowLeft
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

import RequestSessionDialog from "../Components/userprofile/RequestSessionDialog.jsx";

export default function UserProfile() {
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const userEmail = params.get('email');

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me().catch(() => null),
  });

  const { data: profileUser, isLoading: userLoading } = useQuery({
    queryKey: ['profileUser', userEmail],
    queryFn: async () => {
        const users = await base44.entities.User.filter({ email: userEmail });
        return users[0];
    },
    enabled: !!userEmail
  });

  const { data: skills = [], isLoading: skillsLoading } = useQuery({
    queryKey: ['userSkills', userEmail],
    queryFn: () => base44.entities.Skill.filter({ user_id: userEmail }),
    enabled: !!userEmail,
  });

  const { data: reviews = [], isLoading: reviewsLoading } = useQuery({
    queryKey: ['userReviews', userEmail],
    queryFn: () => base44.entities.Review.filter({ reviewee_id: userEmail }),
    enabled: !!userEmail,
  });

  const offeredSkills = skills.filter(s => s.type === 'offered');
  const neededSkills = skills.filter(s => s.type === 'needed');

  const isLoading = userLoading || skillsLoading || reviewsLoading;

  if (isLoading) {
      return <div className="p-8">Loading user profile...</div>
  }

  if (!profileUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-500 mb-4">User not found</p>
          <Button onClick={() => navigate(createPageUrl("Explore"))}>
            Back to Explore
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="mb-8 overflow-hidden border-orange-200 shadow-xl">
            <div className="h-32 bg-gradient-to-r from-orange-500 via-purple-600 to-pink-600" />
            <CardContent className="relative pt-16 pb-8 px-8">
              <div className="absolute -top-16 left-8">
                <Avatar className="w-32 h-32 border-4 border-white shadow-xl">
                  <AvatarImage src={profileUser.profile_image} />
                  <AvatarFallback className="bg-gradient-to-br from-orange-400 to-purple-500 text-white font-bold text-4xl">
                    {profileUser.full_name?.charAt(0) || profileUser.email.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </div>

              <div className="ml-44">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                      {profileUser.full_name || 'User'}
                      {profileUser.verified && (
                        <Badge className="bg-blue-100 text-blue-700">
                          <Sparkles className="w-3 h-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                    </h1>
                    <p className="text-gray-600">{profileUser.email}</p>
                    {profileUser.location && (
                      <div className="flex items-center gap-2 text-gray-600 mt-2">
                        <MapPin className="w-4 h-4" />
                        {profileUser.location}
                      </div>
                    )}
                  </div>
                  {currentUser && currentUser.email !== userEmail && (
                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        onClick={() => navigate(`${createPageUrl("Messages")}?user=${userEmail}`)}
                      >
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Message
                      </Button>
                      <RequestSessionDialog 
                        providerId={userEmail}
                        providerName={profileUser.full_name}
                        skills={offeredSkills}
                      />
                    </div>
                  )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-purple-50 rounded-xl">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      <div className="text-2xl font-bold text-gray-900">
                        {profileUser.average_rating > 0 ? profileUser.average_rating.toFixed(1) : '—'}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">Rating</div>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Award className="w-5 h-5 text-blue-600" />
                      <div className="text-2xl font-bold text-gray-900">
                        {profileUser.total_sessions || 0}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">Sessions</div>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                      <div className="text-2xl font-bold text-gray-900">
                        {profileUser.response_rate || 100}%
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">Response Rate</div>
                  </div>
                </div>

                {/* Bio */}
                {profileUser.bio && (
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <p className="text-gray-700">{profileUser.bio}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Skills and Reviews Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Skills Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Skills Offered */}
            <Card className="shadow-lg border-orange-200">
              <CardContent className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-6 h-6 text-orange-600" />
                  Skills Offered ({offeredSkills.length})
                </h2>
                {offeredSkills.length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    {offeredSkills.map((skill) => (
                      <div
                        key={skill.id}
                        className="p-4 bg-gradient-to-br from-orange-50 to-purple-50 border border-orange-100 rounded-xl"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-gray-900">{skill.skill_name}</h3>
                          {skill.hourly_credits && skill.hourly_credits > 1 && (
                            <Badge className="bg-orange-600 text-white">
                              {skill.hourly_credits}cr/hr
                            </Badge>
                          )}
                        </div>
                        <div className="flex gap-2 mb-2">
                          <Badge variant="outline" className="text-xs">
                            {skill.category}
                          </Badge>
                          <Badge className="bg-purple-100 text-purple-700 text-xs">
                            {skill.proficiency}
                          </Badge>
                        </div>
                        {skill.description && (
                          <p className="text-sm text-gray-600 mt-2">{skill.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No skills offered yet</p>
                )}
              </CardContent>
            </Card>

            {/* Skills Needed */}
            {neededSkills.length > 0 && (
              <Card className="shadow-lg border-purple-200">
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-purple-600" />
                    Looking to Learn ({neededSkills.length})
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    {neededSkills.map((skill) => (
                      <Badge
                        key={skill.id}
                        variant="outline"
                        className="px-4 py-2 text-sm border-purple-200"
                      >
                        {skill.skill_name}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Reviews Column */}
          <div>
            <Card className="shadow-lg border-blue-200">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  Reviews ({reviews.length})
                </h2>
                {reviews.length > 0 ? (
                  <div className="space-y-4">
                    {reviews.slice(0, 5).map((review) => (
                      <div key={review.id} className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.overall
                                    ? 'text-yellow-500 fill-yellow-500'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-600">
                            {new Date(review.created_date).toLocaleDateString()}
                          </span>
                        </div>
                        {review.comment && (
                          <p className="text-sm text-gray-700">{review.comment}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No reviews yet</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}