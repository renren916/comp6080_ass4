import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Paper,
  CircularProgress,
  Divider,
  Grid,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import axios from 'axios';
import ErrorPopup from './ErrorPopup.jsx';

function ManageBookings({ token }) {
  const { listingId } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchListingAndBookings();
  }, [listingId, token]);

  const fetchListingAndBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const listingResponse = await axios.get(`http://localhost:5005/listings/${listingId}`);
      setListing(listingResponse.data.listing);

      const bookingsResponse = await axios.get('http://localhost:5005/bookings', {
        headers: { Authorization: `Bearer ${token}` },
      });

      const listingBookings = bookingsResponse.data.bookings.filter(
        booking => booking.listingId === listingId
      );
      setBookings(listingBookings);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (bookingId) => {
    try {
      await axios.put(
        `http://localhost:5005/bookings/accept/${bookingId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchListingAndBookings();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to accept booking');
    }
  };

  const handleDecline = async (bookingId) => {
    try {
      await axios.put(
        `http://localhost:5005/bookings/decline/${bookingId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchListingAndBookings();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to decline booking');
    }
  };

  const calculateDaysOnline = () => {
    if (!listing?.postedOn) return 0;
    const posted = new Date(listing.postedOn);
    const now = new Date();
    const diffTime = Math.abs(now - posted);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const calculateYearStats = () => {
    const currentYear = new Date().getFullYear();
    const acceptedBookings = bookings.filter(b => {
      const bookingYear = new Date(b.dateRange.start).getFullYear();
      return b.status === 'accepted' && bookingYear === currentYear;
    });

    let totalDays = 0;
    let totalProfit = 0;

    acceptedBookings.forEach(booking => {
      const start = new Date(booking.dateRange.start);
      const end = new Date(booking.dateRange.end);
      const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
      totalDays += nights;
      totalProfit += booking.totalPrice || 0;
    });

    return { totalDays, totalProfit };
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-AU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return <CircularProgress sx={{ display: 'block', margin: 'auto', mt: 5 }} />;
  }

  if (!listing) {
    return (
      <Box>
        <Typography variant="h5" color="error">
          Listing not found
        </Typography>
      </Box>
    );
  }

  const daysOnline = calculateDaysOnline();
  const { totalDays, totalProfit } = calculateYearStats();

  return (
    <Box>
      <ErrorPopup error={error} setError={setError} />

      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/mylistings')}
        sx={{ mb: 2 }}
      >
        Back to My Listings
      </Button>

      <Typography variant="h4" component="h1" gutterBottom>
        Manage Bookings: {listing.title}
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Days Online
              </Typography>
              <Typography variant="h4">{daysOnline}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Booked Days (This Year)
              </Typography>
              <Typography variant="h4">{totalDays}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Profit (This Year)
              </Typography>
              <Typography variant="h4">${totalProfit}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Requests
              </Typography>
              <Typography variant="h4">{bookings.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Booking Requests
        </Typography>
        <Divider sx={{ mb: 2 }} />

        {bookings.length === 0 ? (
          <Typography color="text.secondary">No booking requests yet</Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Guest</TableCell>
                  <TableCell>Check-in</TableCell>
                  <TableCell>Check-out</TableCell>
                  <TableCell>Nights</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bookings.map((booking) => {
                  const nights = Math.ceil(
                    (new Date(booking.dateRange.end) - new Date(booking.dateRange.start)) /
                      (1000 * 60 * 60 * 24)
                  );
                  return (
                    <TableRow key={booking.id}>
                      <TableCell>{booking.owner}</TableCell>
                      <TableCell>{formatDate(booking.dateRange.start)}</TableCell>
                      <TableCell>{formatDate(booking.dateRange.end)}</TableCell>
                      <TableCell>{nights}</TableCell>
                      <TableCell>${booking.totalPrice}</TableCell>
                      <TableCell>
                        <Chip
                          label={booking.status}
                          color={
                            booking.status === 'accepted'
                              ? 'success'
                              : booking.status === 'declined'
                                ? 'error'
                                : 'warning'
                          }
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {booking.status === 'pending' && (
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Button
                              size="small"
                              variant="contained"
                              color="success"
                              startIcon={<CheckCircleIcon />}
                              onClick={() => handleAccept(booking.id)}
                            >
                              Accept
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              startIcon={<CancelIcon />}
                              onClick={() => handleDecline(booking.id)}
                            >
                              Decline
                            </Button>
                          </Box>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  );
}

export default ManageBookings;
