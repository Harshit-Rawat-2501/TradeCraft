import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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
import { Plus } from "lucide-react";

const categories = [
  "Technology", "Design", "Business", "Languages", "Music",
  "Arts & Crafts", "Cooking", "Fitness", "Writing", "Marketing",
  "Photography", "Other"
];

const proficiencyLevels = ["beginner", "intermediate", "advanced", "expert"];

export default function AddSkillDialog({ type, userId, trigger }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    skill_name: "",
    category: "Technology",
    proficiency: "intermediate",
    description: "",
    hourly_credits: 1,
  });

  const addSkillMutation = useMutation({
    mutationFn: (data) => base44.entities.Skill.create({
      ...data,
      user_id: userId,
      type: type
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSkills', userId] });
      setOpen(false);
      setFormData({
        skill_name: "",
        category: "Technology",
        proficiency: "intermediate",
        description: "",
        hourly_credits: 1,
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addSkillMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button size="sm" className="bg-gradient-to-r from-orange-500 to-purple-600 text-white">
            <Plus className="w-4 h-4 mr-2" />
            Add Skill
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            Add {type === 'offered' ? 'Skill You Offer' : 'Skill You Need'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="skill_name">Skill Name *</Label>
            <Input
              id="skill_name"
              value={formData.skill_name}
              onChange={(e) => setFormData({ ...formData, skill_name: e.target.value })}
              placeholder="e.g., React Development, Guitar Lessons"
              required
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="category">Category *</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData({ ...formData, category: value })}
            >
              <SelectTrigger id="category" className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="proficiency">Proficiency Level</Label>
            <Select
              value={formData.proficiency}
              onValueChange={(value) => setFormData({ ...formData, proficiency: value })}
            >
              <SelectTrigger id="proficiency" className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {proficiencyLevels.map(level => (
                  <SelectItem key={level} value={level}>
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {type === 'offered' && (
            <div>
              <Label htmlFor="hourly_credits">Credits per Hour</Label>
              <Input
                id="hourly_credits"
                type="number"
                min="0.5"
                step="0.5"
                value={formData.hourly_credits}
                onChange={(e) => setFormData({ ...formData, hourly_credits: parseFloat(e.target.value) })}
                className="mt-1"
              />
              <p className="text-xs text-gray-500 mt-1">
                Higher complexity skills can have higher credit rates
              </p>
            </div>
          )}

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Tell others about this skill..."
              className="mt-1"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button 
              type="submit"
              className="bg-gradient-to-r from-orange-500 to-purple-600 text-white"
              disabled={addSkillMutation.isLoading}
            >
              {addSkillMutation.isLoading ? 'Adding...' : 'Add Skill'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}