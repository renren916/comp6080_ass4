import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { Box, TextField, Button, Typography, Grid, Paper, CircularProgress } from '@mui/material';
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
  const [propertyImages, setPropertyImages] = useState('');
  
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
        setPropertyImages(listing.metadata?.propertyImages || '');






