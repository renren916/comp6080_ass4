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

