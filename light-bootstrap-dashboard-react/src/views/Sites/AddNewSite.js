import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  IconButton
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { enqueueSnackbar } from "notistack";
import { updateEqTransaction, addRentalInvToSite, deleteTxFromSite } from "../../service/rented_inventory";
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import { useEffect } from "react";
import { getAllSites } from "../../service/sites";
import { Select, MenuItem } from '@mui/material';
import {getDatabase, ref, set } from "firebase/database";
import app from "../../firebase";

const getCurrentDateTime = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}_${String(now.getHours()).padStart(2, "0")}_${String(now.getMinutes()).padStart(2, "0")}_${String(now.getSeconds()).padStart(2, "0")}`;
};

const AddNewSiteForm = (props) => {
  const { isOpen, onClose, vendorID, transaction } = props;
  const Tx_ID = transaction?.id;
  const [siteIds, setSiteIds] = React.useState([]);
  const db = getDatabase(app);

  // Dark theme detection
  const [isDarkTheme, setIsDarkTheme] = React.useState(false);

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
    const handleSitesData = (snapshot) => {
      try {
        if (snapshot.exists()) {
          // Extract just the site IDs as an array
          const sites = Object.keys(snapshot.val());
          setSiteIds(sites);
        } else {
          setSiteIds([]);
        }
        // setLoading(false);
      } catch (err) {
        // setError(err);
        // setLoading(false);
      }
    };
    getAllSites(handleSitesData);
  }, []);
  console.log(siteIds)
  const schema = yup.object({
    siteName: yup.string().required("Site name is required"),
  }).required();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      siteName: "",
    },
    resolver: yupResolver(schema),
  });

  const onCloseForm = () => {
    onClose();
    reset();
  };

  const AddNewSite = async (data) => {
    
    try{
      const newSite = data.siteName;
      if (siteIds.includes(newSite)) {
        alert(`Site "${newSite}" already exists!`);
        return false;
      }

      // Step 2: Add new site to Sites folder
      await set(ref(db, `Sites/${newSite}`), {
        createdOn: getCurrentDateTime(),
      });
      
      // Step 3: Add new site to attendance folder
      await set(ref(db, `attendance/${newSite}`), {
        createdOn: getCurrentDateTime(),
      });
      
      // alert(`Site "${newSite}" successfully added!`);
      enqueueSnackbar(`Successfully added new site: ${newSite}`, { variant: "success" });
      onCloseForm();
      return true;
  } catch (error) {
      console.error("Error adding new site:", error);
      // alert(`Failed to add site: ${error.message}`);
      enqueueSnackbar("Failed to add site:", { variant: "error" });
      
      return false;
  }
     };

  return (
    <Dialog open={isOpen} onClose={onCloseForm} maxWidth="sm" fullWidth sx={{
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
        Add New Site
        <IconButton
          aria-label="close"
          onClick={onCloseForm}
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
        <form onSubmit={handleSubmit(AddNewSite)}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Controller
                name="siteName"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    variant="filled"
                    label="Enter Site"
                    error={!!errors.siteName}
                    helperText={errors.siteName?.message}
                    fullWidth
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
                      },
                      '& .MuiFormHelperText-root': {
                        color: isDarkTheme ? "#cccccc" : "#666"
                      }
                    }}
                  />
                )}
              />
            </Grid>
          </Grid>


          <Button
            type="submit"
            variant="contained"
            color="primary"
            startIcon={<SaveIcon fontSize="small"/>}
            sx={{
              mt: 2,
              bgcolor: '#1976D2',
              '&:hover': { bgcolor: '#1565C0' },
              textTransform: 'none',
              color: '#ffffff'
            }}
          >
            Add Site
          </Button>
        </form>
      </DialogContent>

      <DialogActions sx={{
        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
        borderTop: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0"
      }}>
        <Button variant="outlined" color="secondary" onClick={onCloseForm} sx={{
          color: isDarkTheme ? "#ffffff" : "#757575",
          borderColor: isDarkTheme ? "#ffffff" : "#757575",
          '&:hover': {
            borderColor: isDarkTheme ? "#cccccc" : "#616161",
            backgroundColor: isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'rgba(117, 117, 117, 0.04)'
          }
        }}>
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddNewSiteForm;