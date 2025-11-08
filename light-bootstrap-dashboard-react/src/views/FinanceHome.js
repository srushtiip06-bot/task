import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom';
// MUI components
import {
  Card,
  CardContent,
  Container,
  Typography,
  Box,
  Button
} from "@mui/material";
import PaymentIcon from '@mui/icons-material/Payment';
import InventoryIcon from '@mui/icons-material/Inventory';

function FinanceHome() {
  const history = useHistory();

  // Dark theme detection - Initialize immediately to prevent flash
  const [isDarkTheme, setIsDarkTheme] = useState(() => {
    // Check immediately if dark theme is active
    return document.body.classList.contains('dark-theme');
  });

  useEffect(() => {
    const checkDarkTheme = () => {
      setIsDarkTheme(document.body.classList.contains('dark-theme'));
    };

    checkDarkTheme();
    const observer = new MutationObserver(checkDarkTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  const navigateToPayments = () => {
    history.push('/admin/finance-payments');
  };

  const navigateToInventory = () => {
    history.push('/admin/finance-inventory');
  };

  return (
    <Container maxWidth="xl" style={{
      backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
      color: isDarkTheme ? "#ffffff" : "#333",
      minHeight: "100vh",
      transition: "all 0.3s ease",
      paddingTop: "30px",
      padding: "15px"
    }}>
      <Typography variant="h4" sx={{
        mb: 4,
        fontWeight: 600,
        color: isDarkTheme ? "#ffffff" : "#333"
      }}>
        Finance Management
      </Typography>

      <Box sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 2.5,
        maxWidth: 900,
        mx: 0
      }}>
        <Card sx={{
          borderRadius: 2,
          boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
          backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
          border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
          },
          cursor: 'pointer'
        }} onClick={navigateToPayments}>
          <CardContent sx={{
            p: 2.5,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            minHeight: 160,
            color: isDarkTheme ? "#ffffff" : "#333"
          }}>
            <Box sx={{
              width: 50,
              height: 50,
              borderRadius: '50%',
              bgcolor: isDarkTheme ? 'rgba(25, 118, 210, 0.2)' : 'rgba(25, 118, 210, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 1.5
            }}>
              <PaymentIcon sx={{ fontSize: 24, color: '#1976D2' }} />
            </Box>

            <Typography variant="h6" sx={{
              fontWeight: 600,
              mb: 0.5,
              color: isDarkTheme ? "#ffffff" : '#333',
              fontSize: '1rem'
            }}>
              Payments
            </Typography>

            <Typography variant="body2" sx={{
              mb: 1.5,
              fontSize: '0.8rem',
              lineHeight: 1.3,
              color: isDarkTheme ? "#cccccc" : "text.secondary"
            }}>
              Manage payment history and transactions
            </Typography>

            <Button
              variant="contained"
              fullWidth
              sx={{
                bgcolor: '#1976D2',
                '&:hover': { bgcolor: '#1565C0' },
                textTransform: 'none',
                fontWeight: 500,
                py: 1,
                fontSize: '0.8rem',
                borderRadius: 1.5
              }}
            >
              View Payments
            </Button>
          </CardContent>
        </Card>

        <Card sx={{
          borderRadius: 2,
          boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
          backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
          border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
          },
          cursor: 'pointer'
        }} onClick={navigateToInventory}>
          <CardContent sx={{
            p: 2.5,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            minHeight: 160,
            color: isDarkTheme ? "#ffffff" : "#333"
          }}>
            <Box sx={{
              width: 50,
              height: 50,
              borderRadius: '50%',
              bgcolor: isDarkTheme ? 'rgba(245, 124, 0, 0.2)' : 'rgba(245, 124, 0, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 1.5
            }}>
              <InventoryIcon sx={{ fontSize: 24, color: '#F57C00' }} />
            </Box>

            <Typography variant="h6" sx={{
              fontWeight: 600,
              mb: 0.5,
              color: isDarkTheme ? "#ffffff" : '#333',
              fontSize: '1rem'
            }}>
              Inventory Finance
            </Typography>

            <Typography variant="body2" sx={{
              mb: 1.5,
              fontSize: '0.8rem',
              lineHeight: 1.3,
              color: isDarkTheme ? "#cccccc" : "text.secondary"
            }}>
              Track equipment costs and financial data
            </Typography>

            <Button
              variant="contained"
              fullWidth
              sx={{
                bgcolor: '#F57C00',
                '&:hover': { bgcolor: '#E65100' },
                textTransform: 'none',
                fontWeight: 500,
                py: 1,
                fontSize: '0.8rem',
                borderRadius: 1.5
              }}
            >
              View Inventory Finance
            </Button>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
}

export default FinanceHome;
