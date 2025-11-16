import { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Paper,
  Rating,
} from '@mui/material';
import axios from 'axios';

function ReviewForm({ listingId, token, userBookings, onReviewSubmitted }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Check if user has any accepted bookings
  const acceptedBookings = userBookings.filter(b => b.status === 'accepted');
  const hasAcceptedBooking = acceptedBookings.length > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (rating === 0) {
      setError('Please select a rating');
      return;
    }

    if (!comment.trim()) {
      setError('Please enter a comment');
      return;
    }

    // Use the first accepted booking's ID for the review
    const bookingId = acceptedBookings[0].id;

    try {
      await axios.put(
        `http://localhost:5005/listings/${listingId}/review/${bookingId}`,
        {
          review: {
            rating,
            comment: comment.trim(),
          },
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSuccess('Review submitted successfully!');
      setRating(0);
      setComment('');

      // Notify parent to refresh reviews
      if (onReviewSubmitted) {
        setTimeout(() => {
          onReviewSubmitted();
        }, 500);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit review');
    }
  };

  if (!hasAcceptedBooking) {
    return (
      <Paper sx={{ p: 3, bgcolor: 'background.default' }}>
        <Typography variant="body2" color="text.secondary">
          You can only leave a review if you have an accepted booking for this listing.
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 3, bgcolor: 'background.default' }}>
      <Typography variant="h6" gutterBottom>
        Leave a Review
      </Typography>
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Rating */}
          <Box>
            <Typography variant="body2" gutterBottom>
              Rating *
            </Typography>
            <Rating
              value={rating}
              onChange={(event, newValue) => setRating(newValue)}
              size="large"
            />
          </Box>

          {/* Comment */}
          <TextField
            label="Comment *"
            multiline
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            fullWidth
            placeholder="Share your experience with this listing..."
          />

          {error && (
            <Alert severity="error" onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" onClose={() => setSuccess('')}>
              {success}
            </Alert>
          )}

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={rating === 0 || !comment.trim()}
          >
            Submit Review
          </Button>
        </Box>
      </form>
    </Paper>
  );
}

export default ReviewForm;
