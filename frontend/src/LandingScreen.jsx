import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Box, Typography, Grid, CircularProgress } from '@mui/material';
import ErrorPopup from './ErrorPopup.jsx';
import PublishedListingCard from './PublishedListingCard.jsx';

function LandingScreen(props) {
  const { token, userEmail } = props;
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const sortAlphabetical = (a, b) => a.title.localeCompare(b.title);

  const fetchAndSortListings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch all listings (basic info)
      const listingsResponse = await axios.get('http://localhost:5005/listings');
      const basicListings = listingsResponse.data.listings;

      // Fetch details for all listings to check 'published' status
      const detailPromises = basicListings.map(l => 
        axios.get(`http://localhost:5005/listings/${l.id}`)
      );
      const detailResponses = await Promise.all(detailPromises);
      
      // Combine basic info (for ID) with detailed info
      const fullListings = basicListings.map((basicListing, index) => {
        return {
          ...basicListing, // Provides 'id'
          ...detailResponses[index].data.listing // Provides 'published', 'reviews', etc.
        }
      });

      // Filter for only published listings
      const publishedListings = fullListings.filter(l => l.published === true);

      // If logged in, fetch user's bookings to sort them first
      let userBookedListingIds = new Set();
      if (token && userEmail) {
        try {
          const bookingsResponse = await axios.get('http://localhost:5005/bookings', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          bookingsResponse.data.bookings.forEach(booking => {
            if (booking.owner === userEmail && (booking.status === 'accepted' || booking.status === 'pending')) {
              userBookedListingIds.add(booking.listingId);
            }
          });
        } catch (bookingError) {
          console.error("Could not fetch user bookings", bookingError);
          // Non-fatal, just means sorting might be off
        }
      }
      
      // Separate listings into two groups
      const bookedListings = [];
      const otherListings = [];

      publishedListings.forEach(listing => {
        if (userBookedListingIds.has(listing.id)) {
          bookedListings.push(listing);
        } else {
          otherListings.push(listing);
        }
      });
      
      // Sort both groups alphabetically
      bookedListings.sort(sortAlphabetical);
      otherListings.sort(sortAlphabetical);
      
      // Combine and set final state
      setListings([...bookedListings, ...otherListings]);

    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch listings.');
    } finally {
      setLoading(false);
    }
  }, [token, userEmail]); // Re-run if token/user changes

  useEffect(() => {
    fetchAndSortListings();
  }, [fetchAndSortListings]); // Fetch on component mount and when filters change

  if (loading) {
    return (
      <CircularProgress sx={{ display: 'block', margin: 'auto', mt: 5 }} />
    );
  }

  return (
    <Box>
      <ErrorPopup error={error} setError={setError} />
      <Typography variant="h4" component="h1" gutterBottom>
        Welcome to AirBrB
      </Typography>
      
      {listings.length === 0 ? (
        <Typography>No listings are currently available.</Typography>
      ) : (
        <Grid container spacing={3}>
          {listings.map((listing) => (
            <Grid item xs={12} sm={6} md={4} key={listing.id}>
              <PublishedListingCard listing={listing} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}

export default LandingScreen;