import { useState, useEffect } from 'react';
import styles from './App.module.css';
import { Routes, Route, Link } from 'react-router-dom';
import axios from 'axios';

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
      <nav>
        {token ? (
          <>
            <Link to="/dashboard">Dashboard</Link> |{" "}
            <a href="#" onClick={logout}>Logout</a>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link> |{" "}
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
      <hr />
      <Routes>
        {token !== 'CHECKING' && (
          <>
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login setToken={setToken} />} />
            <Route path="/register" element={<Register />} />
            <Route path='/dashboard' element={<Dashboard token={token} />} />
          </>
        )}        
      </Routes>
    </div>
  )
}

export default App
