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
  Inventory as InventoryIcon,
  AttachMoney as MoneyIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  TrendingDown as TrendingDownIcon,
  Search as SearchIcon,
  Close as CloseIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';

// Finance Inventory page – fetches /api/Finance/inventory and renders
// - summary cards
// - filterable, sortable, scrollable table
// - details modal
// - date range filter on lastUpdated

const BASE_URL = 'http://localhost:8080/api';

function currency(n) {
  const v = Number(n || 0);
  return `₹${v.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 0 })}`;
}

const defaultColumns = [
  { key: 'site', label: 'Site', filterable: true },
  { key: 'equipmentType', label: 'Equipment Type', filterable: true },
  { key: 'equipmentName', label: 'Equipment Name', filterable: true },
  { key: 'qty', label: 'Quantity', filterable: false },
  { key: 'unitPrice', label: 'Unit Price', format: (v) => currency(v), filterable: false },
  { key: 'totalValue', label: 'Total Value', format: (v) => currency(v), filterable: false },
  { key: 'lastUpdated', label: 'Last Updated', filterable: false },
];

export default function FinanceInventory() {
  const history = useHistory();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filterText, setFilterText] = useState('');
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  const [sortBy, setSortBy] = useState('lastUpdated');
  const [sortDir, setSortDir] = useState('desc');

  const [columns, setColumns] = useState(defaultColumns.map(c => ({ ...c, visible: true })));

  const [selected, setSelected] = useState(null); // row for modal

  const [searchQuery, setSearchQuery] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({
    search: '',
    fromDate: null,
    toDate: null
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

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${BASE_URL}/Finance/inventory`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const list = json?.data || [];
      setData(list);
    } catch (e) {
      setError(`Failed to fetch: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, 10000); // live polling
    return () => clearInterval(id);
  }, []);

  const handleApplyFilters = () => {
    setAppliedFilters({
      search: searchQuery,
      fromDate: fromDate,
      toDate: toDate
    });
  };

  const handleClearFilters = () => {
    setFilterText('');
    setFromDate(null);
    setToDate(null);
    setSearchQuery('');
    setAppliedFilters({
      search: '',
      fromDate: null,
      toDate: null
    });
  };

  // Filtered and sorted data
  const filtered = data
    .filter(it => {
      const text = appliedFilters.search.trim().toLowerCase();
      const matchesText = !text ||
        [it.site, it.equipmentType, it.equipmentName]
          .filter(Boolean)
          .some(v => String(v).toLowerCase().includes(text))
        || String(it.qty ?? '').includes(text);

      const d = it.lastUpdated ? new Date(it.lastUpdated) : null;
      const matchesFrom = !appliedFilters.fromDate || (d ? d >= new Date(appliedFilters.fromDate.toISOString().split('T')[0]) : true);
      const matchesTo = !appliedFilters.toDate || (d ? d <= new Date(appliedFilters.toDate.toISOString().split('T')[0] + 'T23:59:59.999Z') : true);
      return matchesText && matchesFrom && matchesTo;
    })
    .sort((a, b) => {
      const A = a[sortBy];
      const B = b[sortBy];
      if (A == null && B == null) return 0;
      if (A == null) return sortDir === 'asc' ? -1 : 1;
      if (B == null) return sortDir === 'asc' ? 1 : -1;
      if (sortBy === 'lastUpdated') {
        return (sortDir === 'asc' ? 1 : -1) * (new Date(A) - new Date(B));
      }
      if (typeof A === 'number' && typeof B === 'number') {
        return sortDir === 'asc' ? A - B : B - A;
      }
      return sortDir === 'asc' ? String(A).localeCompare(String(B)) : String(B).localeCompare(String(A));
    });

  // Summary numbers (aligned to available backend fields)
  const totalValue = filtered.reduce((s, r) => s + (Number(r.totalValue) || 0), 0);
  const activeItems = filtered.length; // no status field in backend; use count
  const totalRentalValue = 0; // not available in backend
  const totalDepreciation = 0; // not available in backend

  const onSort = (colKey) => {
    if (sortBy === colKey) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(colKey);
      setSortDir('asc');
    }
  };

  const toggleColumn = (key) => {
    setColumns(cols => cols.map(c => c.key === key ? { ...c, visible: !c.visible } : c));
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
        Inventory Finance Reports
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
              <MoneyIcon sx={{ fontSize: 20, color: isDarkTheme ? '#60a5fa' : '#1976D2' }} />
            </Box>
            <Typography variant="body2" sx={{
              fontWeight: 600,
              mb: 0.5,
              color: isDarkTheme ? '#93c5fd' : '#1565c0',
              fontSize: '0.875rem'
            }}>
              Total Value
            </Typography>
            <Typography variant="h5" sx={{
              fontWeight: 700,
              color: isDarkTheme ? '#dbeafe' : '#0d47a1'
            }}>
              {currency(totalValue)}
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
              Active Items
            </Typography>
            <Typography variant="h5" sx={{
              fontWeight: 700,
              color: isDarkTheme ? '#dcfce7' : '#1b5e20'
            }}>
              {activeItems}
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{
          borderRadius: 2,
          boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
          backgroundColor: isDarkTheme ? "#0288d1" : "#e1f5fe",
          border: isDarkTheme ? "1px solid #03a9f4" : "1px solid #b3e5fc",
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
              bgcolor: isDarkTheme ? 'rgba(3, 169, 244, 0.2)' : 'rgba(2, 136, 209, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 1.5
            }}>
              <ScheduleIcon sx={{ fontSize: 20, color: isDarkTheme ? '#03a9f4' : '#0288d1' }} />
            </Box>
            <Typography variant="body2" sx={{
              fontWeight: 600,
              mb: 0.5,
              color: isDarkTheme ? '#67d5ff' : '#0277bd',
              fontSize: '0.875rem'
            }}>
              Rental Value
            </Typography>
            <Typography variant="h5" sx={{
              fontWeight: 700,
              color: isDarkTheme ? '#e3f2fd' : '#01579b'
            }}>
              {currency(totalRentalValue)}
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{
          borderRadius: 2,
          boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
          backgroundColor: isDarkTheme ? "#f57c00" : "#fff3e0",
          border: isDarkTheme ? "1px solid #ff9800" : "1px solid #ffe0b2",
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
              bgcolor: isDarkTheme ? 'rgba(255, 152, 0, 0.2)' : 'rgba(245, 124, 0, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 1.5
            }}>
              <TrendingDownIcon sx={{ fontSize: 20, color: isDarkTheme ? '#ff9800' : '#f57c00' }} />
            </Box>
            <Typography variant="body2" sx={{
              fontWeight: 600,
              mb: 0.5,
              color: isDarkTheme ? '#ffb74d' : '#ef6c00',
              fontSize: '0.875rem'
            }}>
              Depreciation
            </Typography>
            <Typography variant="h5" sx={{
              fontWeight: 700,
              color: isDarkTheme ? '#fff3e0' : '#e65100'
            }}>
              {currency(totalDepreciation)}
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
          placeholder="Site, Type, Equipment, Qty..."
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
          value={fromDate ? fromDate.toISOString().split('T')[0] : ''}
          onChange={(e) => setFromDate(e.target.value ? new Date(e.target.value) : null)}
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
          value={toDate ? toDate.toISOString().split('T')[0] : ''}
          onChange={(e) => setToDate(e.target.value ? new Date(e.target.value) : null)}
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
              display: (appliedFilters.search || appliedFilters.fromDate || appliedFilters.toDate) ? 'flex' : 'none'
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
                Loading inventory data...
              </Typography>
            </Box>
          ) : (
            <TableContainer sx={{ maxHeight: 600 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    {columns.filter(c => c.visible).map(c => (
                      <TableCell
                        key={c.key}
                        sx={{
                          backgroundColor: isDarkTheme ? '#555' : '#f5f5f5',
                          color: isDarkTheme ? '#ffffff' : '#333',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                        onClick={() => onSort(c.key)}
                      >
                        {c.label} {sortBy === c.key && (sortDir === 'asc' ? '▲' : '▼')}
                      </TableCell>
                    ))}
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
                  {filtered.map((row, idx) => (
                    <TableRow
                      key={idx}
                      sx={{
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        '&:hover': {
                          backgroundColor: isDarkTheme ? "#4a4a4a" : '#f5f5f5'
                        }
                      }}
                    >
                      {columns.filter(c => c.visible).map(c => (
                        <TableCell key={c.key} sx={{ color: isDarkTheme ? "#ffffff" : "#333" }}>
                          {c.format ? c.format(row[c.key]) : String(row[c.key] ?? '')}
                        </TableCell>
                      ))}
                      <TableCell>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<VisibilityIcon />}
                          onClick={() => setSelected(row)}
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
              {filtered.length === 0 && (
                <Box sx={{
                  textAlign: 'center',
                  py: 5,
                  color: isDarkTheme ? "#cccccc" : "#666"
                }}>
                  <Typography variant="h6" sx={{ opacity: 0.7 }}>
                    No items match the filters.
                  </Typography>
                </Box>
              )}
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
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
          {selected?.equipmentName || 'Details'}
          <IconButton
            aria-label="close"
            onClick={() => setSelected(null)}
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
          {selected && (
            <Box>
              <Box sx={{ mb: 3 }}>
                <Chip
                  label="Active"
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
                    Site:
                  </Typography>
                  <Typography variant="body1" sx={{ color: isDarkTheme ? "#cccccc" : "#666" }}>
                    {selected.site}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: isDarkTheme ? "#ffffff" : "#333" }}>
                    Type:
                  </Typography>
                  <Typography variant="body1" sx={{ color: isDarkTheme ? "#cccccc" : "#666" }}>
                    {selected.equipmentType}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: isDarkTheme ? "#ffffff" : "#333" }}>
                    Equipment:
                  </Typography>
                  <Typography variant="body1" sx={{ color: isDarkTheme ? "#cccccc" : "#666" }}>
                    {selected.equipmentName}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: isDarkTheme ? "#ffffff" : "#333" }}>
                    Quantity:
                  </Typography>
                  <Typography variant="body1" sx={{ color: isDarkTheme ? "#cccccc" : "#666" }}>
                    {selected.qty}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: isDarkTheme ? "#ffffff" : "#333" }}>
                    Price per Unit:
                  </Typography>
                  <Typography variant="body1" sx={{ color: isDarkTheme ? "#cccccc" : "#666" }}>
                    {currency(selected.unitPrice)}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: isDarkTheme ? "#ffffff" : "#333" }}>
                    Total Value:
                  </Typography>
                  <Typography variant="body1" sx={{ color: isDarkTheme ? "#cccccc" : "#666" }}>
                    {currency(selected.totalValue)}
                  </Typography>
                </Box>
                <Box sx={{ gridColumn: '1 / -1' }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: isDarkTheme ? "#ffffff" : "#333" }}>
                    Last Updated:
                  </Typography>
                  <Typography variant="body1" sx={{ color: isDarkTheme ? "#cccccc" : "#666" }}>
                    {selected.lastUpdated}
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
          <Button variant="outlined" color="secondary" onClick={() => setSelected(null)} sx={{
            color: isDarkTheme ? "#ffffff" : "#757575",
            borderColor: isDarkTheme ? "#ffffff" : "#757575",
            '&:hover': {
              borderColor: isDarkTheme ? "#cccccc" : "#616161",
              backgroundColor: isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'rgba(117, 117, 117, 0.04)'
            }
          }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
