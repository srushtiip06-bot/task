// import React, { useEffect, useState } from "react";
// import { getDatabase, ref, onValue, set, update } from "firebase/database";
// import app from "../../firebase";
// // react-bootstrap components
// import { Card, Container, Row, Col, Table, Modal, Form } from "react-bootstrap";
// import ExistingLabours from "../ExistingLabours/ExistingLabours";
// // import { addLabourAttendance } from "service/attendance";
// // import { updateLabourWages } from "service/attendance";
// import { useHistory, useLocation } from "react-router-dom/cjs/react-router-dom";
// import { Controller, useForm } from "react-hook-form";
// // import { DatePicker } from '@mui/x-date-pickers/DatePicker';
// import AddNewLabour from "../Labour/AddNewLabour"
// import { useParams } from "react-router-dom/cjs/react-router-dom.min";
// import { Button } from "@mui/material";
// import AddIcon from '@mui/icons-material/Add';
// import ArrowBackIcon from '@mui/icons-material/ArrowBack';

// const AddNewAttendance = (props) => {

//     let {site : selectedSite} = useParams(); 
//     const [allLabours , setAllLabours] = useState([])
    
//     useEffect(() => {
//         const db = getDatabase(app);
//         const AllLabours = ref(db, `Labours`);
    
//         // Fetch labour attendance data
//         onValue(AllLabours, (snapshot) => {
//           const data = snapshot.val();
//           if (data) {
//             const AllLaboursArray = Object.entries(data).map(([key, value]) => ({
//               id: key,
//               ...value,
//             }));
//             // console.log(AllLaboursArray)
//             setAllLabours(AllLaboursArray);
//           } else {
//             setAllLabours([]);
//           }
//         });
//     }, [])

//     let history = useHistory();
//     let location = useLocation();
//     let site = location.state?.site;
//     let dateFromState = location.state?.date;
    
//     const [isLabourFormOpen, setIsLabourFormOpen] = useState(false);

//     const { control, handleSubmit } = useForm({
//         defaultValues: {

//         }
//     })
    
//     // Initialize date state with the date from location state if available
//     const [newAttDate, setNewAttDate] = useState(dateFromState || null);

//     return (
//         <div className="flex flex-col space-y-2">
//             <Button startIcon = {<ArrowBackIcon fontSize="small"/>} variant="contained" color="secondary" className="mb-4" onClick={() => history.replace(`/admin/${site}`)}>
//                 Back 
//             </Button>
//             <h6></h6>

//             <label htmlFor="datePicker" className="text-sm font-medium">
//                 Select a Date 
//             </label>
//             <input
//                 name="Date"
//                 type="date"
//                 id="datePicker"
//                 value={newAttDate}
//                 onChange={(e) => {
//                     setNewAttDate(e.target.value);
//                 }}
//                 className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//             />
//             <h5></h5>
//             <Button startIcon = {<AddIcon fontSize="small"/>} variant="contained" color="primary" className="mb-4" onClick={() => setIsLabourFormOpen(true)}>
//                 New Labour
//             </Button>

//             <AddNewLabour
//                 onOpen={() => setIsLabourFormOpen(true)}
//                 onClose={() => setIsLabourFormOpen(false)}
//                 isOpen={isLabourFormOpen}
//             />
//             <h4><b>Existing Labours</b></h4>
//             <ExistingLabours allLabours={allLabours} attendanceDate={newAttDate} selectedSite={selectedSite} />
//         </div>
//     );
// }

// export default AddNewAttendance;
import React, { useEffect, useState } from "react";
import { getDatabase, ref, onValue, set, update } from "firebase/database";
import app from "../../firebase";
import ExistingLabours from "../ExistingLabours/ExistingLabours";
// import { addLabourAttendance } from "service/attendance";
// import { updateLabourWages } from "service/attendance";
import { useHistory, useLocation } from "react-router-dom/cjs/react-router-dom";
import { Controller, useForm } from "react-hook-form";
import AddNewLabour from "../Labour/AddNewLabour";
import { useParams } from "react-router-dom/cjs/react-router-dom.min";

// MUI components
import { 
  Button, 
  Dialog, 
  DialogActions, 
  DialogContent, 
  DialogContentText, 
  DialogTitle,
  TextField,
  IconButton,
  Typography,
  Box
} from "@mui/material";

// MUI icons
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloseIcon from '@mui/icons-material/Close';

const AddNewAttendance = (props) => {
    let {site : selectedSite} = useParams(); 
    const [allLabours, setAllLabours] = useState([]);
    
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

    // Fetch labour data
    useEffect(() => {
        const db = getDatabase(app);
        const AllLabours = ref(db, `Labours`);
    
        onValue(AllLabours, (snapshot) => {
          const data = snapshot.val();
          if (data) {
            const AllLaboursArray = Object.entries(data).map(([key, value]) => ({
              id: key,
              ...value,
            }));
            setAllLabours(AllLaboursArray);
          } else {
            setAllLabours([]);
          }
        });
    }, []);

    let history = useHistory();
    let location = useLocation();
    let site = location.state?.site;
    let dateFromState = location.state?.date;
    
    const [isLabourFormOpen, setIsLabourFormOpen] = useState(false);
    const [showDateModal, setShowDateModal] = useState(true);
    const [newAttDate, setNewAttDate] = useState(dateFromState || "");
    const [dateSelected, setDateSelected] = useState(false);

    const { control, handleSubmit } = useForm({
        defaultValues: {}
    });
    
    const handleDateConfirm = () => {
        if (newAttDate) {
            setDateSelected(true);
            setShowDateModal(false);
        }
    };

    const handleCloseModal = () => {
        // If user has already selected a date before, just close the modal
        if (dateSelected) {
            setShowDateModal(false);
        } else {
            // If going back, return to previous page
            history.replace(`/admin/${site}`);
        }
    };

    const handleResetDate = () => {
        setShowDateModal(true);
    };

    const formatDisplayDate = (dateString) => {
        if (!dateString) return "";
        const date = new Date(dateString);
        return date.toLocaleDateString();
    };

    return (
        <Box sx={{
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
                onClick={() => history.replace(`/admin/${site}`)}
            >
                Back
            </Button>

            {/* Date Selection Dialog using MUI */}
            <Dialog
                open={showDateModal}
                onClose={handleCloseModal}
                PaperProps={{
                    sx: {
                        width: '400px',
                        maxWidth: '90%',
                        m: 2,
                        position: 'absolute',
                        top: '10%',
                        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                        color: isDarkTheme ? "#ffffff" : "#333"
                    }
                }}
            >
                <DialogTitle sx={{
                    borderBottom: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                    p: 2,
                    backgroundColor: isDarkTheme ? '#1976D2' : '#1976D2',
                    color: 'white'
                }}>
                    Select Attendance Date
                    <IconButton
                        aria-label="close"
                        onClick={handleCloseModal}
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
                    p: 3,
                    pb: 1,
                    backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                    color: isDarkTheme ? "#ffffff" : "#333"
                }}>
                    <DialogContentText sx={{
                        mb: 2,
                        color: isDarkTheme ? "#cccccc" : "#666"
                    }}>
                        Please select a date for attendance.
                    </DialogContentText>
                    <TextField
                        label="Date"
                        type="date"
                        fullWidth
                        value={newAttDate}
                        onChange={(e) => setNewAttDate(e.target.value)}
                        InputLabelProps={{
                            shrink: true,
                        }}
                        required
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
                </DialogContent>
                <DialogActions sx={{
                    p: 2,
                    borderTop: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
                    justifyContent: 'space-between',
                    backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff"
                }}>
                    <Button
                        onClick={handleCloseModal}
                        sx={{
                          color: isDarkTheme ? "#ffffff" : "#757575",
                          '&:hover': {
                            backgroundColor: isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'rgba(117, 117, 117, 0.04)'
                          }
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDateConfirm}
                        variant="contained"
                        sx={{
                          bgcolor: '#1976D2',
                          '&:hover': { bgcolor: '#1565C0' },
                          textTransform: 'none',
                          color: '#ffffff'
                        }}
                        disabled={!newAttDate}
                    >
                        Confirm
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Content shown only after date selection */}
            {dateSelected && (
                <>
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        mb: 2,
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 2
                    }}>
                        <Typography variant="h6" sx={{
                            color: isDarkTheme ? "#ffffff" : "#333",
                            fontWeight: 600
                        }}>
                            Selected Date: {formatDisplayDate(newAttDate)}
                        </Typography>
                        <Button
                            variant="outlined"
                            color="primary"
                            size="small"
                            onClick={handleResetDate}
                            sx={{
                              color: isDarkTheme ? "#4FC3F7" : "#1976d2",
                              borderColor: isDarkTheme ? "#4FC3F7" : "#1976d2",
                              '&:hover': {
                                borderColor: isDarkTheme ? "#29B6F6" : "#1565c0",
                                backgroundColor: isDarkTheme ? 'rgba(79, 195, 247, 0.1)' : 'rgba(25, 118, 210, 0.04)'
                              }
                            }}
                        >
                            Change Date
                        </Button>
                    </Box>
                    <Button
                        startIcon={<AddIcon />}
                        variant="contained"
                        color="primary"
                        sx={{
                            mb: 3,
                            bgcolor: '#1976D2',
                            '&:hover': { bgcolor: '#1565C0' },
                            textTransform: 'none',
                            color: '#ffffff'
                        }}
                        onClick={() => setIsLabourFormOpen(true)}
                    >
                        New Labour
                    </Button>

                    <AddNewLabour
                        onOpen={() => setIsLabourFormOpen(true)}
                        onClose={() => setIsLabourFormOpen(false)}
                        isOpen={isLabourFormOpen}
                    />

                    <Typography variant="h5" sx={{
                        fontWeight: 'bold',
                        mb: 2,
                        color: isDarkTheme ? "#ffffff" : "#333"
                    }}>
                        Existing Labours
                    </Typography>

                    <ExistingLabours
                        allLabours={allLabours}
                        attendanceDate={newAttDate}
                        selectedSite={selectedSite}
                    />
                </>
            )}
        </Box>
    );
}

export default AddNewAttendance;