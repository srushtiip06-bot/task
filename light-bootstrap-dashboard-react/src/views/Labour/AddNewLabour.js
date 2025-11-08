import React from "react";
import { getDatabase, ref, update } from "firebase/database";
import app from "../../firebase";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  InputAdornment,
  MenuItem,
  Typography,
  Box
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { enqueueSnackbar } from "notistack";
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';

const AddNewLabour = (props) => {
  const { isOpen, onClose } = props;

  // Dark theme detection - Initialize immediately to prevent flash
  const [isDarkTheme, setIsDarkTheme] = React.useState(() => {
    // Check immediately if dark theme is active
    return document.body.classList.contains('dark-theme');
  });

  React.useEffect(() => {
    const checkDarkTheme = () => {
      setIsDarkTheme(document.body.classList.contains('dark-theme'));
    };

    checkDarkTheme();
    const observer = new MutationObserver(checkDarkTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  const schema = yup
    .object({
      id: yup.string().required("Please enter labour ID."),
      name: yup.string().required("Please enter labour name."),
      age: yup.number().positive().integer().required("Please enter labour age."),
      contactNumber: yup
        .string()
        .required("Please enter contact number.")
        .matches(/^[0-9]{10}$/, "Contact number must be 10 digits."),
      dailyWage: yup
        .number()
        .positive()
        .integer()
        .required("Please enter daily wage."),
    })
    .required();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      id: "",
      name: "",
      age: "",
      contactNumber: "",
      labourType: "",
      dailyWage: "",
    },
    resolver: yupResolver(schema),
  });

  const onCloseForm = () => {
    onClose();
    reset()
  }

  const handleNewLabourSubmit = async (data) => {
    const db = getDatabase(app);
    const laborRef = ref(db, `Labours/${data.id}`);

    const newLaborData = {
      Name: data.name,
      Age: data.age,
      ContactNo: data.contactNumber,
      daily_wage: data.dailyWage,
      labourType: data.labourType,
      total_days_worked: 0,
      total_wages_due: 0,
      total_wages_paid: 0,
    };

    try {
      await update(laborRef, newLaborData);
      enqueueSnackbar(`Added labour ${newLaborData.Name}`  , {
        variant: "success"
      })
      onCloseForm();
    } catch (error) {
      console.error("Error adding labour:", error);
      enqueueSnackbar("Failed to add labour" , {
        variant: "error"
      })
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onCloseForm}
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
        Labour Registration
        <Button
          onClick={onCloseForm}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: 'white',
            bgcolor: 'rgba(255, 255, 255, 0.2)',
            '&:hover': {
              bgcolor: 'rgba(255, 255, 255, 0.3)'
            },
            minWidth: 'auto',
            p: 1
          }}
        >
          <CloseIcon />
        </Button>
      </DialogTitle>

      <DialogContent sx={{
        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
        color: isDarkTheme ? "#ffffff" : "#333",
        pt: 2
      }}>
        <Box component="form" sx={{ mt: 1 }}>
          <Grid container spacing={2}>
            <Grid item xs={4}>
              <Controller
                name="id"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    variant="outlined"
                    label="Labour ID"
                    error={!!errors.id}
                    helperText={errors.id?.message}
                    fullWidth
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
                )}
              />
            </Grid>

            <Grid item xs={8}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    variant="outlined"
                    label="Labour Name"
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    fullWidth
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
                )}
              />
            </Grid>

            <Grid item xs={3}>
              <Controller
                name="age"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    variant="outlined"
                    label="Age"
                    type="number"
                    error={!!errors.age}
                    helperText={errors.age?.message}
                    fullWidth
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
                )}
              />
            </Grid>

            <Grid item xs={9}>
              <Controller
                name="contactNumber"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    variant="outlined"
                    label="Contact Number"
                    error={!!errors.contactNumber}
                    helperText={errors.contactNumber?.message}
                    fullWidth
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
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="labourType"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    variant="outlined"
                    label="Labour Type"
                    error={!!errors.labourType}
                    helperText={errors.labourType?.message}
                    fullWidth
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
                  >
                    <MenuItem value="subcontractor">Subcontractor</MenuItem>
                    <MenuItem value="soloWorker">Solo worker</MenuItem>
                  </TextField>
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="dailyWage"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    variant="outlined"
                    label="Daily Wage"
                    type="number"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">₹</InputAdornment>
                      ),
                    }}
                    error={!!errors.dailyWage}
                    helperText={errors.dailyWage?.message}
                    fullWidth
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
                )}
              />
            </Grid>
          </Grid>
        </Box>
      </DialogContent>

      <DialogActions sx={{
        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
        borderTop: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
        px: 3,
        py: 2
      }}>
        <Button
          variant="outlined"
          color="secondary"
          onClick={onCloseForm}
          sx={{
            color: isDarkTheme ? "#ffffff" : "#757575",
            borderColor: isDarkTheme ? "#ffffff" : "#757575",
            '&:hover': {
              borderColor: isDarkTheme ? "#cccccc" : "#616161",
              backgroundColor: isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'rgba(117, 117, 117, 0.04)'
            }
          }}
        >
          Close
        </Button>
        <Button
          startIcon={<SaveIcon />}
          variant="contained"
          color="primary"
          onClick={handleSubmit(handleNewLabourSubmit)}
          sx={{
            bgcolor: '#1976D2',
            '&:hover': { bgcolor: '#1565C0' },
            textTransform: 'none',
            color: '#ffffff'
          }}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddNewLabour;
