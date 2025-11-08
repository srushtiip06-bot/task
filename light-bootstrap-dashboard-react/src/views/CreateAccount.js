// import React, { useState } from 'react';
// import { useHistory } from 'react-router-dom';
// import { useAuth } from '../contexts/AuthContext';
// import { Button, TextField, Grid, Container, Card, CardContent, Typography, CircularProgress, MenuItem } from "@mui/material";
// import { enqueueSnackbar } from "notistack";
// import { addManager } from '../service/managers';
// import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";


// export default function CreateAccount() {
//   const [managerName, setManagerName] = useState('');
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');
//   const [confirmPassword, setConfirmPassword] = useState('');
//   const [error, setError] = useState('');
//   const [loading, setLoading] = useState(false);
//   const { signup } = useAuth();
//   const history = useHistory();

//   async function handleSubmit(e) {
//     e.preventDefault();
//     if (password !== confirmPassword) {
//       return setError('Passwords do not match');
//     }
//     if (password.length < 6) {
//       return setError('Password must be at least 6 characters');
//     }

//     try {
//       setError('');
//       setLoading(true);
//       const auth = getAuth(); // Get the Firebase Auth instance
//       const userCredential = await createUserWithEmailAndPassword(auth, username, password);
//       const userId = userCredential.user.uid;
//       // const userCredential = await signup(username, password);
//       // const userId = userCredential.user.uid;
//       console.log("User created successfully! UID:", userId);

//       const newManager = { Name: managerName, Email: username };
//       addManager(userId, newManager)
//         .then(() => {
//           console.log("Manager added successfully");
//           enqueueSnackbar("New Manager added successfully", { variant: "success" });
//         })
//         .catch(error => {
//           console.error("Error Adding Manager:", error);
//         });
//       history.replace('/admin/management');
//     } catch (error) {
//       console.error('Signup Error:', error);
//       if (error.code === 'auth/email-already-in-use') {
//         setError('Username already exists. Please choose another one.');
//       } else {
//         setError('Failed to create an account.');
//       }
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <Container maxWidth="sm">
//       <Button sx = {{mb:2}} variant="contained" color="primary" onClick={() => history.replace(`/admin/management`)}>
//         Back
//       </Button>
//       <Card sx={{ mt: 1, p: 1, borderRadius: 2 }}>
//         <CardContent>
//           <Typography sx={{mb:3}} variant="h4" align="center" gutterBottom>
//             Create Account
//           </Typography>
//           {error && <Typography color="error">{error}</Typography>}
//           <form onSubmit={handleSubmit}>
//             <Grid container spacing={2}>
//               <Grid item xs={12}>
//                 <TextField
//                   fullWidth
//                   variant="filled"
//                   label="Name"
//                   value={managerName}
//                   onChange={(e) => setManagerName(e.target.value)}
//                   required
//                 />
//               </Grid>
//               <Grid item xs={12}>
//                 <TextField
//                   fullWidth
//                   variant="filled"
//                   label="Email (Username)"
//                   type="email"
//                   value={username}
//                   onChange={(e) => setUsername(e.target.value)}
//                   required
//                 />
//               </Grid>
//               <Grid item xs={12}>
//                 <TextField
//                   fullWidth
//                   variant="filled"
//                   label="Password"
//                   type="password"
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   required
//                 />
//               </Grid>
//               <Grid item xs={12}>
//                 <TextField
//                   fullWidth
//                   variant="filled"
//                   label="Confirm Password"
//                   type="password"
//                   value={confirmPassword}
//                   onChange={(e) => setConfirmPassword(e.target.value)}
//                   required
//                 />
//               </Grid>
//             </Grid>
//             <Button
//               type="submit"
//               variant="contained"
//               color="primary"
//               fullWidth
//               sx={{ mt: 3 }}
//               disabled={loading}
//             >
//               {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Account'}
//             </Button>
//           </form>
//         </CardContent>
//       </Card>
//     </Container>
//   );
// }
import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Button,
  TextField,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress
} from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import { enqueueSnackbar } from "notistack";
import { addManager } from '../service/managers';

import { getAuth, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { initializeApp as initSecondaryApp, getApps } from "firebase/app";
import { firebaseConfig } from "../firebase"; // import only config

export default function CreateAccount({ isOpen, onClose }) {
  const [managerName, setManagerName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const history = useHistory();

  // Dark theme detection
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  useEffect(() => {
    const checkDarkTheme = () => {
      setIsDarkTheme(document.body.classList.contains('dark-theme'));
    };

    checkDarkTheme();
    const observer = new MutationObserver(checkDarkTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();

    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }

    if (password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    try {
      setError('');
      setLoading(true);

      // Initialize secondary app if not already created
      const secondaryApp =
        getApps().find(app => app.name === 'Secondary') ||
        initSecondaryApp(firebaseConfig, 'Secondary');

      const secondaryAuth = getAuth(secondaryApp);

      // Create user
      const userCredential = await createUserWithEmailAndPassword(
        secondaryAuth,
        username,
        password
      );
      const userId = userCredential.user.uid;

      // Add manager
      const newManager = { Name: managerName, Email: username };
      await addManager(userId, newManager);

      enqueueSnackbar("New Manager added successfully", { variant: "success" });

      // Sign out secondary user
      await signOut(secondaryAuth);

      // Close modal and refresh the management page
      onClose();
      window.location.reload(); // Refresh to show new manager in the list
    } catch (error) {
      console.error('Signup Error:', error);
      if (error.code === 'auth/email-already-in-use') {
        setError('Username already exists. Please choose another one.');
      } else {
        setError('Failed to create an account.');
      }
    } finally {
      setLoading(false);
    }
  }

  // Only render if modal is open
  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onClose={onClose} maxWidth="sm" fullWidth sx={{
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
      }}>
        Create Account
        <IconButton
          aria-label="close"
          onClick={onClose}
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
        pt: 3
      }}>
        <Card sx={{
          boxShadow: 'none',
          backgroundColor: 'transparent',
          border: 'none'
        }}>
          <CardContent sx={{
            color: isDarkTheme ? "#ffffff" : "#333",
            p: 0
          }}>
            {error && <Typography color="error" sx={{
              color: isDarkTheme ? "#ff6b6b" : "#d32f2f",
              mb: 2
            }}>{error}</Typography>}
            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    variant="filled"
                    label="Name"
                    value={managerName}
                    onChange={(e) => setManagerName(e.target.value)}
                    required
                    sx={{
                      '& .MuiInputLabel-root': {
                        color: isDarkTheme ? "#ffffff" : "#333"
                      },
                      '& .MuiFilledInput-root': {
                        backgroundColor: isDarkTheme ? "#555" : "#f5f5f5",
                        color: isDarkTheme ? "#ffffff" : "#333",
                        '&:before': {
                          borderBottomColor: isDarkTheme ? "#666" : "#ccc"
                        },
                        '&:after': {
                          borderBottomColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                        },
                        '&:hover:before': {
                          borderBottomColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                        }
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    variant="filled"
                    label="Email (Username)"
                    type="email"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    sx={{
                      '& .MuiInputLabel-root': {
                        color: isDarkTheme ? "#ffffff" : "#333"
                      },
                      '& .MuiFilledInput-root': {
                        backgroundColor: isDarkTheme ? "#555" : "#f5f5f5",
                        color: isDarkTheme ? "#ffffff" : "#333",
                        '&:before': {
                          borderBottomColor: isDarkTheme ? "#666" : "#ccc"
                        },
                        '&:after': {
                          borderBottomColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                        },
                        '&:hover:before': {
                          borderBottomColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                        }
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    variant="filled"
                    label="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    sx={{
                      '& .MuiInputLabel-root': {
                        color: isDarkTheme ? "#ffffff" : "#333"
                      },
                      '& .MuiFilledInput-root': {
                        backgroundColor: isDarkTheme ? "#555" : "#f5f5f5",
                        color: isDarkTheme ? "#ffffff" : "#333",
                        '&:before': {
                          borderBottomColor: isDarkTheme ? "#666" : "#ccc"
                        },
                        '&:after': {
                          borderBottomColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                        },
                        '&:hover:before': {
                          borderBottomColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                        }
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    variant="filled"
                    label="Confirm Password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    sx={{
                      '& .MuiInputLabel-root': {
                        color: isDarkTheme ? "#ffffff" : "#333"
                      },
                      '& .MuiFilledInput-root': {
                        backgroundColor: isDarkTheme ? "#555" : "#f5f5f5",
                        color: isDarkTheme ? "#ffffff" : "#333",
                        '&:before': {
                          borderBottomColor: isDarkTheme ? "#666" : "#ccc"
                        },
                        '&:after': {
                          borderBottomColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                        },
                        '&:hover:before': {
                          borderBottomColor: isDarkTheme ? "#4FC3F7" : "#1976D2"
                        }
                      }
                    }}
                  />
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </DialogContent>

      <DialogActions sx={{
        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
        borderTop: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
      }}>
        <Button variant="outlined" color="secondary" onClick={onClose} sx={{
          color: isDarkTheme ? "#ffffff" : "#757575",
          borderColor: isDarkTheme ? "#ffffff" : "#757575",
          '&:hover': {
            borderColor: isDarkTheme ? "#cccccc" : "#616161",
            backgroundColor: isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'rgba(117, 117, 117, 0.04)'
          }
        }}>
          Cancel
        </Button>
        <Button
          type="submit"
          variant="contained"
          color="primary"
          onClick={handleSubmit}
          sx={{
            bgcolor: '#1976D2',
            '&:hover': { bgcolor: '#1565C0' },
            textTransform: 'none',
            color: '#ffffff'
          }}
          disabled={loading}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Account'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
