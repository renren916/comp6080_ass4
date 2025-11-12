import { useState } from 'react';
import { Box, Button, Modal, Typography, Paper, List, ListItem, ListItemText, IconButton, Divider } from '@mui/material';
import { DateRangePicker } from '@mui/x-date-pickers/DateRangePicker';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';
import dayjs from 'dayjs';
import ErrorPopup from './ErrorPopup.jsx';

// Style for the modal
const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '90%',
  maxWidth: 800,
  maxHeight: '90vh',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  display: 'flex',
  flexDirection: 'column',
};

function PublishModal(props) {
  const { open, onClose, listingId, token, onCompletePublish } = props;
  
  // An array of { start: date, end: date } objects
  const [availability, setAvailability] = useState([]);
  
  // The currently selected range in the calendar [Date, Date]
  const [selectedRange, setSelectedRange] = useState([null, null]);
  const [error, setError] = useState('');

  const handleAddRange = () => {
    const [start, end] = selectedRange;
    if (start && end) {
      // Add the new range, formatted as per spec
      setAvailability([
        ...availability,
        { start: dayjs(start).format('YYYY-MM-DD'), end: dayjs(end).format('YYYY-MM-DD') }
      ]);
      setSelectedRange([null, null]); // Clear selection
    } else {
      setError('Please select a complete start and end date range.');
    }
  };

  const handleRemoveRange = (indexToRemove) => {
    setAvailability(availability.filter((_, index) => index !== indexToRemove));
  };

  const handlePublish = async () => {
    if (availability.length === 0) {
      setError('You must add at least one availability range to publish.');
      return;
    }

    try {
      await axios.put(`http://localhost:5005/listings/publish/${listingId}`, 
        { availability }, // Send the array of ranges in the body
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      onCompletePublish(); // Refresh the MyListings page
      onClose(); // Close the modal
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to publish listing.');
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Paper sx={modalStyle}>
        <ErrorPopup error={error} setError={setError} />
        <Typography variant="h5" component="h2" gutterBottom>
          Set Availability & Go Live
        </Typography>
        
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2, overflowY: 'auto' }}>
          
          {/* Left Side: Calendar and Ranges List */}
          <Box sx={{ flex: 2 }}>
            <Typography variant="h6">Select Date Ranges</Typography>
            <DateRangePicker
              calendars={2}
              disablePast
              value={selectedRange}
              onChange={(newRange) => setSelectedRange(newRange)}
              sx={{ mt: 1 }}
              slots={{
                textField: () => null,
              }}
            />
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={handleAddRange}
              sx={{ mt: 1 }}
              disabled={!selectedRange[0] || !selectedRange[1]}
            >
              Add Date Range
            </Button>
          </Box>
          
          {/* Right Side: Added Ranges List */}
          <Box sx={{ flex: 1, minHeight: 200, borderLeft: { md: '1px solid #ddd' }, pl: { md: 2 } }}>
            <Typography variant="h6">Added Ranges</Typography>
            {availability.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                No availability ranges added yet.
              </Typography>
            ) : (
              <List dense>
                {availability.map((range, index) => (
                  <ListItem
                    key={index}
                    secondaryAction={
                      <IconButton edge="end" aria-label="delete" onClick={() => handleRemoveRange(index)}>
                        <DeleteIcon />
                      </IconButton>
                    }
                  >
                    <ListItemText
                      primary={`Range ${index + 1}`}
                      secondary={`${range.start} to ${range.end}`}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Box>
        </Box>
