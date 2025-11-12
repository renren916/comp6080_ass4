import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { Box, TextField, Button, Typography, Grid, Paper, CircularProgress, CardMedia, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ErrorPopup from './ErrorPopup.jsx';
import BedroomInput from './BedroomInput.jsx';
import { v4 as uuidv4 } from 'uuid';

const fileToDataUrl = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function EditListing(props) {
  const { token } = props;
  const navigate = useNavigate();
  const { listingId } = useParams(); // Get listingId from URL

  // Form State
  const [title, setTitle] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [price, setPrice] = useState(0);
  const [thumbnail, setThumbnail] = useState(null); // base64 string
  
  // Metadata State
  const [propertyType, setPropertyType] = useState('');
  const [bathrooms, setBathrooms] = useState(0);
  const [amenities, setAmenities] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [propertyImages, setPropertyImages] = useState([]);
  
  const [bedroomSetup, setBedroomSetup] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true); // Loading state for fetch

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchListing = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`http://localhost:5005/listings/${listingId}`);
        const { listing } = response.data;
        
        // Pre-populate all fields
        setTitle(listing.title);
        setStreet(listing.address?.street || '');
        setCity(listing.address?.city || '');
        setState(listing.address?.state || '');
        setPrice(listing.price);
        setThumbnail(listing.thumbnail); // This is already base64
        
        setPropertyType(listing.metadata?.propertyType || '');
        setBathrooms(listing.metadata?.bathrooms || 0);
        setAmenities(listing.metadata?.amenities || '');
        setYoutubeUrl(listing.metadata?.youtubeUrl || '');
        setPropertyImages(listing.metadata?.propertyImages || []);

        const uiBedroomSetup = (listing.metadata?.bedroomSetup || []).map(room => ({
          id: uuidv4(),
          bedTypes: room.bedTypes || []
        }));
        setBedroomSetup(uiBedroomSetup);
        
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch listing details.');
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [token, listingId, navigate]);

  const handleThumbnailUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const base64String = await fileToDataUrl(file);
        setThumbnail(base64String);
      } catch (err) {
        setError('Failed to upload image.');
      }
    }
  };

  const handlePropertyImagesUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    try {
      const newImagesPromises = files.map(file => fileToDataUrl(file));
      const newBase64Strings = await Promise.all(newImagesPromises);
      setPropertyImages([...propertyImages, ...newBase64Strings]);
    } catch (err) {
      setError('Failed to upload one or more property images.');
    }
  };

  const handleRemovePropertyImage = (indexToRemove) => {
    setPropertyImages(propertyImages.filter((_, index) => index !== indexToRemove));
  };

  // --- Bedroom State Management (Identical to CreateListing) ---
  const handleAddRoom = () => {
    setBedroomSetup([...bedroomSetup, { id: uuidv4(), bedTypes: [] }]);
  };

  const handleRemoveRoom = (roomId) => {
    if (bedroomSetup.length <= 1) {
      setError('At least one bedroom is required.');
      return;
    }
    setBedroomSetup(bedroomSetup.filter((room) => room.id !== roomId));
  };

  const handleAddBedToRoom = (roomId, bedType) => {
    setBedroomSetup(bedroomSetup.map((room) => {
      if (room.id === roomId) {
        return { ...room, bedTypes: [...room.bedTypes, bedType] };
      }
      return room;
    }));
  };

  const handleRemoveBedFromRoom = (roomId, bedIndex) => {
    setBedroomSetup(bedroomSetup.map((room) => {
      if (room.id === roomId) {
        const newBedTypes = [...room.bedTypes];
        newBedTypes.splice(bedIndex, 1);
        return { ...room, bedTypes: newBedTypes };
      }
      return room;
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    if (!title.trim() || !street.trim() || !city.trim() || !state.trim()) {
      setError('Please fill out all required fields marked with *');
      return;
    }
    
    const cleanedBedroomSetup = bedroomSetup.map((room) => ({
      bedTypes: room.bedTypes
    }));

    const updatedListingData = {
      title,
      price: Number(price) || 0,
      thumbnail: thumbnail,
      address: {
        street,
        city,
        state,
      },
      metadata: {
        propertyType,
        bathrooms: Number(bathrooms) || 0,
        amenities,
        youtubeUrl,
        bedroomSetup: cleanedBedroomSetup,
        propertyImages,
      }
    };

    try {
      await axios.put(`http://localhost:5005/listings/${listingId}`, updatedListingData, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      navigate('/mylistings'); // Success, go back to listings
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update listing.');
    }
  };

  if (loading) {
    return <CircularProgress sx={{ display: 'block', margin: 'auto', mt: 5 }} />;
  }

  return (
    <Paper sx={{ maxWidth: 800, margin: 'auto', padding: 3 }}>
      <ErrorPopup error={error} setError={setError} />
      <Typography variant="h4" component="h1" gutterBottom>
        Edit Listing
      </Typography>
      
      <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 3 }}>
        <Grid container spacing={4}>
          
          {/* --- Title --- */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Listing Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </Grid>
          
          {/* --- Address Section --- */}
          <Grid item xs={12}>
            <Typography variant="h6" component="h2" gutterBottom>
              Address
            </Typography>
            <Grid container spacing={2} sx={{ mt: 0 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Street Address"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="State"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required
                />
              </Grid>
            </Grid>
          </Grid>

          {/* --- Details Section --- */}
          <Grid item xs={12}>
            <Typography variant="h6" component="h2" gutterBottom>
              Details
            </Typography>
            <Grid container spacing={2} sx={{ mt: 0 }}>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Price (per night)"
                  type="number"
                  value={price}
                  slotProps={{
                    input: { min: 0 },
                  }} 
                  onChange={(e) => { 
                    const val = e.target.value;
                    if (val === '' || Number(val) >= 0) {
                      setPrice(val);
                    }
                  }}
                  onBlur={(e) => { if (e.target.value === '') setPrice(0); }} 
                  required
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Property Type"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Bathrooms"
                  type="number"
                  value={bathrooms}
                  slotProps={{
                    input: { min: 0 },
                  }} 
                  onChange={(e) => { 
                    const val = e.target.value;
                    if (val === '' || (Number(val) >= 0 && !val.includes('.'))) {
                      setBathrooms(val);
                    }
                  }}
                  onBlur={(e) => { if (e.target.value === '') setBathrooms(0); }}
                />
              </Grid>
            </Grid>
          </Grid>

          {/* --- Bedrooms Section --- */}
          <Grid item xs={12}>
            <Typography variant="h5" component="h2" gutterBottom>
              Bedrooms
            </Typography>
            {bedroomSetup.map((room, index) => (
              <BedroomInput
                key={room.id}
                room={room}
                roomIndex={index}
                onRemoveRoom={handleRemoveRoom}
                onAddBed={handleAddBedToRoom}
                onRemoveBed={handleRemoveBedFromRoom}
              />
            ))}
            <Button
              variant="text"
              onClick={handleAddRoom}
              sx={{ marginTop: 1 }}
            >
              Add another bedroom
            </Button>
          </Grid>
          
          {/* --- Media/Extras Section --- */}
          <Grid item xs={12}>
            <Typography variant="h6" component="h2" gutterBottom>
              Extras & Media
            </Typography>
            <Grid container spacing={2} sx={{ mt: 0 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Amenities (comma-separated)"
                  value={amenities}
                  onChange={(e) => setAmenities(e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="YouTube Embed URL"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Button variant="outlined" component="label">
                  Upload Thumbnail
                  <input 
                    type="file" 
                    hidden 
                    accept="image/png, image/jpeg, image/jpg"
                    onChange={handleThumbnailUpload} 
                  />
                </Button>
                {/* Show existing thumbnail */}
                {thumbnail && <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>Thumbnail uploaded.</Typography>}
              </Grid>
              <Grid item xs={12} sm={6}>
                <Button variant="outlined" component="label" fullWidth>
                  Add Property Images
                  <input 
                    type="file" 
                    hidden 
                    multiple // Allow multiple files
                    accept="image/png, image/jpeg, image/jpg"
                    onChange={handlePropertyImagesUpload} 
                  />
                </Button>
              </Grid>
              {/* --- NEW Property Images Preview Area --- */}
              {propertyImages.length > 0 && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" gutterBottom>Property Image Preview:</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, p: 1, border: '1px solid #ddd', borderRadius: 1 }}>
                    {propertyImages.map((imgBase64, index) => (
                      <Paper 
                        key={index} 
                        sx={{ width: 100, height: 100, position: 'relative', overflow: 'hidden' }}
                      >
                        <CardMedia
                          component="img"
                          image={imgBase64}
                          alt={`Property Image ${index + 1}`}
                          sx={{ width: 100, height: 100, objectFit: 'cover' }}
                        />
                        <IconButton
                          size="small"
                          onClick={() => handleRemovePropertyImage(index)}
                          sx={{ 
                            position: 'absolute', 
                            top: 2, 
                            right: 2, 
                            background: 'rgba(255,255,255,0.7)',
                            '&:hover': { background: 'rgba(255,255,255,0.9)' }
                          }}
                          aria-label={`Remove image ${index + 1}`}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Paper>
                    ))}
                  </Box>
                </Grid>
              )}
            </Grid>
          </Grid>

          {/* --- Submit Button --- */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Button type="submit" variant="contained" size="large" fullWidth>
              Save Changes
            </Button>
          </Grid>
          
        </Grid>
      </Box>
    </Paper>
  );
}

export default EditListing;