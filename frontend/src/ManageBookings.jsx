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


