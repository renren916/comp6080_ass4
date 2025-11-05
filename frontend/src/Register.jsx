import { useState } from 'react';
import { Link } from 'react-router-dom';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import axios from 'axios';

function Register() {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  function submit() {
    console.log(email, password, name);
  }

  return (
    <div>
      <TextField id="register-email" label="Email" variant="outlined" value={email} onChange={(e) => setEmail(e.target.value)} /><br />
      <TextField id="register-password" label="Password" type="password" variant="outlined" value={password} onChange={(e) => setPassword(e.target.value)} /><br />
      <TextField id="register-name" label="Name" variant="outlined" value={name} onChange={(e) => setName(e.target.value)} />
      <br/>
      <Button variant="contained" onClick={submit}>Submit</Button>
      <br/>
      <Link to="/login">Already registered? Login here!</Link>
    </div> 
  )
}

export default Register
