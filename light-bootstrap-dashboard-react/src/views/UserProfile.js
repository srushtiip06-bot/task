import React, { useEffect, useState } from "react";
import { getDatabase, ref, onValue, set, update } from "firebase/database";
import app from "../firebase";
// MUI components
import { 
  Card, 
  CardContent, 
  CardActions,
  Container, 
  Grid, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  TextField, 
  Typography, 
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button
} from "@mui/material";
import ExistingLabours from "./ExistingLabours/ExistingLabours";
import { addLabourAttendance, updateLabourWages } from "../service/attendance";
import { useHistory } from "react-router-dom/cjs/react-router-dom";
import AddIcon from '@mui/icons-material/Add';
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { getAuth } from 'firebase/auth';
import { getManagerSites } from "../service/managers";

function getCurrentUserUID() {
  return new Promise((resolve, reject) => {
    const auth = getAuth();
    
    // Check if there's already a user signed in
    const currentUser = auth.currentUser;
    
    if (currentUser) {
      // User is already signed in, return the UID immediately
      resolve(currentUser.uid);
    } else {
      // User might not be immediately available, so we'll wait for the auth state to change
      const unsubscribe = auth.onAuthStateChanged((user) => {
        // Unsubscribe immediately to prevent memory leaks
        unsubscribe();
        
        if (user) {
          // User is signed in
          resolve(user.uid);
        } else {
          // No user is signed in
          resolve(null);
        }
      }, (error) => {
        // Handle any errors
        reject(error);
      });
    }
  });
}

async function getTheUID() {
  const uid = await getCurrentUserUID();
  console.log(uid); // This will print: YqzQ9YCqO6YS2zL7pLkIaqBmyaj1
  return uid; // Now you have the actual string value
}


function SiteList() {
  let history = useHistory();
  const [sites, setSites] = useState([]);
  const [selectedSite, setSelectedSite] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [labourAttendance, setLabourAttendance] = useState([]);
  const [showAddAttendanceModal, setShowAddAttendanceModal] = useState(false);
  const [attendanceDate, setAttendanceDate] = useState("");
  const [formShow, setFormShow] = useState(false);
  const [allLabours, setAllLabours] = useState([]);
  const [attShift, setAttShift] = useState([]);
  const [attShiftInfo, setAttShiftInfo] = useState([]);
  const [attHours, setAttHours] = useState([]);
  const [newAttDate, setNewAttDate] = useState(null);
  const [addNewLabour, setAddNewLabour] = useState([]);
  // for new labour addition
  const [labourId, setLabourId] = useState("");
  const [labourName, setLabourName] = useState("");
  const [labourAge, setLabourAge] = useState("");
  const [labourDailyWage, setLabourDailyWage] = useState(null);
  const [labourContact, setLabourContact] = useState("");
  const [assignedSites, setAssignedSites] = useState([]);
  const [userID, setUserID] = useState(null);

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

  useEffect(() => {
    const db = getDatabase(app);
    const sitesRef = ref(db, "Sites");
    const laboursRef = ref(db, "Labours");
    console.log(sitesRef);
    
    onValue(sitesRef, (snapshot) => {
      console.log(snapshot);
      const data = snapshot.val();
      console.log(data);
      if (data) {
        const sitesArray = Object.entries(data).map(([key, value]) => ({
          id: key,
          ...value,
        }));
        setSites(sitesArray);
      }
    });
    
    async function fetchSites() {
      const uid = await getTheUID();
      console.log("User ID:", uid);
      
      if (uid) {
        const handleSitesData = (snapshot) => {
          if (snapshot.exists()) {
            const sitesData = snapshot.val();
            
            if (sitesData.Sites) {
              const sitesArray = Object.keys(sitesData.Sites).filter(site => 
                sitesData.Sites[site] === true
              );
              
              setAssignedSites(sitesArray);
              console.log("Sites loaded from Firebase:", sitesArray);
            } else {
              console.log("Sites object not found for this manager");
              setAssignedSites([]);
            }
          } else {
            console.log("No data found for this manager");
            setAssignedSites([]);
          }
        };
        
        getManagerSites(uid, handleSitesData);
        console.log(assignedSites);
      }
    }
    
    fetchSites();
  }, []);

  // Handle viewing site
  const handleViewSite = (site) => {
    setSelectedSite(site);
  };

  // Handle viewing labour attendance for a specific date
  const handleViewLabourAttendance = (date) => {
    setSelectedDate(date);
    const db = getDatabase(app);
    const labourAttendanceRef = ref(db, `Sites/${selectedSite.id}/labour-mgmt/${date}`);

    // Fetch labour attendance data
    onValue(labourAttendanceRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const labourAttendanceArray = Object.entries(data).map(([key, value]) => ({
          id: key,
          ...value,
        }));
        setLabourAttendance(labourAttendanceArray);
      } else {
        setLabourAttendance([]);
      }
    });
  };

  // Handle adding new attendance
  const handleAddAttendance = () => {
    setShowAddAttendanceModal(true);
    console.log(showAddAttendanceModal);
    const db = getDatabase(app);
    const AllLabours = ref(db, `Labours`);

    // Fetch labour attendance data
    onValue(AllLabours, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const AllLaboursArray = Object.entries(data).map(([key, value]) => ({
          id: key,
          ...value,
        }));
        console.log(AllLaboursArray);
        setAllLabours(AllLaboursArray);
      } else {
        setAllLabours([]);
      }
    });
  };

  const handleFormShow = () => {
    setFormShow(true);
  };

  const handleFormClose = () => {
    setFormShow(false);
  };

  const handleCloseAddAttendanceModal = () => {
    setShowAddAttendanceModal(false);
    setAttendanceDate("");
    setSelectedEmployee("");
    setNewAttDate("");
  };

  const handleAttInputChange = (index, event) => {
    const { name, value } = event.target;
    const updatedLabours = [...allLabours];
    updatedLabours[index][name] = value;
    setAllLabours(updatedLabours);

    if (name === 'shiftInfo') {
      const newAttShiftInfo = [...attShiftInfo];
      newAttShiftInfo[index] = value;
      setAttShiftInfo(newAttShiftInfo);
    }
    if (name === 'shift') {
      const newAttShift = [...attShift];
      newAttShift[index] = value;
      setAttShift(newAttShift);
    }
    else if (name === 'hours') {
      const newAttHours = [...attHours];
      newAttHours[index] = value;
      setAttHours(newAttHours);
    }
  };

  const handleAttendanceSubmit = (index) => {
    if (!newAttDate) {
      alert("Please fill in the date.");
      return;
    }
    if (!attShiftInfo[index]) {
      alert("Please fill in the Shift Info.");
      return;
    }
    if (!attHours[index]) {
      alert("Please fill in the Hours.");
      return;
    }
    if (!attShift[index]) {
      alert("Please fill in the Shift.");
      return;
    }

    const { id, Name } = allLabours[index];

    addLabourAttendance(selectedSite.id, newAttDate, id,
      {
        Name: Name,
        Hours: parseInt(attHours[index], 10),
        Shift_info: attShiftInfo[index],
        Shift: attShift[index]
      }
    ).then(() => {
      updateLabourWages(allLabours[index]).then(() => {
        console.log("complete");
      }).catch((e) => console.log(e));
    }).catch((e) => console.log(e));
  };

  const handleNewLabourSubmit = () => {
    if (!labourId || !labourName || !labourContact || !labourAge || !labourDailyWage) {
      alert("Please fill in all the details.");
      return;
    }
    console.log(labourId, labourName, labourContact, labourAge);

    const db = getDatabase(app);
    const laboursRef = ref(db, `Labours/${labourId}`);

    const updates = {
      Name: labourName,
      Age: labourAge,
      ContactNo: labourContact,
      daily_wage: labourDailyWage,
      total_days_worked: 0,
      total_wages_due: 0,
      total_wages_paid: 0
    };

    update(laboursRef, updates);
  };

  //Adding new labour
  const handleAddNewLabour = () => {
    setAddNewLabour(null);
  };

  // Handle back navigation
  const handleBackToSites = () => {
    setSelectedSite(null);
    setSelectedDate(null);
  };

  const handleBackToDateList = () => {
    setSelectedDate(null);
  };

  const handleNewAttDate = () => {
    setNewAttDate(null);
  };

  if (showAddAttendanceModal) {
    return (
      <Box sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
        color: isDarkTheme ? "#ffffff" : "#333",
        minHeight: "100vh",
        transition: "all 0.3s ease",
        paddingTop: "30px",
        padding: "15px"
      }}>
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
          onClick={handleCloseAddAttendanceModal}
        >
          Back to Dates
        </Button>
        
        <Typography variant="subtitle1" fontWeight="medium" sx={{
          color: isDarkTheme ? "#ffffff" : "#333"
        }}>
          Select a Date
        </Typography>
        
        <TextField
          name="Date"
          type="date"
          id="datePicker"
          value={newAttDate || ''}
          onChange={(e) => {
            setNewAttDate(e.target.value);
          }}
          fullWidth
          sx={{
            mb: 2,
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
        
        <Button 
          startIcon={<AddIcon />} 
          variant="contained" 
          color="primary" 
          sx={{
            mb: 2,
            bgcolor: '#1976D2',
            '&:hover': { bgcolor: '#1565C0' },
            textTransform: 'none',
            color: '#ffffff'
          }}
          onClick={handleFormShow}
        >
          New Labour
        </Button>
        
        <Typography variant="h5" fontWeight="bold" sx={{
          mb: 2,
          color: isDarkTheme ? "#ffffff" : "#333"
        }}>
          Existing Labours
        </Typography>
        
        <ExistingLabours allLabours={allLabours} attendanceDate={newAttDate} selectedSite={selectedSite} />
        
        <TableContainer component={Paper} sx={{
          backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
          '& .MuiTableHead-root': {
            backgroundColor: isDarkTheme ? '#555' : 'grey.200'
          },
          '& .MuiTableCell-head': {
            color: isDarkTheme ? "#ffffff" : "#333",
            fontWeight: 600
          },
          '& .MuiTableCell-body': {
            color: isDarkTheme ? "#ffffff" : "#333",
            borderBottom: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
          },
          '& .MuiTableRow-root:hover': {
            backgroundColor: isDarkTheme ? "#4a4a4a" : 'grey.100'
          }
        }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Labour ID</TableCell>
                <TableCell>Labour Name</TableCell>
                <TableCell>Shift info</TableCell>
                <TableCell>Hours</TableCell>
                <TableCell>Shift</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {allLabours.map((row, index) => (
                <TableRow key={index}>
                  <TableCell sx={{ fontWeight: 'medium', color: isDarkTheme ? "#ffffff" : "#333" }}>{row.id}</TableCell>
                  <TableCell sx={{ color: isDarkTheme ? "#ffffff" : "#333" }}>{row.Name}</TableCell>
                  <TableCell>
                    <FormControl fullWidth size="small">
                      <Select
                        name="shiftInfo"
                        value={attShiftInfo[index] || ''}
                        onChange={(e) => handleAttInputChange(index, e)}
                        sx={{
                          backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                          color: isDarkTheme ? "#ffffff" : "#333",
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: isDarkTheme ? "#666" : "#ccc"
                          },
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                          }
                        }}
                      >
                        <MenuItem value="">Select Shift Info</MenuItem>
                        <MenuItem value="Half Day">Half Day</MenuItem>
                        <MenuItem value="Full Day">Full Day</MenuItem>
                        <MenuItem value="Absent">Absent</MenuItem>
                      </Select>
                    </FormControl>
                  </TableCell>
                  <TableCell>
                    <TextField
                      type="number"
                      name="hours"
                      value={attHours[index] || ''}
                      onChange={(e) => handleAttInputChange(index, e)}
                      size="small"
                      fullWidth
                      inputProps={{ min: "0" }}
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
                  </TableCell>
                  <TableCell>
                    <FormControl fullWidth size="small">
                      <Select
                        name="shift"
                        value={attShift[index] || ''}
                        onChange={(e) => handleAttInputChange(index, e)}
                        sx={{
                          backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                          color: isDarkTheme ? "#ffffff" : "#333",
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: isDarkTheme ? "#666" : "#ccc"
                          },
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                          }
                        }}
                      >
                        <MenuItem value="">Select Shift</MenuItem>
                        <MenuItem value="Morning">Morning</MenuItem>
                        <MenuItem value="Evening">Evening</MenuItem>
                        <MenuItem value="Absent">Absent</MenuItem>
                      </Select>
                    </FormControl>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="contained"
                      color="primary"
                      sx={{
                        bgcolor: '#1976D2',
                        '&:hover': { bgcolor: '#1565C0' },
                        textTransform: 'none',
                        color: '#ffffff'
                      }}
                      onClick={() => handleAttendanceSubmit(index)}
                    >
                      Submit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        
        <Dialog open={formShow} onClose={handleFormClose} maxWidth="md" fullWidth sx={{
          '& .MuiDialog-paper': {
            backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
            color: isDarkTheme ? "#ffffff" : "#333"
          }
        }}>
          <DialogTitle sx={{
            bgcolor: isDarkTheme ? '#1976D2' : '#1976D2',
            color: 'white',
            fontSize: '1.25rem',
            fontWeight: 600,
            py: 2,
            px: 3
          }}>Labour Registration</DialogTitle>
          <DialogContent sx={{
            backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
            color: isDarkTheme ? "#ffffff" : "#333"
          }}>
            <Box component="form" sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Labour ID"
                    name="labourId"
                    value={labourId}
                    onChange={(e) => {
                      setLabourId(e.target.value);
                    }}
                    required
                    margin="normal"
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
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Name"
                    name="name"
                    value={labourName}
                    onChange={(e) => {
                      setLabourName(e.target.value);
                    }}
                    required
                    margin="normal"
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
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Age"
                    name="age"
                    type="number"
                    value={labourAge}
                    onChange={(e) => {
                      setLabourAge(e.target.value);
                    }}
                    inputProps={{ min: "18", max: "100" }}
                    margin="normal"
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
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Contact Number"
                    name="contactNumber"
                    value={labourContact}
                    onChange={(e) => {
                      setLabourContact(e.target.value);
                    }}
                    margin="normal"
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
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Daily Wage"
                    name="dailyWage"
                    type="number"
                    value={labourDailyWage || ''}
                    onChange={(e) => {
                      setLabourDailyWage(parseInt(e.target.value, 10));
                    }}
                    margin="normal"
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
                </Grid>
              </Grid>
            </Box>
          </DialogContent>
          <DialogActions sx={{
            backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
            borderTop: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
          }}>
            <Button variant="outlined" color="secondary" onClick={handleFormClose} sx={{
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
              startIcon={<SaveIcon />} 
              variant="contained" 
              color="primary" 
              sx={{
                bgcolor: '#1976D2',
                '&:hover': { bgcolor: '#1565C0' },
                textTransform: 'none',
                color: '#ffffff'
              }}
              onClick={handleNewLabourSubmit}
            >
              Save
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  }

  if (selectedDate) {
    return (
      <Container style={{
        backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
        color: isDarkTheme ? "#ffffff" : "#333",
        minHeight: "100vh",
        transition: "all 0.3s ease",
        paddingTop: "30px",
        padding: "15px"
      }}>
        <Button 
          startIcon={<ArrowBackIcon />} 
          variant="contained" 
          color="secondary" 
          sx={{
            mb: 4,
            backgroundColor: isDarkTheme ? "#555" : undefined,
            color: isDarkTheme ? "#ffffff" : undefined,
            '&:hover': {
              backgroundColor: isDarkTheme ? "#666" : undefined
            }
          }}
          onClick={handleBackToDateList}
        >
          Back to Dates
        </Button>
        <Typography variant="h4" sx={{
          mb: 3,
          color: isDarkTheme ? "#ffffff" : "#333",
          fontWeight: 600
        }}>
          Labour Attendance for {selectedDate}
        </Typography>
        <TableContainer component={Paper} sx={{
          mb: 3,
          backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
          '& .MuiTableHead-root': {
            backgroundColor: isDarkTheme ? '#555' : '#f5f5f5'
          },
          '& .MuiTableCell-head': {
            color: isDarkTheme ? "#ffffff" : "#333",
            fontWeight: 600
          },
          '& .MuiTableCell-body': {
            color: isDarkTheme ? "#ffffff" : "#333",
            borderBottom: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
          }
        }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Hours</TableCell>
                <TableCell>Shift</TableCell>
                <TableCell>Shift Info</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {labourAttendance.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.Name}</TableCell>
                  <TableCell>{item.Hours}</TableCell>
                  <TableCell>{item.Shift}</TableCell>
                  <TableCell>{item.Shift_info}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <Button 
          startIcon={<AddIcon />} 
          variant="contained" 
          color="primary" 
          sx={{
            bgcolor: '#1976D2',
            '&:hover': { bgcolor: '#1565C0' },
            textTransform: 'none',
            color: '#ffffff'
          }}
          onClick={handleAddAttendance}
        >
          New - Attendance
        </Button>
      </Container>
    );
  }

  if (selectedSite) {
    const labourDates = Object.keys(selectedSite["labour-mgmt"] || {});

    return (
      <Container style={{
        backgroundColor: isDarkTheme ? "#2d2d2d" : "#f8f9fa",
        color: isDarkTheme ? "#ffffff" : "#333",
        minHeight: "100vh",
        transition: "all 0.3s ease",
        paddingTop: "30px",
        padding: "15px"
      }}>
        <Button 
          startIcon={<ArrowBackIcon />} 
          variant="contained" 
          color="secondary" 
          sx={{
            mb: 4,
            backgroundColor: isDarkTheme ? "#555" : undefined,
            color: isDarkTheme ? "#ffffff" : undefined,
            '&:hover': {
              backgroundColor: isDarkTheme ? "#666" : undefined
            }
          }}
          onClick={handleBackToSites}
        >
          Back to Sites
        </Button>
        <Typography variant="h4" sx={{
          mb: 3,
          color: isDarkTheme ? "#ffffff" : "#333",
          fontWeight: 600
        }}>
          Labour Management: {selectedSite.id} Site
        </Typography>
        <Box sx={{ display: "flex", gap: 2, mb: 4 }}>
          <Button 
            startIcon={<AddIcon />} 
            variant="contained" 
            color="primary" 
            sx={{
              bgcolor: '#1976D2',
              '&:hover': { bgcolor: '#1565C0' },
              textTransform: 'none',
              color: '#ffffff'
            }}
            onClick={() => history.push(`labor/attendance`)}
          >
            New - Attendance
          </Button>
          <Button 
            variant="contained" 
            color="secondary" 
            sx={{
              backgroundColor: isDarkTheme ? "#757575" : "#757575",
              '&:hover': { backgroundColor: isDarkTheme ? "#616161" : "#616161" },
              textTransform: 'none',
              color: '#ffffff'
            }}
            onClick={handleAddAttendance}
          >
            Pay a labour
          </Button>
        </Box>

        <Typography variant="h4" sx={{
          mb: 3,
          color: isDarkTheme ? "#ffffff" : "#333",
          fontWeight: 600
        }}>
          Labour Attendance
        </Typography>
        <Grid container spacing={3}>
          {labourDates.map((date, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card sx={{
                height: '100%',
                borderRadius: 2,
                boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
                backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                transition: 'all 0.2s ease'
              }}>
                <CardContent sx={{
                  color: isDarkTheme ? "#ffffff" : "#333"
                }}>
                  <Typography variant="h5" gutterBottom sx={{
                    color: isDarkTheme ? "#ffffff" : "#333",
                    fontWeight: 600
                  }}>
                    {date}
                  </Typography>
                </CardContent>
                <CardActions>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    sx={{
                      bgcolor: '#1976D2',
                      '&:hover': { bgcolor: '#1565C0' },
                      textTransform: 'none',
                      color: '#ffffff'
                    }}
                    onClick={() => handleViewLabourAttendance(date)}
                  >
                    View Attendance
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    );
  }

  console.log(sites);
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
        color: isDarkTheme ? "#ffffff" : "#333",
        fontWeight: 600
      }}>
        Ongoing Sites
      </Typography>
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: 2.5,
        '& > *': {
          minWidth: 0 // Prevent grid blowout
        }
      }}>
        {sites
          .filter(site => assignedSites.includes(site.id))
          .map((site) => (
            <Card key={site.id} sx={{
              width: '100%',
              maxWidth: 320,
              borderRadius: 2,
              boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
              backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
              border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
              },
              display: 'flex',
              flexDirection: 'column',
              height: 'auto',
              minHeight: 180
            }}>
              <CardContent sx={{
                p: 2.5,
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                color: isDarkTheme ? "#ffffff" : "#333"
              }}>
                <Box sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  mb: 1.5,
                  flexShrink: 0
                }}>
                  <Typography variant="h6" sx={{
                    fontWeight: 600,
                    color: isDarkTheme ? "#ffffff" : '#333',
                    fontSize: '1.1rem',
                    lineHeight: 1.3
                  }}>
                    {site.id}
                  </Typography>
                  <Box sx={{
                    bgcolor: isDarkTheme ? 'rgba(25, 118, 210, 0.2)' : '#E3F2FD',
                    color: isDarkTheme ? '#4FC3F7' : '#1976D2',
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 3,
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    ml: 1
                  }}>
                    Active
                  </Box>
                </Box>

                <Typography variant="body2" sx={{
                  mb: 2,
                  fontSize: '0.875rem',
                  lineHeight: 1.4,
                  flexGrow: 1,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  color: isDarkTheme ? "#cccccc" : "text.secondary"
                }}>
                  {site.description}
                </Typography>

                <Box sx={{
                  mt: 'auto',
                  pt: 1.5
                }}>
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={() => history.push(`/admin/${site.id}`)}
                    sx={{
                      bgcolor: '#1976D2',
                      '&:hover': { bgcolor: '#1565C0' },
                      textTransform: 'none',
                      fontWeight: 500,
                      py: 1,
                      fontSize: '0.875rem',
                      borderRadius: 1.5,
                      color: '#ffffff'
                    }}
                  >
                    View Site
                  </Button>
                </Box>
              </CardContent>
            </Card>
          ))}
      </Box>
    </Container>
  );
}

export default SiteList;

// import React, { useEffect, useState } from "react";
// import { getDatabase, ref, onValue, set, update } from "firebase/database";
// import app from "../firebase";
// // react-bootstrap components
// import { Card, Container, Row, Col, Table, Modal, Form } from "react-bootstrap";
// import ExistingLabours from "./ExistingLabours/ExistingLabours";
// import { addLabourAttendance } from "service/attendance";
// import { updateLabourWages } from "service/attendance";
// import { useHistory } from "react-router-dom/cjs/react-router-dom";
// import { Button } from "@mui/material";
// import AddIcon from '@mui/icons-material/Add';
// import SaveIcon from '@mui/icons-material/Save';
// import ArrowBackIcon from '@mui/icons-material/ArrowBack';
// import { getAuth } from 'firebase/auth';
// import { getManagerSites } from "../service/managers";

// function getCurrentUserUID() {
//   return new Promise((resolve, reject) => {
//     const auth = getAuth();
    
//     // Check if there's already a user signed in
//     const currentUser = auth.currentUser;
    
//     if (currentUser) {
//       // User is already signed in, return the UID immediately
//       resolve(currentUser.uid);
//     } else {
//       // User might not be immediately available, so we'll wait for the auth state to change
//       const unsubscribe = auth.onAuthStateChanged((user) => {
//         // Unsubscribe immediately to prevent memory leaks
//         unsubscribe();
        
//         if (user) {
//           // User is signed in
//           resolve(user.uid);
//         } else {
//           // No user is signed in
//           resolve(null);
//         }
//       }, (error) => {
//         // Handle any errors
//         reject(error);
//       });
//     }
//   });
// }

// async function getTheUID() {
//   const uid = await getCurrentUserUID();
//   console.log(uid); // This will print: YqzQ9YCqO6YS2zL7pLkIaqBmyaj1
//   return uid; // Now you have the actual string value
// }


// function SiteList() {
//   let history = useHistory();
//   const [sites, setSites] = useState([]);
//   const [selectedSite, setSelectedSite] = useState(null);
//   const [selectedDate, setSelectedDate] = useState(null);
//   const [selectedEmployee, setSelectedEmployee] = useState(null);
//   const [labourAttendance, setLabourAttendance] = useState([]);
//   const [showAddAttendanceModal, setShowAddAttendanceModal] = useState(false);
//   const [attendanceDate, setAttendanceDate] = useState("");
//   const [formShow, setFormShow] = useState("");
//   const [allLabours, setAllLabours] = useState([]);
//   const [attShift, setAttShift] = useState([]);
//   const [attShiftInfo, setAttShiftInfo] = useState([]);
//   const [attHours, setAttHours] = useState([]);
//   const [newAttDate, setNewAttDate] = useState(null);
//   const [addNewLabour, setAddNewLabour] = useState([]);
//   // const [newLabour, setNewLabour] = useState([]);
//   // for new labour addition
//   const [labourId, setLabourId] = useState([]);
//   const [labourName, setLabourName] = useState([]);
//   const [labourAge, setLabourAge] = useState([]);
//   const [labourDailyWage, setLabourDailyWage] = useState(null);
//   const [labourContact, setLabourContact] = useState([]);
//   const [assignedSites, setAssignedSites] = useState([]);
//   const [userID, setUserID] = useState(null);
//   // const [labour, setAttHours] = useState([]);
//   // const [labour, setNewAttDate] = useState([]);
//   // const [labour, setAddNewLabour] = useState([]);
//   // Fetch sites and employees from Firebase

//   // const user_ID = getTheUID();
//   // console.log("User ID:", user_ID);

//   useEffect(() => {
//     const db = getDatabase(app);
//     const sitesRef = ref(db, "Sites");
//     const laboursRef = ref(db, "Labours");
//     console.log(sitesRef)
//     // Fetch sites
//     // ref(db, "Sites").on("value", (snapshot) => {
//     //   console.log(snapshot)
//     // })
//     onValue(sitesRef, (snapshot) => {
//       console.log(snapshot)
//       const data = snapshot.val();
//       console.log(data)
//       if (data) {
//         const sitesArray = Object.entries(data).map(([key, value]) => ({
//           id: key,
//           ...value,
//         }));
//         setSites(sitesArray);
//       }
      
//     });
//     async function fetchSites() {
//       const uid = await getTheUID();
//       // setUserID(uid);
//       // console.log("User ID:", uid);
      
//       // Now you can use this uid to fetch other data
//       // For example, if you want to fetch sites:
//       console.log("User ID:", uid);
//       if (uid) {
//         const handleSitesData = (snapshot) => {
//           if (snapshot.exists()) {
//             const sitesData = snapshot.val();
            
//             // Check if Sites exists in the data
//             if (sitesData.Sites) {
//               // Convert the Sites object to an array of site names
//               const sitesArray = Object.keys(sitesData.Sites).filter(site => 
//                 sitesData.Sites[site] === true
//               );
              
//               setAssignedSites(sitesArray);
//               console.log("Sites loaded from Firebase:", sitesArray);
//             } else {
//               console.log("Sites object not found for this manager");
//               setAssignedSites([]);
//             }
//           } else {
//             console.log("No data found for this manager");
//             setAssignedSites([]);
//           }
//         };
        
//         getManagerSites(uid, handleSitesData);
//       console.log(assignedSites);
//       }
      
//     }
    
//     fetchSites();
//     // if (userID) {
//     //   // Create a callback function to handle the data
//     //   const handleSitesData = (snapshot) => {
//     //     if (snapshot.exists()) {
//     //       const sitesData = snapshot.val();
          
//     //       // Check if Sites exists in the data
//     //       if (sitesData.Sites) {
//     //         // Convert the Sites object to an array of site names
//     //         const sitesArray = Object.keys(sitesData.Sites).filter(site => 
//     //           sitesData.Sites[site] === true
//     //         );
            
//     //         setAssignedSites(sitesArray);
//     //         console.log("Sites loaded from Firebase:", sitesArray);
//     //       } else {
//     //         console.log("Sites object not found for this manager");
//     //         setAssignedSites([]);
//     //       }
//     //     } else {
//     //       console.log("No data found for this manager");
//     //       setAssignedSites([]);
//     //     }
//     //   };
//     //   getManagerSites(user_ID, handleSitesData);
//     // }
      
//     // Fetch employees
//     // onValue(laboursRef, (snapshot) => {
//     //   const data_labour = snapshot.val();
//     //   if (data_labour) {
//     //     const laboursArray = Object.entries(data_labour).map(([key, value]) => ({
//     //       id: key,
//     //       ...value,
//     //     }));
//     //     setLabours(laboursArray);
//     //   }
//     // });
//   }, []);

  

//   // Handle viewing site
//   const handleViewSite = (site) => {
//     setSelectedSite(site);
//   };

//   // Handle viewing labour attendance for a specific date
//   const handleViewLabourAttendance = (date) => {
//     setSelectedDate(date);
//     const db = getDatabase(app);
//     const labourAttendanceRef = ref(db, `Sites/${selectedSite.id}/labour-mgmt/${date}`);

//     // Fetch labour attendance data
//     onValue(labourAttendanceRef, (snapshot) => {
//       const data = snapshot.val();
//       if (data) {
//         const labourAttendanceArray = Object.entries(data).map(([key, value]) => ({
//           id: key,
//           ...value,
//         }));
//         setLabourAttendance(labourAttendanceArray);
//       } else {
//         setLabourAttendance([]);
//       }
//     });
//   };

//   // Handle adding new attendance
//   const handleAddAttendance = () => {
//     setShowAddAttendanceModal(true);
//     console.log(showAddAttendanceModal)
//     const db = getDatabase(app);
//     const AllLabours = ref(db, `Labours`);

//     // Fetch labour attendance data
//     onValue(AllLabours, (snapshot) => {
//       const data = snapshot.val();
//       if (data) {
//         const AllLaboursArray = Object.entries(data).map(([key, value]) => ({
//           id: key,
//           ...value,
//         }));
//         console.log(AllLaboursArray)
//         setAllLabours(AllLaboursArray);
//       } else {
//         setAllLabours([]);
//       }
//     });

//   };
//   const handleFormShow = () => {
//     setFormShow(true);
//   };
//   const handleFormClose = () => {
//     setFormShow(false);
//   };


//   const handleCloseAddAttendanceModal = () => {
//     setShowAddAttendanceModal(false);
//     setAttendanceDate("");
//     setSelectedEmployee("");
//     setNewAttDate("");
//     // console.log(showAddAttendanceModal)
//   };

//   const handleAttInputChange = (index, event) => {
//     const { name, value } = event.target;
//     const updatedLabours = [...allLabours];
//     updatedLabours[index][name] = value;
//     setAllLabours(updatedLabours);

//     if (name === 'shiftInfo') {
//       const newAttShiftInfo = [...attShiftInfo];
//       newAttShiftInfo[index] = value;
//       setAttShiftInfo(newAttShiftInfo);
//     }
//     if (name === 'shift') {
//       const newAttShift = [...attShift];
//       newAttShift[index] = value;
//       setAttShift(newAttShift);
//     }
//     else if (name === 'hours') {
//       const newAttHours = [...attHours];
//       newAttHours[index] = value;
//       setAttHours(newAttHours);
//     }
//   };

//   const handleAttendanceSubmit = (index) => {
//     if (!newAttDate[index]) {
//       alert("Please fill in the date.");
//       return;
//     }
//     if (!attShiftInfo[index]) {
//       alert("Please fill in the Shoft Info.");
//       return;
//     }
//     if (!attHours[index]) {
//       alert("Please fill in the Hours.");
//       return;
//     }
//     if (!attShift[index]) {
//       alert("Please fill in the Shift.");
//       return;
//     }

//     const { id, Name } = allLabours[index];
//     // const attHours = allLabours[index].hours;
//     // const attShift = allLabours[index].attendance;

//     addLabourAttendance(selectedSite.id, newAttDate, id,
//       {
//         Name: Name,
//         Hours: parseInt(attHours[index], 10),
//         Shift_info: attShiftInfo[index],
//         Shift: attShift[index]
//       }
//     ).then(() => {
//       updateLabourWages(allLabours[index]).then(() => {
//         console.log("complete")
//       }).catch((e) => console.log(e))
//     }).catch((e) => console.log(e))

//     // const db = getDatabase(app);
//     // const attendanceRef = ref(db, `Sites/${selectedSite.id}/labour-mgmt/${newAttDate}/`);
//     // const updates = selectedSite.hasOwnProperty('labour-mgmt').newAttDate ? { ...selectedSite['labour-mgmt'].newAttDate } : {};

//     // updates[id] = {
//     //   Name: Name,
//     //   Hours: parseInt(attHours[index], 10),
//     //   Shift_info: attShiftInfo[index],
//     //   Shift: attShift[index]
//     // };
//     // console.log(index);
//     // console.log(attendanceRef);
//     // console.log(id, " ", Name);
//     // console.log(attHours[index], " ", attShift[index]);

//     // update(attendanceRef, updates)
//     //   .then(() => {
//     //     alert("Attendance added successfully!");
//     //     // handleCloseAddAttendanceModal();
//     //   })
//     //   .catch((error) => {
//     //     console.error("Error adding attendance:", error);
//     //     alert("Failed to add attendance. Please try again.");
//     //   });
//   };

//   const handleNewLabourSubmit = () => {
//     if (!labourId || !labourName || !labourContact || !labourAge || !labourDailyWage) {
//       alert("Please fill in all the details.");
//       return;
//     }
//     console.log(labourId, labourName, labourContact, labourAge);

//     const db = getDatabase(app);
//     const laboursRef = ref(db, `Labours/${labourId}`);
//     // const updates = selectedSite.hasOwnProperty('labour-mgmt').newAttDate ? { ...selectedSite['labour-mgmt'].newAttDate } : {};

//     const updates = {
//       Name: labourName,
//       Age: labourAge,
//       ContactNo: labourContact,
//       daily_wage: labourDailyWage,
//       total_days_worked: 0,
//       total_wages_due: 0,
//       total_wages_paid: 0
//     };

//     update(laboursRef, updates)
//   }
//   //Adding new labour
//   const handleAddNewLabour = () => {
//     // console.log("New Labour!")
//     setAddNewLabour(null);
//   }
//   // Handle back navigation
//   const handleBackToSites = () => {
//     setSelectedSite(null);
//     setSelectedDate(null);
//   };

//   const handleBackToDateList = () => {
//     setSelectedDate(null);
//   };
//   const handleNewAttDate = () => {
//     setNewAttDate(null);
//   };

//   if (showAddAttendanceModal) {
//     // console.log("Working!")
//     return (
//       <div className="flex flex-col space-y-2">
//         <Button startIcon = {<ArrowBackIcon fontSize="small"/>} variant="contained" color="secondary" className="mb-4" onClick={handleCloseAddAttendanceModal}>
//           Back to Dates
//         </Button>
//         <h6></h6>
//         <label htmlFor="datePicker" className="text-sm font-medium">
//           Select a Date
//         </label>
//         <input
//           name="Date"
//           type="date"
//           id="datePicker"
//           value={newAttDate}
//           // onChange={handleNewAttDate}
//           onChange={(e) => {
//             setNewAttDate(e.target.value);
//           }}
//           // onChange={(e) => handleAttInputChange(index, e)}
//           className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//         />
//         <h5></h5>
//         <Button startIcon = {<AddIcon fontSize="small"/>} variant="contained" color="primary" className="mb-4" onClick={handleFormShow}>
//           New Labour
//         </Button>
//         <h4><b>Existing Labours</b></h4>
//         <ExistingLabours allLabours={allLabours} attendanceDate={newAttDate} selectedSite={selectedSite} />
//         <table className="w-full border-collapse border">
//           <thead>
//             <tr className="bg-gray-200">
//               <th className="border p-2">Labour ID</th>
//               <th className="border p-2">Labour Name</th>
//               <th className="border p-2">Shift info</th>
//               <th className="border p-2">Hours</th>
//               <th className="border p-2">Shift</th>
//               <th className="border p-2">Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {allLabours.map((row, index) => (
//               <tr key={index} className="hover:bg-gray-50">
//                 <td className="border p-2 font-medium">{row.id}</td>
//                 <td className="border p-2">{row.Name}</td>
//                 <td className="border p-2">
//                   <select
//                     name="shiftInfo"
//                     value={row.attendance}
//                     // onChange={(e) => {setAttShift(e.target.value);
//                     // }}
//                     onChange={(e) => handleAttInputChange(index, e)}
//                     className="w-full p-1 border rounded"
//                   >
//                     <option value="">Select Shift Info</option>
//                     <option value="Half Day">Half Day</option>
//                     <option value="Full Day">Full Day</option>
//                     <option value="Absent">Absent</option>
//                   </select>
//                 </td>
//                 <td className="border p-2">
//                   <input
//                     type="number"
//                     name="hours"
//                     value={row.hours}
//                     // onChange={(e) => {setAttHours(e.target.value);
//                     // }}
//                     onChange={(e) => handleAttInputChange(index, e)}
//                     className="w-full p-1 border rounded"
//                     min="0"
//                   />
//                 </td>
//                 <td className="border p-2">
//                   <select
//                     name="shift"
//                     value={row.shift}
//                     // onChange={(e) => {setAttShift(e.target.value);
//                     // }}
//                     onChange={(e) => handleAttInputChange(index, e)}
//                     className="w-full p-1 border rounded"
//                   >
//                     <option value="">Select Shift</option>
//                     <option value="Morning">Morning</option>
//                     <option value="Evening">Evening</option>
//                     <option value="Absent">Absent</option>
//                   </select>
//                 </td>
//                 <td className="border p-2">
//                   <Button
//                     variant="contained" color="primary"
//                     className="bg-blue-500 hover:bg-blue-700 text-black font-bold py-2 px-4 rounded"
//                     onClick={() => handleAttendanceSubmit(index)}
//                   >
//                     Submit
//                   </Button>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//         <Modal show={formShow} onHide={handleFormClose} size="lg">
//           <Modal.Header closeButton>
//             <Modal.Title>Labour Registration</Modal.Title>
//           </Modal.Header>

//           <Modal.Body>
//             <Form onSubmit={handleAddNewLabour}>
//               <Row className="mb-3">
//                 <Col md={6}>
//                   <Form.Group className="mb-2">
//                     <Form.Label>Labour ID</Form.Label>
//                     <Form.Control
//                       type="text"
//                       name="labourId"
//                       value={labourId}
//                       onChange={(e) => {
//                         setLabourId(e.target.value);
//                       }}
//                       required
//                       placeholder="Enter Labour ID"
//                     />
//                   </Form.Group>
//                 </Col>
//                 <Col md={6}>
//                   <Form.Group className="mb-2">
//                     <Form.Label>Name</Form.Label>
//                     <Form.Control
//                       type="text"
//                       name="name"
//                       value={labourName}
//                       onChange={(e) => {
//                         setLabourName(e.target.value);
//                       }}
//                       required
//                       placeholder="Enter Name"
//                     />
//                   </Form.Group>
//                 </Col>
//               </Row>

//               <Row className="mb-3">
//                 <Col md={6}>
//                   <Form.Group className="mb-2">
//                     <Form.Label>Age</Form.Label>
//                     <Form.Control
//                       type="number"
//                       name="age"
//                       value={labourAge}
//                       onChange={(e) => {
//                         setLabourAge(e.target.value);
//                       }}
//                       min="18"
//                       max="100"
//                       placeholder="Enter Age"
//                     />
//                   </Form.Group>
//                 </Col>
//                 <Col md={6}>
//                   <Form.Group className="mb-2">
//                     <Form.Label>Contact Number</Form.Label>
//                     <Form.Control
//                       type="tel"
//                       name="contactNumber"
//                       value={labourContact}
//                       onChange={(e) => {
//                         setLabourContact(e.target.value);
//                       }}
//                       placeholder="Enter Contact Number"
//                     />
//                   </Form.Group>
//                 </Col>
//               </Row>

//               <Row className="mb-3">
//                 <Col md={6}>
//                   <Form.Group className="mb-2">
//                     <Form.Label>Daily Wage</Form.Label>
//                     <Form.Control
//                       type="number"
//                       name="dailyWage"
//                       value={labourDailyWage}
//                       onChange={(e) => {
//                         setLabourDailyWage(parseInt(e.target.value, 10));
//                       }}
//                       placeholder="Enter Daily Wage"
//                     />
//                   </Form.Group>
//                 </Col>
//               </Row>
//             </Form>
//           </Modal.Body>

//           <Modal.Footer>
//             <Button variant="outlined" color="secondary" onClick={handleFormClose}>
//               Close
//             </Button>
//             <Button startIcon = {<SaveIcon fontSize="small"/>} variant="contained" color="primary" onClick={handleNewLabourSubmit}>
//               Save
//             </Button>
//           </Modal.Footer>
//           {/* </Modal> */}
//         </Modal>
//       </div>
//     );

//   }

//   if (selectedDate) {
//     return (
//       <Container fluid>
//         <Button startIcon = {<ArrowBackIcon fontSize="small"/>} variant="contained" color="secondary" className="mb-4" onClick={handleBackToDateList}>
//           Back to Dates
//         </Button>
//         <h4>Labour Attendance for {selectedDate}</h4>
//         <Table striped bordered hover>
//           <thead>
//             <tr>
//               <th>Name</th>
//               <th>Hours</th>
//               <th>Shift</th>
//               <th>Shift Info</th>
//             </tr>
//           </thead>
//           <tbody>
//             {labourAttendance.map((item, index) => (
//               <tr key={index}>
//                 <td>{item.Name}</td>
//                 <td>{item.Hours}</td>
//                 <td>{item.Shift}</td>
//                 <td>{item.Shift_info}</td>
//               </tr>
//             ))}
//           </tbody>
//         </Table>
//         <Button startIcon = {<AddIcon fontSize="small"/>} variant="contained" color="primary" className="mb-4" onClick={handleAddAttendance}>
//           New - Attendance
//         </Button>
//       </Container>
//     );
//   }

//   if (selectedSite) {
//     const labourDates = Object.keys(selectedSite["labour-mgmt"] || {});

//     return (
//       <Container fluid>
//         <Button startIcon = {<ArrowBackIcon fontSize="small"/>} variant="contained" color="secondary" className="mb-4" onClick={handleBackToSites}>
//           Back to Sites
//         </Button>
//         <h4>Labour Management: {selectedSite.id} Site</h4>
//         <div style={{ display: "flex" }}>
//           <Button startIcon = {<AddIcon fontSize="small"/>} variant="contained" color="primary" className="mb-4" onClick={() => history.push(`labor/attendance`)}>
//             New - Attendance
//           </Button>
//           <Button variant="contained" color="secondary" className="mb-4" onClick={handleAddAttendance}>
//             Pay a labour
//           </Button>
//         </div>

//         <h4>Labour Attendance</h4>
//         <Row>
//           {labourDates.map((date, index) => (
//             <Col md="4" key={index} className="mb-4">
//               <Card>
//                 <Card.Body>
//                   <Card.Title as="h5">{date}</Card.Title>
//                   <h3></h3>
//                   <Button variant="contained" color="primary" onClick={() => handleViewLabourAttendance(date)}>
//                     View Attendance
//                   </Button>
//                 </Card.Body>
//               </Card>
//             </Col>
//           ))}
//         </Row>
//       </Container>
//     );
//   }
//   console.log(sites)
//   return (
//     <Container fluid>
//       {/* <Button
//           variant="contained"
//           sx={{ backgroundColor: "#000000", color: "white" }}
//           className="ml-3"
//           onClick={() => history.replace(`labour/payStats`, { site })}
//       >
//           Payment Records
//       </Button> */}
//       <h4 className="mb-4">Ongoing Sites</h4>
//       <Row>
//         {sites
//          .filter(site => assignedSites.includes(site.id)) // Filter sites based on user access
//         .map((site) => (
//           <Col md="4" key={site.id} className="mb-4">
//             <Card>
//               <Card.Body>
//                 <Card.Title as="h5">{site.id}</Card.Title>
//                 <Card.Text>{site.description}</Card.Text>
//                 <Button variant="contained" color="primary" onClick={() => history.push(`/admin/${site.id}`)}>
//                   View Site
//                 </Button> 
//               </Card.Body>
//             </Card>
//           </Col>
//         ))}
//       </Row>
//     </Container>
//   );
// }

// export default SiteList;
