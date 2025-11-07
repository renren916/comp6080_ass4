import { useState, useEffect } from 'react';
import styles from './App.module.css';
import { Routes, Route, Link } from 'react-router-dom';
import axios from 'axios';

import { AppBar, Box, Toolbar, Typography, Button, Container } from '@mui/material';

import Login from './Login.jsx';
import Register from './Register.jsx';
import Dashboard from './Dashboard.jsx';

function App() {

  const [token, setToken] = useState('CHECKING');

  useEffect(() => {
    const lsToken = localStorage.getItem('token');
    setToken(lsToken);
  }, []);

  const logout = async () => {
    await axios.post('http://localhost:5005/user/auth/logout', {}, {
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
    localStorage.removeItem('token');
    setToken(null);
  }
  
  return (
    <div>
      <AppBar position="static">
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

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Routes>
          {token !== 'CHECKING' && (
            <>
              <Route path="/" element={<Login setToken={setToken} />} />
              <Route path="/login" element={<Login setToken={setToken} />} />
              <Route path="/register" element={<Register setToken={setToken} />} />
              <Route path='/dashboard' element={<Dashboard token={token} />} />
            </>
          )}        
        </Routes>
      </Container>
    </div>
  )
}

export default App
