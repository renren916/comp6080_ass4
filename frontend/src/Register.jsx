import { useState } from 'react';
import { Link } from 'react-router-dom';

function Register() {
  
  return (
    <div>
      THIS IS THE REGISTER PAGE!
      <br/>
      <Link to="/login">Already registered? Login here!</Link>
    </div>
  )
}

export default Register
