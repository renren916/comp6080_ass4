import { Link } from 'react-router-dom';
import { Card, CardMedia, CardContent, CardActions, Typography, Button, Box, Rating, Chip } from '@mui/material';
import HotelIcon from '@mui/icons-material/Hotel';
import BathtubIcon from '@mui/icons-material/Bathtub';

// Calculate average rating
const getAverageRating = (reviews) => {
  if (!reviews || reviews.length === 0) return 0;
  const sum = reviews.reduce((acc, review) => acc + (review.rating || 0), 0);
  return (sum / reviews.length).toFixed(1);
};

// Extract YouTube ID from embed UR
const getYouTubeID = (url) => {
  // Regex for "https://www.youtube.com/embed/VIDEO_ID"
  const regExp = /^https?:\/\/(?:www\.)?youtube\.com\/embed\/([\w-]{11})/;
  const match = url.match(regExp);
  return match ? match[1] : null;
}

const getTotalBeds = (bedroomSetup) => {
  if (!bedroomSetup || !Array.isArray(bedroomSetup)) {
    return 0;
  }
  // Sum the length of the 'bedTypes' array for each room
  return bedroomSetup.reduce((total, room) => {
    return total + (room.bedTypes ? room.bedTypes.length : 0);
  }, 0);
};

function ListingCard({ listing, onDelete, onPublish, onUnpublish }) {
  const { id, title, thumbnail, price, reviews, metadata, published } = listing;

  const avgRating = getAverageRating(reviews);
  
  // Metadata fields (with defaults)
  const propertyType = metadata?.propertyType || 'N/A';
  const bathrooms = metadata?.bathrooms || 0;
  const youtubeUrl = metadata?.youtubeUrl || '';
  
  const totalBeds = getTotalBeds(metadata?.bedroomSetup);

  const youtubeID = getYouTubeID(youtubeUrl);

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', width: 345 }}>
      {youtubeID ? (
        <CardMedia
          component="iframe"
          src={`https://www.youtube.com/embed/${youtubeID}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          sx={{ height: 200, border: 0 }}
        />
      ) : (
        // Standard Thumbnail
        <CardMedia
          component="img"
          image={thumbnail || 'https://www.systemjourney.com/wp-content/plugins/ef3-import-and-export/assets/ef3-placeholder-image.jpg'} // Use default if no thumbnail
          alt={title}
          sx={{ height: 200 }}
        />
      )}
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Typography gutterBottom variant="h6" component="h2" noWrap sx={{ pr: 1 }}>
            {title}
          </Typography>
          {published && (
            <Chip label="Published" color="success" size="small" />
          )}
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {propertyType}
        </Typography>
        
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <HotelIcon fontSize="small" />
            <Typography variant="body2">{totalBeds} beds</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <BathtubIcon fontSize="small" />
            <Typography variant="body2">{bathrooms} bathrooms</Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Rating value={parseFloat(avgRating)} precision={0.5} readOnly size="small" />
          <Typography variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
            {avgRating} ({reviews.length} reviews)
          </Typography>
        </Box>
        
        <Typography variant="h6" component="p" sx={{ mt: 1 }}>
          ${price} / night
        </Typography>
      </CardContent>
      
      <CardActions sx={{ flexDirection: 'column', gap: 1, alignItems: 'stretch' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Box>
            <Button 
              size="small" 
              component={Link} 
              to={`/listings/edit/${id}`}
            >
              Edit
            </Button>
            <Button 
              size="small" 
              color="error"
              onClick={() => onDelete(id)}
            >
              Delete
            </Button>
          </Box>

          {published ? (
            <Button 
              size="small" 
              color="warning"
              variant="contained"
              onClick={() => onUnpublish(id)}
            >
              Unpublish
            </Button>
          ) : (
            <Button 
              size="small" 
              color="primary"
              variant="contained"
              onClick={() => onPublish(id)}
            >
              Go Live
            </Button>
          )}
        </Box>

        {published && (
          <Button
            size="small"
            variant="outlined"
            component={Link}
            to={`/listings/bookings/${id}`}
            fullWidth
          >
            Manage Bookings
          </Button>
        )}
      </CardActions>
    </Card>
  );
}

export default ListingCard;
