import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import axios from 'axios';
import ErrorPopup from './ErrorPopup.jsx';

function Login(props) {

  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async () => {
    const loginData = {email, password};
    try {
      const response = await axios.post('http://localhost:5005/user/auth/login', loginData);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('email', email);
      navigate('/');
      props.setToken(response.data.token, email);
    } catch (error) {
      setError(error.response?.data?.error || 'An unknown error occurred.');
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent default form submission
    submit();
  }

  return (
    <Box 
      component="form" 
      onSubmit={handleSubmit} 
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2, // Spacing between items
        maxWidth: 400,
        margin: 'auto', // Center the form
        padding: 3,
        boxShadow: 3,
        borderRadius: 2,
      }}
    >
      <Typography variant="h4" component="h1" gutterBottom>
        Login
      </Typography>
      <TextField 
        id="login-email" 
        label="Email" 
        variant="outlined" 
        value={email} 
        onChange={(e) => setEmail(e.target.value)}
        required 
      />
      <TextField 
        id="login-password" 
        label="Password" 
        type="password" 
        variant="outlined" 
        value={password} 
        onChange={(e) => setPassword(e.target.value)} 
        required
      />
      <Button variant="contained" type="submit">Submit</Button>
      <Link to="/register">Not registered? Register here!</Link>

      <ErrorPopup error={error} setError={setError} />
    </Box> 
  )
}

export default Login