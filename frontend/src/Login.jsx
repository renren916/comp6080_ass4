import { useState } from 'react';
import { Link } from 'react-router-dom';

function Login() {
  
  return (
    <div>
      THIS IS THE LOGIN PAGE!
      <br/>
      <Link to="/register">Not registered? Register here!</Link>
    </div>
    
  )
}

export default Login
