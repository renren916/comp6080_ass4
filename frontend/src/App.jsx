import { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import axios from 'axios';

import { AppBar, Toolbar, Typography, Button, Container } from '@mui/material';

import Login from './Login.jsx';
import Register from './Register.jsx';
import LandingScreen from './LandingScreen.jsx';
import MyListings from './MyListings.jsx';
import CreateListing from './CreateListing.jsx';
import EditListing from './EditListing.jsx';
import ListingDetail from './ListingDetail.jsx';
import ManageBookings from './ManageBookings.jsx';
import NotificationPanel from './NotificationPanel.jsx';
import useNotifications from './useNotifications.jsx';

function App() {

  const [token, setToken] = useState('CHECKING');
  const [userEmail, setUserEmail] = useState(null);

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearNotification,
  } = useNotifications(token !== 'CHECKING' ? token : null, userEmail);

  const handleSetToken = (newToken, newEmail) => {
    setToken(newToken);
    setUserEmail(newEmail);
  }
  useEffect(() => {
    const lsToken = localStorage.getItem('token');
    const lsEmail = localStorage.getItem('email');
    setToken(lsToken);
    setUserEmail(lsEmail);
  }, []);

  const logout = async () => {
    await axios.post('http://localhost:5005/user/auth/logout', {}, {
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    setToken(null);
    setUserEmail(null);
  }
  
  return (
    <div>
      <AppBar position="fixed">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            AirBrB
          </Typography>
          {token ? (
            <>
              <Button color="inherit" component={Link} to="/">Home</Button>
              <Button color="inherit" component={Link} to="/mylistings">My Listings</Button>
              <NotificationPanel
                notifications={notifications}
                unreadCount={unreadCount}
                onMarkAsRead={markAsRead}
                onMarkAllAsRead={markAllAsRead}
                onClearNotification={clearNotification}
              />
              <Button color="inherit" onClick={logout}>Logout</Button>
            </>
          ) : (
            <>
              <Button color="inherit" component={Link} to="/">Home</Button>
              <Button color="inherit" component={Link} to="/login">Login</Button>
              <Button color="inherit" component={Link} to="/register">Register</Button>
            </>
          )}
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ pt: 12, mb: 4 }}>
        <Routes>
          {token !== 'CHECKING' && (
            <>
              <Route path="/" element={<LandingScreen token={token} userEmail={userEmail} />} />
              <Route path="/login" element={<Login setToken={handleSetToken} />} />
              <Route path="/register" element={<Register setToken={handleSetToken} />} />
              <Route path='/mylistings' element={<MyListings token={token} userEmail={userEmail} />} />
              <Route path='/listings/new' element={<CreateListing token={token} />} />
              <Route path='/listings/edit/:listingId' element={<EditListing token={token} />} />
              <Route path='/listings/:listingId' element={<ListingDetail token={token} userEmail={userEmail} />} />
              <Route path='/listings/bookings/:listingId' element={<ManageBookings token={token} />} />
            </>
          )}        
        </Routes>
      </Container>
    </div>
  )
}

export default App
