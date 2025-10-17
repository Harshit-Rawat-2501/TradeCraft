import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Star, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function ReviewDialog({ session, revieweeId, revieweeName, currentUserEmail }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const [ratings, setRatings] = useState({
    teaching_quality: 0,
    communication: 0,
    punctuality: 0,
    overall: 0
  });
  const [comment, setComment] = useState("");

  const { data: existingReview } = useQuery({
    queryKey: ['review', session.id, currentUserEmail],
    queryFn: async () => {
      if (!currentUserEmail) return null;
      const reviews = await base44.entities.Review.filter({
        session_id: session.id,
        reviewer_id: currentUserEmail
      });
      return reviews[0] || null;
    },
    enabled: !!currentUserEmail,
  });

  const submitReviewMutation = useMutation({
    mutationFn: async (data) => {
      await base44.entities.Review.create({
        session_id: session.id,
        reviewer_id: currentUserEmail,
        reviewee_id: revieweeId,
        ...data
      });
    },
    onSuccess: async () => {
      // Update reviewee's average rating
      const allReviews = await base44.entities.Review.filter({ 
        reviewee_id: revieweeId 
      });
      const avgRating = allReviews.reduce((sum, r) => sum + r.overall, 0) / allReviews.length;
      
      const revieweeUsers = await base44.entities.User.filter({email: revieweeId});
      const revieweeUser = revieweeUsers[0];

      if (revieweeUser) {
        // We cannot update other users directly. This part needs a backend function for atomicity.
        // For the demo, this will be a limitation.
      }
      queryClient.invalidateQueries({ queryKey: ['review', session.id, currentUserEmail] });
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      setSuccess(true);
      setTimeout(() => setOpen(false), 2000);
    },
  });

  const StarRating = ({ value, onChange, label }) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="transition-transform hover:scale-110"
          >
            <Star
              className={`w-8 h-8 ${
                star <= value
                  ? 'text-yellow-500 fill-yellow-500'
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    submitReviewMutation.mutate({
      ...ratings,
      comment
    });
  };

  if (existingReview) {
    return (
      <Badge className="bg-green-100 text-green-700">
        <CheckCircle2 className="w-3 h-3 mr-1" />
        Reviewed
      </Badge>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="border-orange-300">
          <Star className="w-4 h-4 mr-1" />
          Leave Review
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Review Session with {revieweeName}</DialogTitle>
        </DialogHeader>

        {success ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-12 h-12 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Review Submitted!</h3>
            <p className="text-gray-600">
              Thank you for your feedback.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <StarRating
              label="Teaching Quality"
              value={ratings.teaching_quality}
              onChange={(value) => setRatings({ ...ratings, teaching_quality: value })}
            />
            <StarRating
              label="Communication"
              value={ratings.communication}
              onChange={(value) => setRatings({ ...ratings, communication: value })}
            />
            <StarRating
              label="Punctuality"
              value={ratings.punctuality}
              onChange={(value) => setRatings({ ...ratings, punctuality: value })}
            />
            <StarRating
              label="Overall Experience *"
              value={ratings.overall}
              onChange={(value) => setRatings({ ...ratings, overall: value })}
            />

            <div>
              <Label>General Feedback</Label>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience..."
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
                disabled={submitReviewMutation.isLoading || ratings.overall === 0}
              >
                {submitReviewMutation.isLoading ? 'Submitting...' : 'Submit Review'}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}