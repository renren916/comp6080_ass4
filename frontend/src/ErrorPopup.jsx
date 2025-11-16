import { Snackbar, Alert } from '@mui/material';

function ErrorPopup({ error, setError }) {
  // Check if the error is non-empty
  const open = Boolean(error); 

  const handleClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setError(''); // Clear the errorzheshi
  };

  
  return (
    <Snackbar 
      open={open} 
      autoHideDuration={6000} 
      onClose={handleClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }} // Position at the top center
    >
      <Alert 
        onClose={handleClose} 
        severity="error" 
        sx={{ width: '100%' }}
      >
        {error}
      </Alert>
    </Snackbar>
  );
}

export default ErrorPopup;