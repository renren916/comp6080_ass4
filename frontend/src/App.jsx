import { useState, useEffect } from 'react';
import styles from './App.module.css';
import { Routes, Route, Link } from 'react-router-dom';
import axios from 'axios';

import { AppBar, Box, Toolbar, Typography, Button, Container } from '@mui/material';

import Login from './Login.jsx';
import Register from './Register.jsx';
import Dashboard from './Dashboard.jsx';
import MyListings from './MyListings.jsx';
import CreateListing from './CreateListing.jsx';
import EditListing from './EditListing.jsx';

function App() {

  const [token, setToken] = useState('CHECKING');
  const [userEmail, setUserEmail] = useState(null);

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
              <Button color="inherit" component={Link} to="/dashboard">Dashboard</Button>
              <Button color="inherit" component={Link} to="/mylistings">My Listings</Button>
              <Button color="inherit" component={Link} to="/all-listings">All Listings</Button>
              <Button color="inherit" onClick={logout}>Logout</Button>
            </>
          ) : (
            <>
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
              <Route path="/" element={<Login setToken={handleSetToken} />} />
              <Route path="/login" element={<Login setToken={handleSetToken} />} />
              <Route path="/register" element={<Register setToken={handleSetToken} />} />
              <Route path='/dashboard' element={<Dashboard token={token} />} />
              <Route path='/mylistings' element={<MyListings token={token} userEmail={userEmail} />} />
              <Route path='/listings/new' element={<CreateListing token={token} />} />
              <Route path='/listings/edit/:listingId' element={<EditListing token={token} />} />
            </>
          )}        
        </Routes>
      </Container>
    </div>
  )
}

export default App
