import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Box, Button, Typography, Grid, CircularProgress } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ErrorPopup from './ErrorPopup.jsx';
import ListingCard from './ListingCard.jsx';
import PublishModal from './PublishModal.jsx';
import ProfitGraph from './ProfitGraph.jsx';

function MyListings(props) {
  const { token, userEmail } = props;
  const navigate = useNavigate();
  const [myListings, setMyListings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [selectedListingId, setSelectedListingId] = useState(null);

  const fetchMyListings = useCallback(async () => {
    setLoading(true);
    try {
      const allListingsResponse = await axios.get('http://localhost:5005/listings');
      const basicListings = allListingsResponse.data.listings.filter(listing => {
        return listing.owner === userEmail;
      });
      const detailPromises = basicListings.map(listing =>
        axios.get(`http://localhost:5005/listings/${listing.id}`)
      );
      const detailResponses = await Promise.all(detailPromises);
      const fullListings = basicListings.map((basicListing, index) => {
        const detailData = detailResponses[index].data.listing;
        return {
          ...basicListing, // This provides 'id' and 'owner'
          ...detailData,   // This provides 'metadata', 'reviews', 'thumbnail' etc.
        };
      });
      setMyListings(fullListings);

      // Fetch all bookings for the user's listings
      const bookingsResponse = await axios.get('http://localhost:5005/bookings', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const myListingIds = fullListings.map(listing => listing.id);
      const relevantBookings = bookingsResponse.data.bookings.filter(
        booking => myListingIds.includes(Number(booking.listingId))
      );
      setAllBookings(relevantBookings);
    } catch (err) {
      setError(err.response?.data?.error || 'An unknown error occurred while fetching listings.');
    } finally {
      setLoading(false);
    }
  }, [userEmail, token]);

  useEffect(() => {
    if (!token) {
      navigate('/');
      return;
    }
    if (userEmail) {
      fetchMyListings();
    }
  }, [token, userEmail, navigate, fetchMyListings]);

  if (!token) {
    return null;
  }

  const handleDelete = async (listingId) => {
    try {
      await axios.delete(`http://localhost:5005/listings/${listingId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      fetchMyListings();
    } catch (err) {
      setError(err.response?.data?.error || 'An unknown error occurred while deleting listing.');
    }
  };

  const handleOpenPublishModal = (listingId) => {
    setSelectedListingId(listingId);
    setPublishModalOpen(true);
  };

  const handleUnpublish = async (listingId) => {
    try {
      await axios.put(
        `http://localhost:5005/listings/unpublish/${listingId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      fetchMyListings();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to unpublish listing.');
    }
  };

  if (loading) {
    return (
      <CircularProgress sx={{ display: 'block', margin: 'auto' }} />
    );
  }

  return (
    <Box>
      <ErrorPopup error={error} setError={setError} />
      {selectedListingId && (
        <PublishModal
          open={publishModalOpen}
          onClose={() => setPublishModalOpen(false)}
          listingId={selectedListingId}
          token={token}
          onCompletePublish={() => {
            setPublishModalOpen(false); // Close modal on success
            fetchMyListings(); // Refresh the list
          }}
        />
      )}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          My Hosted Listings
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          component={Link}
          to="/listings/new"
        >
          Create New Listing
        </Button>
      </Box>

      {myListings.length > 0 && allBookings.length > 0 && (
        <ProfitGraph bookings={allBookings} />
      )}

      {myListings.length === 0 ? (
        <Typography>You have not created any listings yet.</Typography>
      ) : (
        <Grid container spacing={3}>
          {myListings.map((listing) => (
            <Grid item xs={12} sm={6} md={4} key={listing.id}>
              <ListingCard 
                listing={listing} 
                token={token} 
                onDelete={handleDelete}
                onPublish={handleOpenPublishModal}
                onUnpublish={handleUnpublish}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}

export default MyListings;