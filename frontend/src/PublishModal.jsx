import { useState } from 'react';
import { Box, Button, Modal, Typography, Paper, List, ListItem, ListItemText, IconButton, Divider } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';
import dayjs from 'dayjs';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import ErrorPopup from './ErrorPopup.jsx';

dayjs.extend(isSameOrBefore);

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
  
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [error, setError] = useState('');

  const handleAddRange = () => {
    if (!startDate || !endDate) {
      setError('Please select a complete start and end date range.');
      return;
    }

    const newStart = dayjs(startDate);
    const newEnd = dayjs(endDate);

    if (newEnd.isBefore(newStart) || newEnd.isSame(newStart)) {
      setError('End date must be after start date.');
      return;
    }
    
    // Add the new range to the list
    const allRanges = [
      ...availability,
      { start: newStart.format('YYYY-MM-DD'), end: newEnd.format('YYYY-MM-DD') }
    ];

    // Sort all ranges by start date
    allRanges.sort((a, b) => dayjs(a.start).isAfter(dayjs(b.start)) ? 1 : -1);

    // Iterate and merge
    const mergedRanges = [];
    if (allRanges.length === 0) return; 

    let currentMerge = { ...allRanges[0] };

    for (let i = 1; i < allRanges.length; i++) {
      const nextRange = allRanges[i];
      
      const currentEnd = dayjs(currentMerge.end);
      const nextStart = dayjs(nextRange.start);
      const nextEnd = dayjs(nextRange.end);

      if (nextStart.isSameOrBefore(currentEnd)) {
        // They merge. Extend the currentMerge's end date if nextRange ends later.
        if (nextEnd.isAfter(currentEnd)) {
          currentMerge.end = nextEnd.format('YYYY-MM-DD');
        }
      } else {
        // No overlap. Push the completed merge and start a new one.
        mergedRanges.push(currentMerge);
        currentMerge = { ...nextRange };
      }
    }
    mergedRanges.push(currentMerge);
    
    setAvailability(mergedRanges);
    setStartDate(null);
    setEndDate(null);
    setError('');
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
          <Box sx={{ flex: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant="h6">Select Date Ranges</Typography>
            
            <DatePicker
              label="Start Date"
              value={startDate}
              onChange={(newValue) => setStartDate(newValue)}
              disablePast
              slotProps={{ textField: { fullWidth: true } }}
            />
            <DatePicker
              label="End Date"
              value={endDate}
              onChange={(newValue) => setEndDate(newValue)}
              disablePast
              minDate={startDate} // Ensures end date is after start date
              slotProps={{ textField: { fullWidth: true } }}
            />
            
            <Box>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={handleAddRange}
                sx={{ mt: 1 }}
                disabled={!startDate || !endDate}
              >
                Add Date Range
              </Button>
            </Box>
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
        
        <Divider sx={{ my: 2 }} />
        
        {/* Modal Actions */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, pt: 1 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handlePublish}
            disabled={availability.length === 0}
          >
            Publish Listing
          </Button>
        </Box>
      </Paper>
    </Modal>
  );
}

export default PublishModal;