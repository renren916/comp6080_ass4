import { useState } from 'react';
import { Box, TextField, Button, Typography, IconButton, Chip, Paper } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';

function BedroomInput(props) {
  const { room, roomIndex, onRemoveRoom, onAddBed, onRemoveBed } = props;
  const [bedTypeInput, setBedTypeInput] = useState('');

  const handleAddBed = () => {
    if (bedTypeInput.trim()) {
      onAddBed(room.id, bedTypeInput.trim());
      setBedTypeInput(''); // Clear the input
    }
  };

  return (
    <Paper variant="outlined" sx={{ padding: 2, marginBottom: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" component="h3">
          Bedroom {roomIndex + 1}
        </Typography>
        <IconButton onClick={() => onRemoveRoom(room.id)} aria-label="Remove bedroom">
          <DeleteIcon />
        </IconButton>
      </Box>

      {/* Input for adding new bed types */}
      <Box sx={{ display: 'flex', gap: 1, marginY: 2 }}>
        <TextField
          size="small"
          label="Bed Type (e.g. Queen, Single)"
          value={bedTypeInput}
          onChange={(e) => setBedTypeInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddBed()}
          sx={{ flexGrow: 1 }}
        />
        <Button 
          variant="outlined" 
          onClick={handleAddBed}
          startIcon={<AddIcon />}
        >
          Add Bed
        </Button>
      </Box>

      {/* Display of added beds as chips */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {room.bedTypes.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No beds added yet.</Typography>
        ) : (
          room.bedTypes.map((type, index) => (
            <Chip
              key={index}
              label={type}
              onDelete={() => onRemoveBed(room.id, index)}
            />
          ))
        )}
      </Box>
    </Paper>
  );
}

export default BedroomInput;