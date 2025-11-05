import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import axios from 'axios';

function Login(props) {

  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const submit = async () => {
    const loginData = {email, password};
    try {
      const response = await axios.post('http://localhost:5005/user/auth/login', loginData);
      localStorage.setItem('token', response.data.token);
      navigate('/dashboard');
      props.setToken(response.data.token);
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div>
      <TextField id="login-email" label="Email" variant="outlined" value={email} onChange={(e) => setEmail(e.target.value)} /><br />
      <TextField id="login-password" label="Password" type="password" variant="outlined" value={password} onChange={(e) => setPassword(e.target.value)} /><br />
      <br/>
      <Button variant="contained" onClick={submit}>Submit</Button>
      <br/>
      <Link to="/register">Not registered? Register here!</Link>
    </div> 
  )
}

export default Login