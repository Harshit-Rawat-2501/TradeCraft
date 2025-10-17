import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function RequestSessionDialog({ providerId, providerName, skills }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    skill_id: "",
    session_type: "video",
    duration_hours: 1,
    scheduled_date: "",
    message: "",
    location: "",
  });

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const selectedSkill = skills.find(s => s.id === formData.skill_id);

  const calculateCredits = () => {
    if (!selectedSkill) return 0;
    const baseCredits = selectedSkill.hourly_credits || 1;
    const multiplier = 
      formData.session_type === 'in-person' ? 1.2 :
      formData.session_type === 'video' ? 1.0 : 0.7;
    return (baseCredits * formData.duration_hours * multiplier).toFixed(1);
  };

  const requestSessionMutation = useMutation({
    mutationFn: async (data) => {
      const session = await base44.entities.Session.create({
        requester_id: currentUser.email,
        provider_id: providerId,
        skill_id: data.skill_id,
        skill_name: selectedSkill.skill_name,
        session_type: data.session_type,
        duration_hours: parseFloat(data.duration_hours),
        credits_amount: parseFloat(calculateCredits()),
        scheduled_date: data.scheduled_date,
        message: data.message,
        location: data.location,
        status: 'pending'
      });
      return session;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSessions'] });
      setSuccess(true);
      setTimeout(() => {
        setOpen(false);
        setSuccess(false);
        navigate(createPageUrl("Sessions"));
      }, 2000);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (parseFloat(calculateCredits()) > currentUser.credits) {
      alert("You don't have enough credits for this session.");
      return;
    }
    requestSessionMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-orange-500 to-purple-600 text-white">
          <Calendar className="w-4 h-4 mr-2" />
          Request Session
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Request Session with {providerName}</DialogTitle>
        </DialogHeader>

        {success ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-12 h-12 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Request Sent!</h3>
            <p className="text-gray-600">
              You'll be notified when {providerName} responds.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Select Skill *</Label>
              <Select
                value={formData.skill_id}
                onValueChange={(value) => setFormData({ ...formData, skill_id: value })}
                required
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Choose a skill" />
                </SelectTrigger>
                <SelectContent>
                  {skills.map(skill => (
                    <SelectItem key={skill.id} value={skill.id}>
                      {skill.skill_name} ({skill.hourly_credits || 1}cr/hr)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Session Type *</Label>
                <Select
                  value={formData.session_type}
                  onValueChange={(value) => setFormData({ ...formData, session_type: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">Video Call (1.0x)</SelectItem>
                    <SelectItem value="in-person">In Person (1.2x)</SelectItem>
                    <SelectItem value="chat">Chat (0.7x)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Duration (hours) *</Label>
                <Input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={formData.duration_hours}
                  onChange={(e) => setFormData({ ...formData, duration_hours: e.target.value })}
                  className="mt-1"
                  required
                />
              </div>
            </div>

            <div>
              <Label>Preferred Date & Time *</Label>
              <Input
                type="datetime-local"
                value={formData.scheduled_date}
                onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                className="mt-1"
                required
              />
            </div>

            {formData.session_type === 'in-person' && (
              <div>
                <Label>Meeting Location</Label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., Coffee Shop, Library"
                  className="mt-1"
                />
              </div>
            )}

            <div>
              <Label>Message</Label>
              <Textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Introduce yourself and explain what you'd like to learn..."
                className="mt-1"
                rows={3}
              />
            </div>

            {selectedSkill && (
              <div className="p-4 bg-gradient-to-r from-orange-50 to-purple-50 rounded-lg border border-orange-200">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Total Credits:</span>
                  <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-purple-600">
                    {calculateCredits()} credits
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Your balance: {currentUser?.credits || 0} credits
                </p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button 
                type="submit"
                className="bg-gradient-to-r from-orange-500 to-purple-600 text-white"
                disabled={requestSessionMutation.isLoading || !formData.skill_id}
              >
                {requestSessionMutation.isLoading ? 'Sending...' : 'Send Request'}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}