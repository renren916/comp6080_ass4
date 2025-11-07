import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Dashboard(props) {

  const navigate = useNavigate();

  useEffect(() => {
    if (!props.token) {
      navigate('/login');
    }
  }, [props.token]);

  if (!props.token) {
    return null;
  }

  return (
    <div>
      <h2>Welcome to the Dashboard</h2>
    </div>
  )
}

export default Dashboard