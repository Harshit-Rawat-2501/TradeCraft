
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import {
  User, MapPin, Upload, Star,
  Award, TrendingUp, Sparkles
} from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";

import SkillCard from "../Components/profile/SkillCard";
import AddSkillDialog from "../Components/profile/AddSkillDialog.jsx";

export default function Profile() {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState({});

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me().catch(() => null),
  });

  const { data: skills = [], isLoading: skillsLoading } = useQuery({
    queryKey: ['userSkills', user?.email],
    queryFn: () => base44.entities.Skill.filter({ user_id: user.email }),
    enabled: !!user,
  });

  const updateProfileMutation = useMutation({
    mutationFn: (data) => base44.auth.updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      setIsEditing(false);
    },
  });

  const uploadImageMutation = useMutation({
    mutationFn: async (file) => {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      return file_url;
    },
    onSuccess: (file_url) => {
      updateProfileMutation.mutate({ profile_image: file_url });
    },
  });

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      uploadImageMutation.mutate(file);
    }
  };

  const handleSaveProfile = () => {
    updateProfileMutation.mutate(editedData);
  };

  const offeredSkills = skills.filter(s => s.type === 'offered');
  const neededSkills = skills.filter(s => s.type === 'needed');
  
  const isLoading = userLoading || skillsLoading;

  if (isLoading) {
    return <div>Loading profile...</div>
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Please sign in to view your profile</p>
          <Button onClick={() => base44.auth.redirectToLogin(createPageUrl("Profile"))}>
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Profile Header Card */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="mb-8 overflow-hidden border-orange-200 shadow-xl">
            <div className="h-32 bg-gradient-to-r from-orange-500 via-purple-600 to-pink-600" />
            <CardContent className="relative pt-16 pb-8 px-8">
              {/* Avatar */}
              <div className="absolute -top-16 left-8">
                <div className="relative group">
                  <Avatar className="w-32 h-32 border-4 border-white shadow-xl">
                    <AvatarImage src={user.profile_image} />
                    <AvatarFallback className="bg-gradient-to-br from-orange-400 to-purple-500 text-white font-bold text-4xl">
                      {user.full_name?.charAt(0) || user.email.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-full">
                    <Upload className="w-8 h-8 text-white" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Profile Info */}
              <div className="ml-44">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                      {user.full_name || 'Your Name'}
                    </h1>
                    <p className="text-gray-600">{user.email}</p>
                    {user.location && (
                      <div className="flex items-center gap-2 text-gray-600 mt-2">
                        <MapPin className="w-4 h-4" />
                        {user.location}
                      </div>
                    )}
                  </div>
                  <Button
                    onClick={() => {
                      if (isEditing) {
                        handleSaveProfile();
                      } else {
                        setEditedData(user);
                        setIsEditing(true);
                      }
                    }}
                    className="bg-gradient-to-r from-orange-500 to-purple-600 text-white"
                  >
                    {isEditing ? 'Save Profile' : 'Edit Profile'}
                  </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-purple-50 rounded-xl">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      <div className="text-2xl font-bold text-gray-900">
                        {user.average_rating > 0 ? user.average_rating.toFixed(1) : '—'}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">Rating</div>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Award className="w-5 h-5 text-blue-600" />
                      <div className="text-2xl font-bold text-gray-900">
                        {user.total_sessions || 0}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">Sessions</div>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                      <div className="text-2xl font-bold text-gray-900">
                        {offeredSkills.length}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">Skills Offered</div>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Sparkles className="w-5 h-5 text-purple-600" />
                      <div className="text-2xl font-bold text-gray-900">
                        {user.credits || 0}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">Credits</div>
                  </div>
                </div>

                {/* Bio */}
                {isEditing ? (
                  <div className="space-y-4">
                     <div>
                      <Label htmlFor="fullname">Full Name</Label>
                      <Input
                        id="fullname"
                        value={editedData.full_name || ''}
                        onChange={(e) => setEditedData({ ...editedData, full_name: e.target.value })}
                        placeholder="Your full name"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={editedData.bio || ''}
                        onChange={(e) => setEditedData({ ...editedData, bio: e.target.value })}
                        placeholder="Tell others about yourself..."
                        className="mt-1"
                        rows={3}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="location">Location</Label>
                        <Input
                          id="location"
                          value={editedData.location || ''}
                          onChange={(e) => setEditedData({ ...editedData, location: e.target.value })}
                          placeholder="City, Country"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="timezone">Timezone</Label>
                        <Input
                          id="timezone"
                          value={editedData.timezone || ''}
                          onChange={(e) => setEditedData({ ...editedData, timezone: e.target.value })}
                          placeholder="e.g. America/New_York"
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    {user.bio ? (
                      <p className="text-gray-700">{user.bio}</p>
                    ) : (
                      <p className="text-gray-400 italic">No bio yet. Click Edit Profile to add one!</p>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Skills Section */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Skills Offered */}
          <Card className="shadow-lg border-orange-200">
            <CardHeader className="border-b border-orange-100">
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-6 h-6 text-orange-600" />
                  Skills I Offer
                </CardTitle>
                <AddSkillDialog type="offered" userId={user.email} />
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {offeredSkills.length > 0 ? (
                <div className="space-y-4">
                  {offeredSkills.map((skill) => (
                    <SkillCard key={skill.id} skill={skill} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <TrendingUp className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500 mb-4">No skills offered yet</p>
                  <AddSkillDialog type="offered" userId={user.email} trigger={
                    <Button variant="outline">Add Your First Skill</Button>
                  } />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Skills Needed */}
          <Card className="shadow-lg border-purple-200">
            <CardHeader className="border-b border-purple-100">
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-purple-600" />
                  Skills I Need
                </CardTitle>
                <AddSkillDialog type="needed" userId={user.email} />
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {neededSkills.length > 0 ? (
                <div className="space-y-4">
                  {neededSkills.map((skill) => (
                    <SkillCard key={skill.id} skill={skill} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Sparkles className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500 mb-4">No skills needed yet</p>
                  <AddSkillDialog type="needed" userId={user.email} trigger={
                    <Button variant="outline">Add Skills You Want to Learn</Button>
                  } />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
