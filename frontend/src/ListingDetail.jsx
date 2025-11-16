import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Typography,
  CircularProgress,
  Paper,
  Chip,
  Divider,
  Button,
  Grid,
  Card,
  CardMedia,
  Rating,
  Avatar,
  Alert,
  AlertTitle,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import CancelIcon from '@mui/icons-material/Cancel';
import ErrorPopup from './ErrorPopup.jsx';
import BookingForm from './BookingForm.jsx';
import ReviewForm from './ReviewForm.jsx';

function ListingDetail({ token, userEmail }) {
  const { listingId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [listing, setListing] = useState(null);
  const [userBookings, setUserBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRating, setSelectedRating] = useState(null);
  const [isRatingDialogOpen, setIsRatingDialogOpen] = useState(false);

  const searchDateRange = location.state?.dateRange;

  const fetchListingDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`http://localhost:5005/listings/${listingId}`);
      setListing(response.data.listing);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch listing details.');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBookings = async () => {
    if (!token || !userEmail) return;
    try {
      const response = await axios.get('http://localhost:5005/bookings', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const bookingsForThisListing = response.data.bookings.filter(
        booking => booking.listingId === listingId && booking.owner === userEmail
      );
      setUserBookings(bookingsForThisListing);
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    }
  };

  useEffect(() => {
    fetchListingDetail();
    fetchUserBookings();
  }, [listingId, token, userEmail]);

  // Calculate average rating
  const getAverageRating = (reviews) => {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + (review.rating || 0), 0);
    return (sum / reviews.length).toFixed(1);
  };

  // Format address as a string
  const formatAddress = (address) => {
    if (!address) return 'Address not available';
    const { street, city, state } = address;
    return `${street || ''}, ${city || ''}, ${state || ''}`.replace(/^,\s*|,\s*$/g, '');
  };

  // Calculate total beds
  const getTotalBeds = (bedroomSetup) => {
    if (!bedroomSetup || !Array.isArray(bedroomSetup)) return 0;
    return bedroomSetup.reduce((total, room) => {
      return total + (room.bedTypes ? room.bedTypes.length : 0);
    }, 0);
  };

  // Get total bedrooms
  const getTotalBedrooms = (bedroomSetup) => {
    if (!bedroomSetup || !Array.isArray(bedroomSetup)) return 0;
    return bedroomSetup.length;
  };

  // Get booking status icon
  const getBookingStatusIcon = (status) => {
    switch (status) {
    case 'accepted':
      return <CheckCircleIcon color="success" />;
    case 'pending':
      return <PendingIcon color="warning" />;
    case 'declined':
      return <CancelIcon color="error" />;
    default:
      return null;
    }
  };

  // Get booking status color
  const getBookingStatusColor = (status) => {
    switch (status) {
    case 'accepted':
      return 'success';
    case 'pending':
      return 'warning';
    case 'declined':
      return 'error';
    default:
      return 'info';
    }
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-AU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Get rating breakdown (count for each star)
  const getRatingBreakdown = (reviews) => {
    if (!reviews || reviews.length === 0) return {};
    const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach(review => {
      const rating = Math.round(review.rating || 0);
      if (rating >= 1 && rating <= 5) {
        breakdown[rating]++;
      }
    });
    return breakdown;
  };

  // Handle star click to show reviews for that rating
  const handleStarClick = (rating) => {
    setSelectedRating(rating);
    setIsRatingDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsRatingDialogOpen(false);
    setSelectedRating(null);
  };

  if (loading) {
    return (
      <CircularProgress sx={{ display: 'block', margin: 'auto', mt: 5 }} />
    );
  }

  if (!listing) {
    return (
      <Box>
        <Typography variant="h5" color="error">
          Listing not found
        </Typography>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/')}>
          Back to Listings
        </Button>
      </Box>
    );
  }

  const avgRating = getAverageRating(listing.reviews);
  const totalBeds = getTotalBeds(listing.metadata?.bedroomSetup);
  const totalBedrooms = getTotalBedrooms(listing.metadata?.bedroomSetup);

  // Calculate price based on date range if provided
  let priceDisplay = `$${listing.price} / night`;
  let numberOfNights = null;
  if (searchDateRange?.start && searchDateRange?.end) {
    const startDate = new Date(searchDateRange.start);
    const endDate = new Date(searchDateRange.end);
    numberOfNights = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const totalPrice = listing.price * numberOfNights;
    priceDisplay = `$${totalPrice} for ${numberOfNights} night${numberOfNights > 1 ? 's' : ''}`;
  }

  // Collect all images (thumbnail + property images)
  const allImages = [];
  if (listing.thumbnail) {
    allImages.push(listing.thumbnail);
  }
  if (listing.metadata?.propertyImages && Array.isArray(listing.metadata.propertyImages)) {
    allImages.push(...listing.metadata.propertyImages);
  }

  // Parse amenities
  const amenitiesList = listing.metadata?.amenities
    ? (typeof listing.metadata.amenities === 'string'
      ? listing.metadata.amenities.split(',').map(a => a.trim())
      : listing.metadata.amenities)
    : [];

  // Extract YouTube video ID if available
  const getYouTubeID = (url) => {
    if (!url) return null;
    const regExp = /^https?:\/\/(?:www\.)?youtube\.com\/embed\/([\w-]{11})/;
    const match = url.match(regExp);
    return match ? match[1] : null;
  };

  const youtubeID = getYouTubeID(listing.metadata?.youtubeUrl);

  return (
    <Box>
      <ErrorPopup error={error} setError={setError} />

      {/* Back Button */}
      <Button 
        startIcon={<ArrowBackIcon />} 
        onClick={() => navigate('/')}
        sx={{ mb: 2 }}
      >
        Back to Listings
      </Button>

      {/* User Booking Status */}
      {token && userBookings.length > 0 && (
        <Alert 
          severity={getBookingStatusColor(userBookings[0].status)} 
          icon={getBookingStatusIcon(userBookings[0].status)}
          sx={{ mb: 2 }}
        >
          <AlertTitle>Your Booking Status</AlertTitle>
          {userBookings.map((booking, index) => (
            <Box key={booking.id} sx={{ mt: index > 0 ? 1 : 0 }}>
              <Typography variant="body2">
                <strong>Status:</strong> {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
              </Typography>
              <Typography variant="body2">
                <strong>Dates:</strong> {formatDate(booking.dateRange.start)} - {formatDate(booking.dateRange.end)}
              </Typography>
              <Typography variant="body2">
                <strong>Total Price:</strong> ${booking.totalPrice}
              </Typography>
            </Box>
          ))}
        </Alert>
      )}

      {/* Main Content */}
      <Paper sx={{ p: 3 }}>
        {/* Title and Type */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="h4" component="h1">
            {listing.title}
          </Typography>
          {listing.metadata?.propertyType && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="h6" color="text.secondary">
                Type:
              </Typography>
              <Chip 
                label={listing.metadata.propertyType} 
                color="primary" 
                sx={{ fontSize: '1rem', height: '36px', fontWeight: 'bold' }}
              />
            </Box>
          )}
        </Box>

        {/* Address */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <LocationOnIcon sx={{ mr: 1, color: 'text.secondary' }} />
          <Typography variant="body1" color="text.secondary">
            {formatAddress(listing.address)}
          </Typography>
        </Box>

        {/* Rating and Reviews with Advanced Breakdown */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Tooltip
            title={
              <Box sx={{ p: 1, minWidth: 250 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Rating Breakdown
                </Typography>
                {[5, 4, 3, 2, 1].map(star => {
                  const breakdown = getRatingBreakdown(listing.reviews);
                  const count = breakdown[star] || 0;
                  const total = listing.reviews?.length || 1;
                  const percentage = ((count / total) * 100).toFixed(0);
                  return (
                    <Box
                      key={star}
                      onClick={() => handleStarClick(star)}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        mb: 0.5,
                        cursor: 'pointer',
                        p: 0.5,
                        borderRadius: 1,
                        '&:hover': {
                          bgcolor: 'rgba(255, 255, 255, 0.1)',
                        },
                      }}
                    >
                      <Typography variant="body2" sx={{ minWidth: 60 }}>
                        {star} star{star > 1 ? 's' : ''}
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={count > 0 ? parseFloat(percentage) : 0}
                        sx={{ flex: 1, height: 8, borderRadius: 1 }}
                      />
                      <Typography variant="body2" sx={{ minWidth: 70 }}>
                        {percentage}% ({count})
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            }
            arrow
            placement="bottom-start"
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                onClick={(e) => {
                  e.stopPropagation();
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickX = e.clientX - rect.left;
                  const starWidth = rect.width / 5;
                  const clickedRating = Math.ceil(clickX / starWidth);
                  handleStarClick(Math.max(1, Math.min(5, clickedRating)));
                }}
                sx={{ cursor: 'pointer', display: 'flex' }}
              >
                <Rating
                  value={parseFloat(avgRating)}
                  precision={0.1}
                  readOnly
                />
              </Box>
              <Typography variant="h6">
                {avgRating}
              </Typography>
            </Box>
          </Tooltip>
          <Typography variant="body2" color="text.secondary">
            ({listing.reviews?.length || 0} {listing.reviews?.length === 1 ? 'review' : 'reviews'})
          </Typography>
        </Box>

        <Divider sx={{ my: 3 }} />

        {/* Images Gallery */}
        {(allImages.length > 0 || youtubeID) && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Property Images
            </Typography>
            <Grid container spacing={2}>
              {/* YouTube Video */}
              {youtubeID && (
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardMedia
                      component="iframe"
                      src={`https://www.youtube.com/embed/${youtubeID}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      sx={{ height: 300, border: 0 }}
                    />
                  </Card>
                </Grid>
              )}
              {/* All Images */}
              {allImages.map((image, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Card>
                    <CardMedia
                      component="img"
                      image={image}
                      alt={`Property image ${index + 1}`}
                      sx={{ height: 200, objectFit: 'cover' }}
                    />
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        <Divider sx={{ my: 3 }} />

        {/* Price */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" color="primary">
            {priceDisplay}
          </Typography>
          {numberOfNights && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              (${listing.price} × {numberOfNights} night{numberOfNights > 1 ? 's' : ''})
            </Typography>
          )}
        </Box>

        {/* Quick Info */}
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mb: 3 }}>
          <Box>
            <Typography variant="body2" color="text.secondary">
              Bedrooms
            </Typography>
            <Typography variant="h6">
              {totalBedrooms}
            </Typography>
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">
              Beds
            </Typography>
            <Typography variant="h6">
              {totalBeds}
            </Typography>
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">
              Bathrooms
            </Typography>
            <Typography variant="h6">
              {listing.metadata?.bathrooms || 0}
            </Typography>
          </Box>
        </Box>

        {/* Amenities */}
        {amenitiesList.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Amenities
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {amenitiesList.map((amenity, index) => (
                <Chip key={index} label={amenity} variant="outlined" />
              ))}
            </Box>
          </Box>
        )}

        <Divider sx={{ my: 3 }} />

        {/* Booking Section - Only for logged in users */}
        {token && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Make a Booking
            </Typography>
            <BookingForm 
              listingId={listingId}
              listingPrice={listing.price}
              token={token}
              availability={listing.availability}
              onBookingSuccess={fetchUserBookings}
            />
          </Box>
        )}

        <Divider sx={{ my: 3 }} />

        {/* Review Form - Only for logged in users with accepted bookings */}
        {token && userBookings.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <ReviewForm
              listingId={listingId}
              token={token}
              userBookings={userBookings}
              onReviewSubmitted={fetchListingDetail}
            />
          </Box>
        )}

        <Divider sx={{ my: 3 }} />

        {/* Reviews Section */}
        <Box>
          <Typography variant="h6" gutterBottom>
            Reviews
          </Typography>
          {listing.reviews && listing.reviews.length > 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {listing.reviews.map((review, index) => (
                <Paper key={index} sx={{ p: 2, bgcolor: 'background.default' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                      {review.reviewer?.charAt(0)?.toUpperCase() || 'U'}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2">
                        {review.reviewer || 'Anonymous'}
                      </Typography>
                      <Rating value={review.rating || 0} readOnly size="small" />
                    </Box>
                  </Box>
                  {review.comment && (
                    <Typography variant="body2" color="text.secondary">
                      {review.comment}
                    </Typography>
                  )}
                </Paper>
              ))}
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No reviews yet
            </Typography>
          )}
        </Box>
      </Paper>

      {/* Rating Details Dialog */}
      <Dialog
        open={isRatingDialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {selectedRating} Star Reviews
        </DialogTitle>
        <DialogContent>
          {listing.reviews && listing.reviews.filter(r => Math.round(r.rating) === selectedRating).length > 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
              {listing.reviews
                .filter(review => Math.round(review.rating) === selectedRating)
                .map((review, index) => (
                  <Paper key={index} sx={{ p: 2, bgcolor: 'background.default' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                        {review.reviewer?.charAt(0)?.toUpperCase() || 'U'}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2">
                          {review.reviewer || 'Anonymous'}
                        </Typography>
                        <Rating value={review.rating || 0} readOnly size="small" />
                      </Box>
                    </Box>
                    {review.comment && (
                      <Typography variant="body2" color="text.secondary">
                        {review.comment}
                      </Typography>
                    )}
                  </Paper>
                ))}
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No reviews with {selectedRating} stars
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default ListingDetail;
