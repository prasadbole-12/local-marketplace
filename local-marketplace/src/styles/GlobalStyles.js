import { GlobalStyles as MUIGlobalStyles } from '@mui/material';

const GlobalStyles = () => {
  return (
    <MUIGlobalStyles
      styles={{
        '*': {
          boxSizing: 'border-box',
          margin: 0,
          padding: 0,
        },
        html: {
          scrollBehavior: 'smooth',
        },
        body: {
          fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
          backgroundColor: '#F8F9FA',
          lineHeight: 1.6,
        },
        '#root': {
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
        },
        '.hero-gradient': {
          background: 'linear-gradient(135deg, #2E86AB 0%, #A23B72 100%)',
        },
        '.text-gradient': {
          background: 'linear-gradient(45deg, #2E86AB, #A23B72)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        },
        '.hover-lift': {
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
          },
        },
      }}
    />
  );
};

export default GlobalStyles;