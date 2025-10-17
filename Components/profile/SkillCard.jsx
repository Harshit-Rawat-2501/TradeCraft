import React from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2, Award } from "lucide-react";
import { motion } from "framer-motion";

const proficiencyColors = {
  beginner: "bg-blue-100 text-blue-700 border-blue-200",
  intermediate: "bg-green-100 text-green-700 border-green-200",
  advanced: "bg-orange-100 text-orange-700 border-orange-200",
  expert: "bg-purple-100 text-purple-700 border-purple-200"
};

export default function SkillCard({ skill }) {
  const queryClient = useQueryClient();

  const deleteSkillMutation = useMutation({
    mutationFn: (id) => base44.entities.Skill.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSkills'] });
    },
  });

  const proficiencyClass = proficiencyColors[skill.proficiency] || proficiencyColors.beginner;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-all duration-200"
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-bold text-gray-900">{skill.skill_name}</h3>
            <Badge variant="outline" className="text-xs">
              {skill.category}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={proficiencyClass}>
              <Award className="w-3 h-3 mr-1" />
              {skill.proficiency}
            </Badge>
            {skill.type === 'offered' && (
              <Badge className="bg-orange-100 text-orange-700">
                {(skill.hourly_credits || 1)}cr/hr
              </Badge>
            )}
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => deleteSkillMutation.mutate(skill.id)}
          className="text-gray-400 hover:text-red-500"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      {skill.description && (
        <p className="text-sm text-gray-600">{skill.description}</p>
      )}
    </motion.div>
  );
}


