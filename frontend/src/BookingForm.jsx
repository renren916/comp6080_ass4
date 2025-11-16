import { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Paper,
} from '@mui/material';
import axios from 'axios';

function BookingForm({ listingId, listingPrice, token, availability, onBookingSuccess }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const calculateNights = (start, end) => {
    if (!start || !end) return 0;
    const startTime = new Date(start).getTime();
    const endTime = new Date(end).getTime();
    const nights = Math.ceil((endTime - startTime) / (1000 * 60 * 60 * 24));
    return nights > 0 ? nights : 0;
  };

  const isDateRangeAvailable = (start, end) => {
    if (!availability || availability.length === 0) return false;
    if (!start || !end) return false;

    const startTime = new Date(start).getTime();
    const endTime = new Date(end).getTime();

    return availability.some(range => {
      const availStart = new Date(range.start).getTime();
      const availEnd = new Date(range.end).getTime();
      return availStart <= startTime && availEnd >= endTime;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!startDate || !endDate) {
      setError('Please select both start and end dates');
      return;
    }

    if (new Date(startDate) >= new Date(endDate)) {
      setError('End date must be after start date');
      return;
    }

    if (!isDateRangeAvailable(startDate, endDate)) {
      setError('Selected dates are not available for this listing');
      return;
    }

    const nights = calculateNights(startDate, endDate);
    const totalPrice = nights * listingPrice;

    try {
      await axios.post(
        `http://localhost:5005/bookings/new/${listingId}`,
        {
          dateRange: {
            start: startDate,
            end: endDate,
          },
          totalPrice,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSuccess(`Booking request submitted successfully! Total: $${totalPrice} for ${nights} night${nights > 1 ? 's' : ''}`);
      setStartDate('');
      setEndDate('');
      
      // Notify parent component to refresh bookings
      if (onBookingSuccess) {
        // Use setTimeout to allow success message to show before refresh
        setTimeout(() => {
          onBookingSuccess();
        }, 100);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create booking');
    }
  };

  const nights = calculateNights(startDate, endDate);
  const totalPrice = nights * listingPrice;

  return (
    <Paper sx={{ p: 3, bgcolor: 'background.default' }}>
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Check-in Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />

          <TextField
            label="Check-out Date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />

          {nights > 0 && (
            <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
              <Typography variant="body1">
                <strong>{nights}</strong> night{nights > 1 ? 's' : ''}
              </Typography>
              <Typography variant="h6" color="primary">
                Total: ${totalPrice}
              </Typography>
            </Box>
          )}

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
            disabled={!startDate || !endDate}
          >
            Request Booking
          </Button>
        </Box>
      </form>
    </Paper>
  );
}

export default BookingForm;
