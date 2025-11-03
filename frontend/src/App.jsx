import { useState } from 'react';
import styles from './App.module.css';
import { Routes, Route, Link } from 'react-router-dom';

import Login from './Login.jsx';
import Register from './Register.jsx';

function App() {
  
  return (
    <div>
      <nav>
        <Link to="/login">Login</Link> |{" "}
        <Link to="/register">Register</Link>
      </nav>
      <hr />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </div>
  )
}

export default App
