import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import axios from 'axios';
import ErrorPopup from './ErrorPopup.jsx';

// test 
// Accept props to get setToken
function Register(props) { 
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState(''); // State for error messages

  const submit = async () => {
    const registerData = { email, password, name };
    try {
      const response = await axios.post('http://localhost:5005/user/auth/register', registerData);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('email', email);
      props.setToken(response.data.token, email); // Set token in App state
      navigate('/');
    } catch (error) {
      setError(error.response?.data?.error || 'An unknown error occurred.');
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError(''); // Clear previous errors
    submit();
  }

  return (
    <Box 
      component="form" 
      onSubmit={handleSubmit} 
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        maxWidth: 400,
        margin: 'auto',
        padding: 3,
        boxShadow: 3,
        borderRadius: 2,
      }}
    >
      <Typography variant="h4" component="h1" gutterBottom>
        Register
      </Typography>
      <TextField 
        id="register-email" 
        label="Email" 
        variant="outlined" 
        value={email} 
        onChange={(e) => setEmail(e.target.value)} 
        required
      />
      <TextField 
        id="register-name" 
        label="Name" 
        variant="outlined" 
        value={name} 
        onChange={(e) => setName(e.target.value)} 
        required
      />
      <TextField 
        id="register-password" 
        label="Password" 
        type="password" 
        variant="outlined" 
        value={password} 
        onChange={(e) => setPassword(e.target.value)} 
        required
      />
      <TextField 
        id="register-confirm-password" 
        label="Confirm Password" 
        type="password" 
        variant="outlined" 
        value={confirmPassword} 
        onChange={(e) => setConfirmPassword(e.target.value)} 
        required
      />
      <Button variant="contained" type="submit">Submit</Button>
      <Link to="/login">Already registered? Login here!</Link>

      <ErrorPopup error={error} setError={setError} />
    </Box> 
  )
}

export default Register
