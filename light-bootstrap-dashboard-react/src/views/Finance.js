import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip,
  InputAdornment,
  CircularProgress
} from "@mui/material";
import {
  Payment as PaymentIcon,
  Inventory as InventoryIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  Search as SearchIcon,
  Close as CloseIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';

function Finance() {
  const history = useHistory();
  const [allPayments, setAllPayments] = useState([]);
  const [labours, setLabours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterText, setFilterText] = useState('');
  const [dateFrom, setDateFrom] = useState(null);
  const [dateTo, setDateTo] = useState(null);
  const [sortBy, setSortBy] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({
    search: '',
    dateFrom: null,
    dateTo: null
  });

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

  const baseUrl = 'http://localhost:8080/api';

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch all labours using GET /labours
      const laboursResponse = await fetch(`${baseUrl}/labours`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!laboursResponse.ok) {
        throw new Error(`Failed to fetch labours: Status ${laboursResponse.status}`);
      }

      const fetchedLabours = await laboursResponse.json();
      setLabours(fetchedLabours);

      // Fetch payments for each labour using POST /payments/view
      const paymentPromises = fetchedLabours.map(async (labour) => {
        const labourId = labour.labourId || labour.id;
        if (!labourId) {
          console.warn(`No labourId found for labour:`, labour);
          return { labour, payments: [] };
        }

        try {
          const paymentsResponse = await fetch(`${baseUrl}/payments/view`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ labourId }),
          });

          if (!paymentsResponse.ok) {
            console.warn(`Failed to fetch payments for labour ${labourId}: Status ${paymentsResponse.status}`);
            return { labour, payments: [] };
          }

          const payments = await paymentsResponse.json();
          return { labour, payments };
        } catch (err) {
          console.warn(`Error fetching payments for labour ${labourId}:`, err.message);
          return { labour, payments: [] };
        }
      });

      const allData = await Promise.all(paymentPromises);

      // Flatten payments and enrich with labour name
      const flattenedPayments = allData.reduce((acc, { labour, payments }) => {
        const enrichedPayments = payments
          .filter(payment => payment.id && payment.amount_paid > 0) // Filter valid payments
          .map(payment => ({
            ...payment,
            labourName: labour.name || 'Unknown',
            labourId: labour.labourId || labour.id,
          }));
        return [...acc, ...enrichedPayments];
      }, []);

      setAllPayments(flattenedPayments);
    } catch (err) {
      setError(`Failed to fetch payment history: ${err.message}`);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const handleApplyFilters = () => {
    setAppliedFilters({
      search: searchQuery,
      dateFrom: dateFrom,
      dateTo: dateTo
    });
  };

  const handleClearFilters = () => {
    setFilterText('');
    setDateFrom(null);
    setDateTo(null);
    setSearchQuery('');
    setAppliedFilters({
      search: '',
      dateFrom: null,
      dateTo: null
    });
  };

  // Filtered and sorted data
  const filteredData = allPayments
    .filter(payment => {
      const matchesText = !appliedFilters.search ||
        payment.labourName?.toLowerCase().includes(appliedFilters.search.toLowerCase()) ||
        payment.id?.toLowerCase().includes(appliedFilters.search.toLowerCase()) ||
        payment.labourId?.toLowerCase().includes(appliedFilters.search.toLowerCase()) ||
        payment.payment_site?.toLowerCase().includes(appliedFilters.search.toLowerCase()) ||
        payment.notes?.toLowerCase().includes(appliedFilters.search.toLowerCase());

      const matchesDateFrom = !appliedFilters.dateFrom || new Date(payment.date) >= appliedFilters.dateFrom;
      const matchesDateTo = !appliedFilters.dateTo || new Date(payment.date) <= appliedFilters.dateTo;

      return matchesText && matchesDateFrom && matchesDateTo;
    })
    .sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

  // Calculate totals for summary cards
  const totalPaymentsAmount = filteredData.reduce((sum, payment) => sum + (payment.amount_paid || 0), 0);
  const completedAmount = filteredData.filter(p => p.amount_paid > 0).reduce((sum, p) => sum + (p.amount_paid || 0), 0);
  const pendingAmount = 0; // No pending payments in current data
  const uniqueLabourers = new Set(filteredData.map(p => p.labourId)).size;

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDirection('asc');
    }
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
      {/* Back Button */}
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          variant="contained"
          color="secondary"
          sx={{
            mb: 2,
            backgroundColor: isDarkTheme ? "#555" : undefined,
            color: isDarkTheme ? "#ffffff" : undefined,
            '&:hover': {
              backgroundColor: isDarkTheme ? "#666" : undefined
            }
          }}
          onClick={() => history.push('/admin/finance')}
        >
          Back to Finance Home
        </Button>
      </Box>

      <Typography variant="h4" sx={{
        mb: 4,
        fontWeight: 600,
        color: isDarkTheme ? "#ffffff" : "#333"
      }}>
        Payment History
      </Typography>

      {/* Summary Cards */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: 2.5,
        mb: 4
      }}>
        <Card sx={{
          borderRadius: 2,
          boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
          backgroundColor: isDarkTheme ? "#1e3a8a" : "#e3f2fd",
          border: isDarkTheme ? "1px solid #3b82f6" : "1px solid #bbdefb",
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
          }
        }}>
          <CardContent sx={{
            p: 2.5,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}>
            <Box sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              bgcolor: isDarkTheme ? 'rgba(96, 165, 250, 0.2)' : 'rgba(25, 118, 210, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 1.5
            }}>
              <PaymentIcon sx={{ fontSize: 20, color: isDarkTheme ? '#60a5fa' : '#1976D2' }} />
            </Box>
            <Typography variant="body2" sx={{
              fontWeight: 600,
              mb: 0.5,
              color: isDarkTheme ? '#93c5fd' : '#1565c0',
              fontSize: '0.875rem'
            }}>
              Total Payments
            </Typography>
            <Typography variant="h5" sx={{
              fontWeight: 700,
              color: isDarkTheme ? '#dbeafe' : '#0d47a1'
            }}>
              ₹{totalPaymentsAmount.toFixed(0)}
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{
          borderRadius: 2,
          boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
          backgroundColor: isDarkTheme ? "#166534" : "#e8f5e9",
          border: isDarkTheme ? "1px solid #16a34a" : "1px solid #c8e6c9",
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
          }
        }}>
          <CardContent sx={{
            p: 2.5,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}>
            <Box sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              bgcolor: isDarkTheme ? 'rgba(74, 222, 128, 0.2)' : 'rgba(56, 142, 60, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 1.5
            }}>
              <CheckCircleIcon sx={{ fontSize: 20, color: isDarkTheme ? '#4ade80' : '#388e3c' }} />
            </Box>
            <Typography variant="body2" sx={{
              fontWeight: 600,
              mb: 0.5,
              color: isDarkTheme ? '#86efac' : '#2e7d32',
              fontSize: '0.875rem'
            }}>
              Completed
            </Typography>
            <Typography variant="h5" sx={{
              fontWeight: 700,
              color: isDarkTheme ? '#dcfce7' : '#1b5e20'
            }}>
              ₹{completedAmount.toFixed(0)}
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{
          borderRadius: 2,
          boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
          backgroundColor: isDarkTheme ? "#365314" : "#f1f8e9",
          border: isDarkTheme ? "1px solid #84cc16" : "1px solid #dcedc8",
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
          }
        }}>
          <CardContent sx={{
            p: 2.5,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}>
            <Box sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              bgcolor: isDarkTheme ? 'rgba(132, 204, 22, 0.2)' : 'rgba(104, 159, 56, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 1.5
            }}>
              <ScheduleIcon sx={{ fontSize: 20, color: isDarkTheme ? '#84cc16' : '#689f38' }} />
            </Box>
            <Typography variant="body2" sx={{
              fontWeight: 600,
              mb: 0.5,
              color: isDarkTheme ? '#bef264' : '#558b2f',
              fontSize: '0.875rem'
            }}>
              Pending
            </Typography>
            <Typography variant="h5" sx={{
              fontWeight: 700,
              color: isDarkTheme ? '#ecfccb' : '#33691e'
            }}>
              ₹{pendingAmount}
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{
          borderRadius: 2,
          boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
          backgroundColor: isDarkTheme ? "#4c1d95" : "#ede7f6",
          border: isDarkTheme ? "1px solid #8b5cf6" : "1px solid #d1c4e9",
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
          }
        }}>
          <CardContent sx={{
            p: 2.5,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}>
            <Box sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              bgcolor: isDarkTheme ? 'rgba(139, 92, 246, 0.2)' : 'rgba(94, 53, 177, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 1.5
            }}>
              <PersonIcon sx={{ fontSize: 20, color: isDarkTheme ? '#8b5cf6' : '#5e35b1' }} />
            </Box>
            <Typography variant="body2" sx={{
              fontWeight: 600,
              mb: 0.5,
              color: isDarkTheme ? '#a78bfa' : '#512da8',
              fontSize: '0.875rem'
            }}>
              Labourers
            </Typography>
            <Typography variant="h5" sx={{
              fontWeight: 700,
              color: isDarkTheme ? '#ddd6fe' : '#4527a0'
            }}>
              {uniqueLabourers}
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Filters */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 2,
        mb: 3,
        alignItems: 'end'
      }}>
        <TextField
          fullWidth
          variant="outlined"
          label="Search"
          placeholder="Labour, Payment ID, Site..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: isDarkTheme ? '#ccc' : '#666' }} />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiInputLabel-root': {
              color: isDarkTheme ? "#ffffff" : "#333"
            },
            '& .MuiOutlinedInput-root': {
              backgroundColor: isDarkTheme ? "#555" : "#ffffff",
              color: isDarkTheme ? "#ffffff" : "#333",
              '& fieldset': {
                borderColor: isDarkTheme ? "#666" : "#ccc"
              },
              '&:hover fieldset': {
                borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
              },
              '&.Mui-focused fieldset': {
                borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
              }
            }
          }}
        />

        <TextField
          fullWidth
          variant="outlined"
          label="From Date"
          type="date"
          value={dateFrom ? dateFrom.toISOString().split('T')[0] : ''}
          onChange={(e) => setDateFrom(e.target.value ? new Date(e.target.value) : null)}
          InputLabelProps={{
            shrink: true,
          }}
          sx={{
            '& .MuiInputLabel-root': {
              color: isDarkTheme ? "#ffffff" : "#333"
            },
            '& .MuiOutlinedInput-root': {
              backgroundColor: isDarkTheme ? "#555" : "#ffffff",
              color: isDarkTheme ? "#ffffff" : "#333",
              '& fieldset': {
                borderColor: isDarkTheme ? "#666" : "#ccc"
              },
              '&:hover fieldset': {
                borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
              },
              '&.Mui-focused fieldset': {
                borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
              }
            }
          }}
        />

        <TextField
          fullWidth
          variant="outlined"
          label="To Date"
          type="date"
          value={dateTo ? dateTo.toISOString().split('T')[0] : ''}
          onChange={(e) => setDateTo(e.target.value ? new Date(e.target.value) : null)}
          InputLabelProps={{
            shrink: true,
          }}
          sx={{
            '& .MuiInputLabel-root': {
              color: isDarkTheme ? "#ffffff" : "#333"
            },
            '& .MuiOutlinedInput-root': {
              backgroundColor: isDarkTheme ? "#555" : "#ffffff",
              color: isDarkTheme ? "#ffffff" : "#333",
              '& fieldset': {
                borderColor: isDarkTheme ? "#666" : "#ccc"
              },
              '&:hover fieldset': {
                borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
              },
              '&.Mui-focused fieldset': {
                borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
              }
            }
          }}
        />

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            color="secondary"
            onClick={handleClearFilters}
            startIcon={<CloseIcon />}
            sx={{
              color: isDarkTheme ? "#ffffff" : "#757575",
              borderColor: isDarkTheme ? "#ffffff" : "#757575",
              '&:hover': {
                borderColor: isDarkTheme ? "#cccccc" : "#616161",
                backgroundColor: isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'rgba(117, 117, 117, 0.04)'
              },
              display: (appliedFilters.search || appliedFilters.dateFrom || appliedFilters.dateTo) ? 'flex' : 'none'
            }}
          >
            Clear
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleApplyFilters}
            startIcon={<SearchIcon />}
            sx={{
              bgcolor: '#1976D2',
              '&:hover': { bgcolor: '#1565C0' },
              textTransform: 'none',
              color: '#ffffff'
            }}
          >
            Search
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={fetchData}
            startIcon={<RefreshIcon />}
            sx={{
              bgcolor: '#1976D2',
              '&:hover': { bgcolor: '#1565C0' },
              textTransform: 'none',
              color: '#ffffff'
            }}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {/* Table */}
      <Card sx={{
        borderRadius: 2,
        boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
        border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
      }}>
        <CardContent sx={{ p: 0 }}>
          {error && (
            <Box sx={{ p: 2 }}>
              <Chip
                label={error}
                color="error"
                sx={{
                  backgroundColor: isDarkTheme ? "#d32f2f" : "#d32f2f",
                  color: "#ffffff"
                }}
              />
            </Box>
          )}
          {loading ? (
            <Box sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              py: 5,
              color: isDarkTheme ? "#ffffff" : "#333"
            }}>
              <CircularProgress color="primary" />
              <Typography sx={{ mt: 2, color: isDarkTheme ? "#cccccc" : "#666" }}>
                Loading payment data...
              </Typography>
            </Box>
          ) : (
            <TableContainer sx={{ maxHeight: 600 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell
                      sx={{
                        backgroundColor: isDarkTheme ? '#555' : '#f5f5f5',
                        color: isDarkTheme ? '#ffffff' : '#333',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                      onClick={() => handleSort('id')}
                    >
                      Payment ID {sortBy === 'id' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </TableCell>
                    <TableCell
                      sx={{
                        backgroundColor: isDarkTheme ? '#555' : '#f5f5f5',
                        color: isDarkTheme ? '#ffffff' : '#333',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                      onClick={() => handleSort('labourName')}
                    >
                      Labour Name {sortBy === 'labourName' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </TableCell>
                    <TableCell
                      sx={{
                        backgroundColor: isDarkTheme ? '#555' : '#f5f5f5',
                        color: isDarkTheme ? '#ffffff' : '#333',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                      onClick={() => handleSort('amount_paid')}
                    >
                      Amount {sortBy === 'amount_paid' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </TableCell>
                    <TableCell
                      sx={{
                        backgroundColor: isDarkTheme ? '#555' : '#f5f5f5',
                        color: isDarkTheme ? '#ffffff' : '#333',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                      onClick={() => handleSort('date')}
                    >
                      Date {sortBy === 'date' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </TableCell>
                    <TableCell
                      sx={{
                        backgroundColor: isDarkTheme ? '#555' : '#f5f5f5',
                        color: isDarkTheme ? '#ffffff' : '#333',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                      onClick={() => handleSort('payment_mode')}
                    >
                      Payment Type {sortBy === 'payment_mode' && (sortDirection === 'asc' ? '▲' : '▼')}
                    </TableCell>
                    <TableCell
                      sx={{
                        backgroundColor: isDarkTheme ? '#555' : '#f5f5f5',
                        color: isDarkTheme ? '#ffffff' : '#333',
                        fontWeight: 600
                      }}
                    >
                      Status
                    </TableCell>
                    <TableCell
                      sx={{
                        backgroundColor: isDarkTheme ? '#555' : '#f5f5f5',
                        color: isDarkTheme ? '#ffffff' : '#333',
                        fontWeight: 600
                      }}
                    >
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredData.map((payment, idx) => (
                    <TableRow
                      key={idx}
                      sx={{
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        '&:hover': {
                          backgroundColor: isDarkTheme ? "#4a4a4a" : '#f5f5f5'
                        }
                      }}
                    >
                      <TableCell sx={{ color: isDarkTheme ? "#ffffff" : "#333" }}>
                        {payment.id}
                      </TableCell>
                      <TableCell sx={{ color: isDarkTheme ? "#ffffff" : "#333" }}>
                        {payment.labourName}
                      </TableCell>
                      <TableCell sx={{ color: isDarkTheme ? "#ffffff" : "#333" }}>
                        ₹{payment.amount_paid?.toFixed(0) || '0'}
                      </TableCell>
                      <TableCell sx={{ color: isDarkTheme ? "#ffffff" : "#333" }}>
                        {payment.date}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={payment.payment_mode || 'Cash'}
                          color="success"
                          size="small"
                          sx={{
                            backgroundColor: isDarkTheme ? "#166534" : "#4caf50",
                            color: "#ffffff"
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label="Completed"
                          color="success"
                          size="small"
                          sx={{
                            backgroundColor: isDarkTheme ? "#166534" : "#4caf50",
                            color: "#ffffff"
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<VisibilityIcon />}
                          onClick={() => setSelectedPayment(payment)}
                          sx={{
                            borderColor: isDarkTheme ? "#17a2b8" : "#17a2b8",
                            color: isDarkTheme ? "#17a2b8" : "#17a2b8",
                            '&:hover': {
                              borderColor: isDarkTheme ? "#138496" : "#138496",
                              backgroundColor: isDarkTheme ? 'rgba(23, 162, 184, 0.1)' : 'rgba(23, 162, 184, 0.04)'
                            }
                          }}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredData.length === 0 && (
                <Box sx={{
                  textAlign: 'center',
                  py: 5,
                  color: isDarkTheme ? "#cccccc" : "#666"
                }}>
                  <Typography variant="h6" sx={{ opacity: 0.7 }}>
                    No payments match the filters.
                  </Typography>
                </Box>
              )}
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog
        open={!!selectedPayment}
        onClose={() => setSelectedPayment(null)}
        maxWidth="md"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
            color: isDarkTheme ? "#ffffff" : "#333"
          }
        }}
      >
        <DialogTitle sx={{
          bgcolor: isDarkTheme ? '#1976D2' : '#1976D2',
          color: 'white',
          fontSize: '1.25rem',
          fontWeight: 600,
          py: 2,
          px: 3
        }}>
          {selectedPayment?.labourName || 'Payment Details'}
          <IconButton
            aria-label="close"
            onClick={() => setSelectedPayment(null)}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: 'white',
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              '&:hover': {
                bgcolor: 'rgba(255, 255, 255, 0.3)'
              }
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{
          backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
          color: isDarkTheme ? "#ffffff" : "#333",
          pt: 2
        }}>
          {selectedPayment && (
            <Box>
              <Box sx={{ mb: 3 }}>
                <Chip
                  label="Completed"
                  color="success"
                  sx={{
                    backgroundColor: isDarkTheme ? "#166534" : "#4caf50",
                    color: "#ffffff"
                  }}
                />
              </Box>

              <Box sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: 2
              }}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: isDarkTheme ? "#ffffff" : "#333" }}>
                    Payment ID:
                  </Typography>
                  <Typography variant="body1" sx={{ color: isDarkTheme ? "#cccccc" : "#666" }}>
                    {selectedPayment.id}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: isDarkTheme ? "#ffffff" : "#333" }}>
                    Payment Type:
                  </Typography>
                  <Typography variant="body1" sx={{ color: isDarkTheme ? "#cccccc" : "#666" }}>
                    {selectedPayment.payment_mode || 'Cash'}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: isDarkTheme ? "#ffffff" : "#333" }}>
                    Amount:
                  </Typography>
                  <Typography variant="body1" sx={{ color: isDarkTheme ? "#cccccc" : "#666" }}>
                    ₹{selectedPayment.amount_paid?.toFixed(0)}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: isDarkTheme ? "#ffffff" : "#333" }}>
                    Payment Date:
                  </Typography>
                  <Typography variant="body1" sx={{ color: isDarkTheme ? "#cccccc" : "#666" }}>
                    {selectedPayment.date}
                  </Typography>
                </Box>
                <Box sx={{ gridColumn: '1 / -1' }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: isDarkTheme ? "#ffffff" : "#333" }}>
                    Description:
                  </Typography>
                  <Typography variant="body1" sx={{ color: isDarkTheme ? "#cccccc" : "#666" }}>
                    {selectedPayment.notes || 'N/A'}
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{
          backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
          borderTop: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
        }}>
          <Button variant="outlined" color="secondary" onClick={() => setSelectedPayment(null)} sx={{
            color: isDarkTheme ? "#ffffff" : "#757575",
            borderColor: isDarkTheme ? "#ffffff" : "#757575",
            '&:hover': {
              borderColor: isDarkTheme ? "#cccccc" : "#616161",
              backgroundColor: isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'rgba(117, 117, 117, 0.04)'
            }
          }}>
            Close
          </Button>
          <Button
            variant="contained"
            color="primary"
            sx={{
              bgcolor: '#1976D2',
              '&:hover': { bgcolor: '#1565C0' },
              textTransform: 'none',
              color: '#ffffff'
            }}
          >
            Generate Receipt
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default Finance;