import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { 
  Box, 
  Typography, 
  Grid, 
  CircularProgress,
  TextField,
  Button,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import ErrorPopup from './ErrorPopup.jsx';
import PublishedListingCard from './PublishedListingCard.jsx';

function LandingScreen(props) {
  const { token, userEmail } = props;
  const [listings, setListings] = useState([]);
  const [allListings, setAllListings] = useState([]); // Store all listings for filtering
  const [userBookings, setUserBookings] = useState([]); // Store user's bookings
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search and filter states
  const [searchText, setSearchText] = useState('');
  const [minBedrooms, setMinBedrooms] = useState('');
  const [maxBedrooms, setMaxBedrooms] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortOrder, setSortOrder] = useState(''); // 'asc' or 'desc' for rating

  const sortAlphabetical = (a, b) => a.title.localeCompare(b.title);

  // Calculate average rating for a listing
  const getAverageRating = (reviews) => {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + (review.rating || 0), 0);
    return sum / reviews.length;
  };

  // Get total number of bedrooms from bedroom setup
  const getTotalBedrooms = (bedroomSetup) => {
    if (!bedroomSetup || !Array.isArray(bedroomSetup)) return 0;
    return bedroomSetup.length;
  };

  // Check if listing is available for the selected date range
  const isAvailableForDateRange = (availability, start, end) => {
    if (!availability || availability.length === 0) return false;
    if (!start || !end) return true; // No date filter applied
    
    const startDate = new Date(start);
    const endDate = new Date(end);
    
    // Check if any availability range covers the requested dates
    return availability.some(range => {
      const availStart = new Date(range.start);
      const availEnd = new Date(range.end);
      return availStart <= startDate && availEnd >= endDate;
    });
  };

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
      let userBookingsData = [];
      let userBookedListingIds = new Set();
      if (token && userEmail) {
        try {
          const bookingsResponse = await axios.get('http://localhost:5005/bookings', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          userBookingsData = bookingsResponse.data.bookings.filter(
            booking => booking.owner === userEmail
          );
          
          console.log('User bookings:', userBookingsData);
          
          userBookingsData.forEach(booking => {
            if (booking.status === 'accepted' || booking.status === 'pending') {
              userBookedListingIds.add(booking.listingId);
            }
          });
          
          console.log('Booked listing IDs:', Array.from(userBookedListingIds));
          
          setUserBookings(userBookingsData);
        } catch (bookingError) {
          console.error("Could not fetch user bookings", bookingError);
          // Non-fatal, just means sorting might be off
        }
      } else {
        // Clear bookings when logged out
        setUserBookings([]);
      }
      
      // Separate listings into two groups
      const bookedListings = [];
      const otherListings = [];

      publishedListings.forEach(listing => {
        // Convert both to string for comparison
        const listingIdStr = String(listing.id);
        if (userBookedListingIds.has(listingIdStr)) {
          bookedListings.push(listing);
        } else {
          otherListings.push(listing);
        }
      });
      
      console.log('Published listing IDs:', publishedListings.map(l => String(l.id)));
      console.log('Booked listings count:', bookedListings.length);
      console.log('Other listings count:', otherListings.length);
      
      // Sort both groups alphabetically
      bookedListings.sort(sortAlphabetical);
      otherListings.sort(sortAlphabetical);
      
      // Combine and set final state
      const allFetchedListings = [...bookedListings, ...otherListings];
      setAllListings(allFetchedListings); // Store all listings
      setListings(allFetchedListings); // Display all initially

    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch listings.');
    } finally {
      setLoading(false);
    }
  }, [token, userEmail]); // Re-run if token/user changes

  // Apply filters to listings
  const applyFilters = useCallback(() => {
    let filtered = [...allListings];

    // Text search (title or city)
    if (searchText.trim()) {
      const search = searchText.toLowerCase();
      filtered = filtered.filter(listing => {
        const title = (listing.title || '').toLowerCase();
        const city = (listing.address?.city || '').toLowerCase();
        return title.includes(search) || city.includes(search);
      });
    }

    // Bedroom filter
    if (minBedrooms !== '' || maxBedrooms !== '') {
      filtered = filtered.filter(listing => {
        const totalBedrooms = getTotalBedrooms(listing.metadata?.bedroomSetup);
        const min = minBedrooms === '' ? 0 : Number(minBedrooms);
        const max = maxBedrooms === '' ? Infinity : Number(maxBedrooms);
        return totalBedrooms >= min && totalBedrooms <= max;
      });
    }

    // Date range filter
    if (startDate && endDate) {
      filtered = filtered.filter(listing => {
        return isAvailableForDateRange(listing.availability, startDate, endDate);
      });
    }

    // Price filter
    if (minPrice !== '' || maxPrice !== '') {
      filtered = filtered.filter(listing => {
        const price = Number(listing.price) || 0;
        const min = minPrice === '' ? 0 : Number(minPrice);
        const max = maxPrice === '' ? Infinity : Number(maxPrice);
        return price >= min && price <= max;
      });
    }

    // Sort by rating if specified
    if (sortOrder === 'asc' || sortOrder === 'desc') {
      filtered.sort((a, b) => {
        const ratingA = getAverageRating(a.reviews);
        const ratingB = getAverageRating(b.reviews);
        return sortOrder === 'asc' ? ratingA - ratingB : ratingB - ratingA;
      });
    } else if (token && userEmail) {
      // Maintain booked vs non-booked order if not sorting by rating
      const bookedListingIds = new Set(
        userBookings
          .filter(b => b.status === 'accepted' || b.status === 'pending')
          .map(b => String(b.listingId))
      );
      
      const bookedFiltered = filtered.filter(l => bookedListingIds.has(String(l.id)));
      const otherFiltered = filtered.filter(l => !bookedListingIds.has(String(l.id)));
      
      bookedFiltered.sort(sortAlphabetical);
      otherFiltered.sort(sortAlphabetical);
      
      filtered = [...bookedFiltered, ...otherFiltered];
    }

    setListings(filtered);
  }, [allListings, searchText, minBedrooms, maxBedrooms, startDate, endDate, minPrice, maxPrice, sortOrder, token, userEmail, userBookings, sortAlphabetical, getTotalBedrooms, isAvailableForDateRange, getAverageRating]);

  // Handle search button click
  const handleSearch = () => {
    applyFilters();
  };

  // Reset all filters
  const handleReset = () => {
    setSearchText('');
    setMinBedrooms('');
    setMaxBedrooms('');
    setStartDate('');
    setEndDate('');
    setMinPrice('');
    setMaxPrice('');
    setSortOrder('');
    setListings(allListings); // Show all listings
  };

  useEffect(() => {
    fetchAndSortListings();
  }, [fetchAndSortListings]); // Fetch on component mount and when filters change

  if (loading) {
    return (
      <CircularProgress sx={{ display: 'block', margin: 'auto', mt: 5 }} />
    );
  }

  return (
    <Box key={userBookings.length}>
      <ErrorPopup error={error} setError={setError} />
      <Typography variant="h4" component="h1" gutterBottom>
        Welcome to AirBrB
      </Typography>
      
      {/* Search and Filter Section */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Search & Filter Listings
        </Typography>
        
        <Grid container spacing={2}>
          {/* Text Search */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Search by title or city"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="e.g., Sydney or Beachfront Villa"
            />
          </Grid>

          {/* Bedrooms */}
          <Grid item xs={6} md={3}>
            <TextField
              fullWidth
              label="Min Bedrooms"
              type="number"
              value={minBedrooms}
              onChange={(e) => setMinBedrooms(e.target.value)}
              inputProps={{ min: 0 }}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField
              fullWidth
              label="Max Bedrooms"
              type="number"
              value={maxBedrooms}
              onChange={(e) => setMaxBedrooms(e.target.value)}
              inputProps={{ min: 0 }}
            />
          </Grid>

          {/* Date Range */}
          <Grid item xs={6} md={3}>
            <TextField
              fullWidth
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField
              fullWidth
              label="End Date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Price Range */}
          <Grid item xs={6} md={3}>
            <TextField
              fullWidth
              label="Min Price ($)"
              type="number"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              inputProps={{ min: 0 }}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField
              fullWidth
              label="Max Price ($)"
              type="number"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              inputProps={{ min: 0 }}
            />
          </Grid>

          {/* Sort by Rating */}
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth>
              <InputLabel id="sort-rating-label">Sort by Rating</InputLabel>
              <Select
                labelId="sort-rating-label"
                value={sortOrder}
                label="Sort by Rating"
                onChange={(e) => setSortOrder(e.target.value)}
                sx={{ minWidth: 150 }}
              >
                <MenuItem value="">None</MenuItem>
                <MenuItem value="desc">Highest to Lowest</MenuItem>
                <MenuItem value="asc">Lowest to Highest</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Action Buttons */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button 
                variant="contained" 
                onClick={handleSearch}
                sx={{ flexGrow: 1 }}
              >
                Search
              </Button>
              <Button 
                variant="outlined" 
                onClick={handleReset}
              >
                Reset Filters
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Results Section */}
      {listings.length === 0 ? (
        <Typography>No listings match your search criteria.</Typography>
      ) : (
        <Grid container spacing={3}>
          {listings.map((listing) => (
            <Grid item xs={12} sm={6} md={4} key={listing.id}>
              <PublishedListingCard 
                listing={listing} 
                dateRange={startDate && endDate ? { start: startDate, end: endDate } : null}
                userBookings={userBookings.filter(b => String(b.listingId) === String(listing.id))}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}

export default LandingScreen;