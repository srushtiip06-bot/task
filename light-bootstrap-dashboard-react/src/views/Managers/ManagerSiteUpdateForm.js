import React, { useState, useEffect } from "react";
import { Modal, Form } from "react-bootstrap";
import { Button, Chip, Grid, TextField, MenuItem, Select } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import {getManagerSites, updateManagerSites, removeManagerSites} from "../../service/managers";
import { getDatabase, onValue, ref} from "firebase/database"
import app from "../../firebase"
import { enqueueSnackbar } from "notistack";
import {editManagerEmails} from "../../service/sites";

const ManagerSiteUpdateForm = ({ isOpen, onClose, manager }) => {

  const [assignedSites, setAssignedSites] = useState(manager?.Sites || []);
  const [selectedSites, setSelectedSites] = useState([]);
  const [sites, setSites] = useState([]);
  console.log(manager);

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

  useEffect(() => {
    if (manager && manager.id) {
      // Create a callback function to handle the data
      const handleSitesData = (snapshot) => {
        if (snapshot.exists()) {
          const sitesData = snapshot.val();
          
          // Check if Sites exists in the data
          if (sitesData.Sites) {
            // Convert the Sites object to an array of site names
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
      
      // Call the function with the manager ID and callback
      getManagerSites(manager.id, handleSitesData);
      const db = getDatabase(app);
          const sitesRef = ref(db, "Sites");
          console.log(sitesRef)
          onValue(sitesRef, (snapshot) => {
            console.log(snapshot)
            const data = snapshot.val();
            console.log(data)
            if (data) {
              const sitesArray = Object.entries(data).map(([key, value]) => ({
                id: key,
                ...value,
              }));
              setSites(sitesArray);
            }
          });
    }
  }, [manager]);

  const removeSite = (siteToRemove) => {
    console.log("Removing site:", siteToRemove);
    editManagerEmails(siteToRemove, { email: false });

    removeManagerSites(manager.id, siteToRemove)
      .then(() => {
        console.log("Site removed successfully");
        enqueueSnackbar("Site removed successfully", { variant: "success" });
      })
      .catch(error => {
        console.error("Error removing this site:", error);
      })   
  };

  // Add selected sites to the assigned list
  const addSites = (params) => {
    // console.log(selectedSites);
    const newSites = selectedSites.filter((site) => !assignedSites.includes(site));
    console.log("Filtered newSites:", newSites);
 
    if (newSites.length != 0) {
    const updates = {};
    let email;
    newSites.forEach(site => {
      updates[site] = true;
      email = manager.email - ".com";
      editManagerEmails(site, { email: true });
    });
    console.log(updates);
    // Update the manager's sites in Firebase
    updateManagerSites(manager.id, updates)
      .then(() => {
        console.log("Sites updated successfully");
        enqueueSnackbar("Sites updated successfully", { variant: "success" });
      })
      .catch(error => {
        console.error("Error updating sites:", error);
      });
    
    setSelectedSites([]); // Reset dropdown
    }
    else{
        alert("No new sites to add")
        // enqueueSnackbar("No new sites to add", { variant: "error" });
    }

    // newSites.forEach
    };

  return (
    <Modal show={isOpen} onHide={onClose} size="md" style={{
      backgroundColor: isDarkTheme ? "rgba(45, 45, 45, 0.8)" : "rgba(0, 0, 0, 0.5)"
    }}>
      <Modal.Header closeButton style={{
        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
        color: isDarkTheme ? "#ffffff" : "#333",
        borderBottom: isDarkTheme ? "1px solid #555" : "1px solid #dee2e6"
      }}>
        <Modal.Title style={{
          color: isDarkTheme ? "#ffffff" : "#333",
          fontWeight: 600
        }}>Update Assigned Sites</Modal.Title>
      </Modal.Header>

      <Modal.Body style={{
        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
        color: isDarkTheme ? "#ffffff" : "#333"
      }}>
        {/* Assigned Sites List */}
        <Grid container spacing={1}>
          {assignedSites.map((site, index) => (
            <Grid item key={index}>
              <Chip
                label={site}
                onDelete={(e) => {
                  e.stopPropagation(); // Stop event propagation
                  removeSite(site);
                }}
                deleteIcon={<CloseIcon />}
                color="primary"
                variant="outlined"
                sx={{
                  backgroundColor: isDarkTheme ? "#555" : "#e3f2fd",
                  color: isDarkTheme ? "#ffffff" : "#1976d2",
                  borderColor: isDarkTheme ? "#666" : "#1976d2",
                  '& .MuiChip-deleteIcon': {
                    color: isDarkTheme ? "#ffffff" : "#1976d2"
                  },
                  '&:hover': {
                    backgroundColor: isDarkTheme ? "#666" : "#bbdefb"
                  }
                }}
              />
            </Grid>
          ))}
        </Grid>

        {/* Vertical space */}
        <div style={{ marginTop: 20 }} />

        {/* Add Site Section */}
        <Form>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Select
                multiple
                fullWidth
                variant="filled"
                value={selectedSites}
                onChange={(e) => setSelectedSites(e.target.value)}
                displayEmpty
                sx={{
                  backgroundColor: isDarkTheme ? "#555" : "#f5f5f5",
                  color: isDarkTheme ? "#ffffff" : "#333",
                  '& .MuiSelect-select': {
                    backgroundColor: isDarkTheme ? "#555" : "#f5f5f5",
                    color: isDarkTheme ? "#ffffff" : "#333"
                  },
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
                <MenuItem value="" disabled>Select Sites to Add</MenuItem>
                {sites.map((site) => (
                  <MenuItem value={site.id} key={site.id} sx={{
                    backgroundColor: isDarkTheme ? "#555" : "#ffffff",
                    color: isDarkTheme ? "#ffffff" : "#333",
                    '&:hover': {
                      backgroundColor: isDarkTheme ? "#666" : "#f5f5f5"
                    }
                  }}>{site.id}</MenuItem>
                ))}
                {/* <MenuItem value="Site C">Site C</MenuItem> */}

              </Select>
            </Grid>

            <Grid item xs={12}>
              <Button
                variant="contained"
                color="primary"
                value = {selectedSites}
                startIcon={<AddIcon />}
                onClick={(e) => {
                  e.preventDefault();
                  addSites();
                }}
                disabled={selectedSites.length === 0}
                sx={{
                  bgcolor: '#1976D2',
                  '&:hover': { bgcolor: '#1565C0' },
                  textTransform: 'none',
                  color: '#ffffff'
                }}
              >
                Add Site
              </Button>
            </Grid>
          </Grid>
        </Form>
      </Modal.Body>

      <Modal.Footer style={{
        backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
        borderTop: isDarkTheme ? "1px solid #555" : "1px solid #dee2e6",
        color: isDarkTheme ? "#ffffff" : "#333"
      }}>
        <Button variant="outlined" color="secondary" onClick={onClose} sx={{
          color: isDarkTheme ? "#ffffff" : "#757575",
          borderColor: isDarkTheme ? "#ffffff" : "#757575",
          '&:hover': {
            borderColor: isDarkTheme ? "#cccccc" : "#616161",
            backgroundColor: isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'rgba(117, 117, 117, 0.04)'
          }
        }}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ManagerSiteUpdateForm;
