import { Link } from 'react-router-dom';
import { Card, CardMedia, CardContent, Typography, Box } from '@mui/material';

// Extract YouTube ID from embed URL
const getYouTubeID = (url) => {
  const regExp = /^https?:\/\/(?:www\.)?youtube\.com\/embed\/([\w-]{11})/;
  const match = url.match(regExp);
  return match ? match[1] : null;
}

function PublishedListingCard({ listing, dateRange }) {
  const { id, title, thumbnail, reviews, metadata, price, address } = listing;

  const totalReviews = reviews ? reviews.length : 0;
  const youtubeUrl = metadata?.youtubeUrl || '';
  const youtubeID = getYouTubeID(youtubeUrl);
  
  // Get city (with a fallback)
  const city = address?.city || 'N/A';

  return (
    <Card 
      component={Link} 
      to={`/listings/${id}`}
      state={{ dateRange }} 
      sx={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column', 
        width: 345,
        textDecoration: 'none',
        '&:hover': {
          boxShadow: 6,
          transform: 'translateY(-4px)',
          transition: 'all 0.3s ease'
        }
      }}
    >
      {youtubeID ? (
        <CardMedia
          component="iframe"
          src={`https://www.youtube.com/embed/${youtubeID}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          sx={{ height: 200, border: 0 }}
        />
      ) : (
        <CardMedia
          component="img"
          image={thumbnail || 'https://www.systemjourney.com/wp-content/plugins/ef3-import-and-export/assets/ef3-placeholder-image.jpg'}
          alt={title}
          sx={{ height: 200 }}
        />
      )}
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography gutterBottom variant="h6" component="h2" noWrap>
          {title}
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {city}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Typography variant="body2" color="text.secondary">
            {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
          </Typography>
        </Box>

        <Typography variant="h6" component="p" sx={{ mt: 1 }}>
          ${price} / night
        </Typography>
      </CardContent>
    </Card>
  );
}

export default PublishedListingCard;