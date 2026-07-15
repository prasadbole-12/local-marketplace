import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Card, CardContent, Avatar, Rating, Button, TextField,
  Divider, Alert, IconButton, Skeleton,
} from '@mui/material';
import { ThumbUp, Delete } from '@mui/icons-material';
import { reviewService } from '../../services/reviewService';
import { useAuth } from '../../context/AuthContext';

const ReviewSection = ({ productId }) => {
  const { user, isAuthenticated, isBuyer } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await reviewService.getProductReviews(productId);
      setReviews(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('rating', rating);
      formData.append('comment', comment);
      await reviewService.createReview(productId, formData);
      setComment('');
      setRating(5);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (id) => {
    await reviewService.likeReview(id);
    load();
  };

  const handleDelete = async (id) => {
    await reviewService.deleteReview(id);
    load();
  };

  return (
    <Box>
      {isAuthenticated && isBuyer && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Write a Review</Typography>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            <Box component="form" onSubmit={handleSubmit}>
              <Rating value={rating} onChange={(e, v) => setRating(v || 1)} sx={{ mb: 2 }} />
              <TextField
                fullWidth multiline rows={3} placeholder="Share your experience with this product…"
                value={comment} onChange={(e) => setComment(e.target.value)} sx={{ mb: 2 }}
              />
              <Button type="submit" variant="contained" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit Review'}
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <>
          <Skeleton height={80} />
          <Skeleton height={80} />
        </>
      ) : reviews.length === 0 ? (
        <Typography color="text.secondary">No reviews yet. Be the first to review this product!</Typography>
      ) : (
        reviews.map((review) => (
          <Card key={review._id} sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                <Avatar src={review.user?.avatar}>{review.name?.charAt(0).toUpperCase()}</Avatar>
                <Box sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography variant="subtitle1" fontWeight={600}>{review.name}</Typography>
                    <Rating value={review.rating} readOnly size="small" />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </Typography>
                  <Typography variant="body1">{review.comment}</Typography>
                  {review.images?.length > 0 && (
                    <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                      {review.images.map((img, idx) => (
                        <Box key={idx} component="img" src={img} sx={{ width: 64, height: 64, borderRadius: 1, objectFit: 'cover' }} />
                      ))}
                    </Box>
                  )}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                    <IconButton size="small" onClick={() => handleLike(review._id)}>
                      <ThumbUp fontSize="small" />
                    </IconButton>
                    <Typography variant="caption">{review.likes?.length || 0}</Typography>
                    {(user?._id === review.user?._id || user?.role === 'admin') && (
                      <IconButton size="small" onClick={() => handleDelete(review._id)}>
                        <Delete fontSize="small" />
                      </IconButton>
                    )}
                  </Box>
                  {review.replies?.length > 0 && (
                    <Box sx={{ mt: 1, pl: 2, borderLeft: '2px solid', borderColor: 'grey.200' }}>
                      {review.replies.map((r) => (
                        <Box key={r._id} sx={{ mb: 1 }}>
                          <Typography variant="body2" fontWeight={600}>{r.name}</Typography>
                          <Typography variant="body2" color="text.secondary">{r.comment}</Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))
      )}
      <Divider sx={{ mt: 2 }} />
    </Box>
  );
};

export default ReviewSection;
