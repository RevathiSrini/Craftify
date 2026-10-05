import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { collection, query, where, getDocs, addDoc, updateDoc, doc, arrayUnion, arrayRemove, runTransaction } from 'firebase/firestore';
import { Star, ThumbsUp, CheckCircle, Image as ImageIcon, Send } from 'lucide-react';
import { Review, Order } from '../types';

interface ReviewSectionProps {
  productId: string;
  onReviewAdded: () => void;
}

export default function ReviewSection({ productId, onReviewAdded }: ReviewSectionProps) {
  const { user, addToast } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isVerified, setIsVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Review Form States
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewImage, setReviewImage] = useState('');
  const [showForm, setShowForm] = useState(false);

  // Fetch reviews and check verification status
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch all reviews for this product
        const reviewsCol = collection(db, 'reviews');
        const q = query(reviewsCol, where('productId', '==', productId));
        const snapshot = await getDocs(q);
        const fetchedReviews: Review[] = [];
        snapshot.forEach((docSnap) => {
          fetchedReviews.push({ id: docSnap.id, ...docSnap.data() } as Review);
        });
        
        // Sort reviews by date descending
        fetchedReviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setReviews(fetchedReviews);

        // Check if user is verified buyer
        if (user) {
          const ordersCol = collection(db, 'orders');
          const ordersQuery = query(
            ordersCol, 
            where('buyerId', '==', user.uid)
          );
          const ordersSnapshot = await getDocs(ordersQuery);
          let verified = false;
          
          ordersSnapshot.forEach((docSnap) => {
            const orderData = docSnap.data() as Order;
            if (orderData.items.some((item) => item.productId === productId)) {
              verified = true;
            }
          });
          setIsVerified(verified);
        } else {
          setIsVerified(false);
        }
      } catch (error) {
        console.error("Error fetching reviews data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [productId, user]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!comment.trim()) {
      addToast("Error", "Review comment cannot be empty.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const newReview: Omit<Review, 'id'> = {
        productId,
        buyerId: user.uid,
        buyerName: user.fullName,
        rating,
        comment,
        image: reviewImage || undefined,
        helpfulVotes: [],
        helpfulCount: 0,
        verifiedPurchase: isVerified,
        createdAt: new Date().toISOString()
      };

      const docRef = await addDoc(collection(db, 'reviews'), newReview);
      
      // Update local reviews list
      setReviews((prev) => [{ id: docRef.id, ...newReview } as Review, ...prev]);
      
      // Update Product statistics inside a transaction to keep it atomic
      const productRef = doc(db, 'products', productId);
      await runTransaction(db, async (transaction) => {
        const prodDoc = await transaction.get(productRef);
        if (prodDoc.exists()) {
          const currentAvg = prodDoc.data().averageRating || 0;
          const currentCount = prodDoc.data().reviewsCount || 0;
          const newCount = currentCount + 1;
          const newAvg = ((currentAvg * currentCount) + rating) / newCount;
          
          transaction.update(productRef, {
            averageRating: Number(newAvg.toFixed(1)),
            reviewsCount: newCount
          });
        }
      });

      setComment('');
      setReviewImage('');
      setRating(5);
      setShowForm(false);
      addToast("Review Posted", "Thank you for sharing your experience!", "success");
      onReviewAdded();
    } catch (error: any) {
      addToast("Error", error.message || "Failed to submit review.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVoteHelpful = async (reviewId: string) => {
    if (!user) {
      addToast("Sign In Required", "You must be signed in to vote on reviews.", "info");
      return;
    }

    const reviewRef = doc(db, 'reviews', reviewId);
    const review = reviews.find((r) => r.id === reviewId);
    if (!review) return;

    const hasVoted = review.helpfulVotes.includes(user.uid);
    const newVotes = hasVoted 
      ? review.helpfulVotes.filter(uid => uid !== user.uid)
      : [...review.helpfulVotes, user.uid];
    
    const newCount = newVotes.length;

    try {
      await updateDoc(reviewRef, {
        helpfulVotes: newVotes,
        helpfulCount: newCount
      });

      // Update Local State
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId
            ? { ...r, helpfulVotes: newVotes, helpfulCount: newCount }
            : r
        )
      );
      
      addToast(
        hasVoted ? "Vote Removed" : "Thanks for voting!", 
        hasVoted ? "You removed your vote." : "Marked review as helpful.", 
        "success"
      );
    } catch (error) {
      addToast("Error", "Could not process vote.", "error");
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 py-6" id="reviews-loading">
        <div className="h-6 w-1/4 bg-neutral-100 dark:bg-neutral-850 animate-pulse rounded-lg" />
        <div className="space-y-3">
          <div className="h-20 bg-neutral-50 dark:bg-neutral-900 animate-pulse rounded-2xl" />
          <div className="h-20 bg-neutral-50 dark:bg-neutral-900 animate-pulse rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="mt-12 py-8 border-t border-neutral-100 dark:border-neutral-900" id="reviews-section">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white font-sans">
            Customer Reviews ({reviews.length})
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1">
            Read stories and feedback from our passionate community of buyers.
          </p>
        </div>

        {user ? (
          <div>
            {!showForm && (
              <button
                onClick={() => {
                  if (!isVerified) {
                    addToast("Verified Buyers Only", "Only customers who have purchased this product can post a review.", "info");
                  }
                  setShowForm(true);
                }}
                className="px-5 py-2.5 bg-neutral-950 hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-100 text-white text-xs font-bold rounded-xl transition-all duration-150 shadow-sm"
                id="write-review-btn"
              >
                Write a Review
              </button>
            )}
          </div>
        ) : (
          <p className="text-xs text-amber-600 dark:text-amber-500 font-medium">
            Please log in to leave a review.
          </p>
        )}
      </div>

      {/* Review Form */}
      {showForm && user && (
        <form onSubmit={handleSubmitReview} className="bg-neutral-50 dark:bg-neutral-900/50 p-6 rounded-3xl border border-neutral-100 dark:border-neutral-850 mb-8 space-y-4" id="review-form">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-bold text-neutral-800 dark:text-neutral-200">
              Share Your Artisan Story
            </h4>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-neutral-450 hover:text-neutral-600 dark:hover:text-neutral-300 font-medium"
            >
              Cancel
            </button>
          </div>

          {!isVerified && (
            <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 rounded-xl text-xs flex items-center gap-2">
              <span className="font-semibold font-mono">NOTE:</span> You have not purchased this product. You can post a public draft, but it will not carry the "Verified Buyer" badge.
            </div>
          )}

          {/* Rating Slider / Stars Selector */}
          <div>
            <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 font-mono uppercase tracking-wider">
              Rating
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 text-neutral-350 hover:scale-110 transition-transform"
                >
                  <Star 
                    className={`w-6 h-6 ${
                      star <= rating 
                        ? 'text-amber-500 fill-amber-500' 
                        : 'text-neutral-200 dark:text-neutral-800'
                    }`} 
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Review comments */}
          <div>
            <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 font-mono uppercase tracking-wider">
              Your Review
            </label>
            <textarea
              required
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What makes this handmade item special? Tell us about the texture, materials, custom touches, and shipping experience..."
              className="w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-850 rounded-xl p-3 text-xs text-neutral-800 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>

          {/* Optional Image */}
          <div>
            <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5 font-mono uppercase tracking-wider flex items-center gap-1">
              <ImageIcon className="w-3.5 h-3.5 text-neutral-400" />
              Optional Review Image (URL)
            </label>
            <input
              type="url"
              value={reviewImage}
              onChange={(e) => setReviewImage(e.target.value)}
              placeholder="Provide an image URL showing your product in use (e.g. Unsplash or personal link)"
              className="w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-850 rounded-xl py-2 px-3 text-xs text-neutral-800 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 font-mono"
            />
          </div>

          {/* Submit */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-md transition-all duration-150 disabled:opacity-50 flex items-center gap-1.5"
              id="submit-review-form-btn"
            >
              {submitting ? 'Posting...' : 'Post Story'}
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      )}

      {/* Reviews list */}
      {reviews.length === 0 ? (
        <div className="text-center py-12 bg-neutral-50 dark:bg-neutral-900/40 rounded-3xl border border-dashed border-neutral-200 dark:border-neutral-850" id="reviews-empty-state">
          <Star className="w-8 h-8 text-neutral-300 mx-auto mb-3" />
          <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">No stories yet</h4>
          <p className="text-xs text-neutral-500 dark:text-neutral-450 mt-1 max-w-sm mx-auto">
            Be the first to tell the story of this product! Only verified buyers can submit reviews.
          </p>
        </div>
      ) : (
        <div className="space-y-6" id="reviews-list">
          {reviews.map((review) => {
            const hasVoted = user && review.helpfulVotes.includes(user.uid);
            
            return (
              <div
                key={review.id}
                className="p-6 border border-neutral-100 dark:border-neutral-850 bg-white dark:bg-neutral-900 rounded-3xl shadow-sm space-y-4"
                id={`review-item-${review.id}`}
              >
                {/* Author and Date */}
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xs font-semibold text-neutral-800 dark:text-neutral-100 flex items-center gap-1.5">
                      {review.buyerName}
                      {review.verifiedPurchase && (
                        <span className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-sans">
                          <CheckCircle className="w-3 h-3 text-emerald-500" />
                          Verified Buyer
                        </span>
                      )}
                    </h4>
                    {/* Stars */}
                    <div className="flex text-amber-500 mt-1.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < review.rating
                              ? 'fill-current text-amber-500'
                              : 'text-neutral-200 dark:text-neutral-800'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  
                  <span className="text-[10px] text-neutral-400 dark:text-neutral-500 font-mono">
                    {new Date(review.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>

                {/* Comment */}
                <p className="text-xs text-neutral-650 dark:text-neutral-350 leading-relaxed font-sans whitespace-pre-wrap">
                  {review.comment}
                </p>

                {/* Optional Image inside review */}
                {review.image && (
                  <div className="w-40 aspect-video rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-950">
                    <img
                      src={review.image}
                      alt="Review snapshot"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}

                {/* Helpful voting */}
                <div className="flex items-center gap-4 pt-1 border-t border-neutral-50 dark:border-neutral-850/50">
                  <button
                    onClick={() => handleVoteHelpful(review.id)}
                    className={`flex items-center gap-1.5 text-[11px] font-semibold font-mono px-3 py-1.5 rounded-full border transition-all ${
                      hasVoted
                        ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-600 dark:text-amber-400'
                        : 'bg-neutral-50 dark:bg-neutral-850 border-neutral-100 dark:border-neutral-800 text-neutral-500 hover:text-amber-600 dark:hover:text-amber-400'
                    }`}
                    id={`helpful-btn-${review.id}`}
                  >
                    <ThumbsUp className={`w-3 h-3 ${hasVoted ? 'fill-current' : ''}`} />
                    {review.helpfulCount > 0 ? `${review.helpfulCount} people found this helpful` : 'Helpful'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
