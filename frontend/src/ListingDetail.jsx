import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Typography,
  CircularProgress,
  Paper,
  Chip,
  Divider,
  Button,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ErrorPopup from './ErrorPopup.jsx';

function ListingDetail() {
  // Note: token and userEmail props will be added in later commits for booking status
  const { listingId } = useParams();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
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

    fetchListingDetail();
  }, [listingId]);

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

      {/* Main Content */}
      <Paper sx={{ p: 3 }}>
        {/* Title and Type */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="h4" component="h1">
            {listing.title}
          </Typography>
          {listing.metadata?.propertyType && (
            <Chip label={listing.metadata.propertyType} color="primary" />
          )}
        </Box>

        {/* Address */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <LocationOnIcon sx={{ mr: 1, color: 'text.secondary' }} />
          <Typography variant="body1" color="text.secondary">
            {formatAddress(listing.address)}
          </Typography>
        </Box>

        {/* Rating and Reviews */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Typography variant="h6">
            ⭐ {avgRating}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            ({listing.reviews?.length || 0} {listing.reviews?.length === 1 ? 'review' : 'reviews'})
          </Typography>
        </Box>

        <Divider sx={{ my: 3 }} />

        {/* Price */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" color="primary">
            ${listing.price} / night
          </Typography>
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
      </Paper>
    </Box>
  );
}

export default ListingDetail;
