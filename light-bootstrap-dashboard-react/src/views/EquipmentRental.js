import React, { useEffect, useState } from "react";
import { getDatabase, ref, onValue, set } from "firebase/database";
import app from "../firebase";
// MUI components
import { 
  Card, 
  CardContent, 
  Container, 
  Typography, 
  Box,
  Button 
} from "@mui/material";
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import { getAllVendors } from "../service/rented_inventory";
import { useHistory, useParams } from "react-router-dom/cjs/react-router-dom";

function VendorList() {
  let history = useHistory();
  const [allVendors, setAllVendors] = useState([]);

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
  
  // Fetch sites from Firebase
  useEffect(() => {
    const db = getDatabase(app); // Initialize the Firebase database
    const sitesRef = ref(db, "Sites"); // Reference to the "Sites" node in Firebase

    getAllVendors((snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Convert the object into an array of sites
        const vendorsArray = Object.entries(data).map(([key, value]) => ({
          id: key,
          ...value,
        }));
        setAllVendors(vendorsArray);
      }
    });
  }, []);

  // Render the main site list
  return (
    <Container maxWidth="xl">
      <Typography variant="h4" sx={{
        mb: 4,
        color: isDarkTheme ? "#ffffff" : "#333",
        fontWeight: 600
      }}>Available Vendors</Typography>
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 3,
        maxWidth: 1200,
        mx: 'auto'
      }}>
        {allVendors.map((vendor) => (
          <Card key={vendor.id} sx={{
            borderRadius: 2,
            boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
            backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
            border: isDarkTheme ? "1px solid #555" : "1px solid #e0e0e0",
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
            }
          }}>
            <CardContent sx={{
              p: 2.5,
              textAlign: 'center',
              color: isDarkTheme ? "#ffffff" : "#333"
            }}>
              <Box sx={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                bgcolor: isDarkTheme ? 'rgba(25, 118, 210, 0.2)' : 'rgba(25, 118, 210, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 1.5
              }}>
                <BusinessCenterIcon sx={{ fontSize: 20, color: '#1976D2' }} />
              </Box>
              <Typography variant="subtitle1" sx={{
                fontWeight: 600,
                mb: 0.5,
                color: isDarkTheme ? "#ffffff" : "#333",
                fontSize: '1rem'
              }}>
                {vendor.id}
              </Typography>
              <Typography variant="body2" sx={{
                mb: 2,
                fontSize: '0.8rem',
                color: isDarkTheme ? "#cccccc" : "text.secondary"
              }}>
                Equipment rental services
              </Typography>
              <Button
                variant="contained"
                fullWidth
                onClick={() => history.replace(`/admin/rental/${vendor.id}`, { vendor })}
                sx={{
                  bgcolor: '#1976D2',
                  '&:hover': { bgcolor: '#1565C0' },
                  textTransform: 'none',
                  fontWeight: 500,
                  py: 1,
                  fontSize: '0.8rem',
                  borderRadius: 1.5,
                  color: '#ffffff'
                }}
              >
                View Rentals
              </Button>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Container>
  );
}

export default VendorList;
// // react-bootstrap components
// import { Card, Container, Row, Col, Table, Modal, Form } from "react-bootstrap";
// import { getAllVendors } from "../service/rented_inventory";
// import { useHistory, useParams } from "react-router-dom/cjs/react-router-dom";
// import { Button } from "@mui/material";

// function VendorList() {
//   let history = useHistory()
//   const [allVendors,setAllVendors] = useState([]);
//   // Fetch sites from Firebase
//   useEffect(() => {
//     const db = getDatabase(app); // Initialize the Firebase database
//     const sitesRef = ref(db, "Sites"); // Reference to the "Sites" node in Firebase

//     getAllVendors((snapshot) => {
//       const data = snapshot.val();
//       if (data) {
//         // Convert the object into an array of sites
//         const vendorsArray = Object.entries(data).map(([key, value]) => ({
//           id: key,
//           ...value,
//         }));
//         setAllVendors(vendorsArray);
//       }
//     })
//   }, []);

//   // Render the main site list
//   return (
//     <Container fluid>
//       <Row>
//         <Col md="12">
//           <h4 className="mb-4">Ongoing </h4>
//           <Row>
//             {allVendors.map((vendor) => (
//               <Col md="4" key={vendor.id} className="mb-4">
//                 <Card>
//                   <Card.Body>
//                     <Card.Title as="h4"><b>{vendor.id}</b></Card.Title>
//                     <Card.Text></Card.Text>
//                     <Button
//                       variant="contained" color="primary"
//                       onClick={() => history.replace(`/admin/rental/${vendor.id}`,{vendor})}
//                     >
//                       View Rentals
//                     </Button>
//                   </Card.Body>
//                 </Card>
//               </Col>
//             ))}
//           </Row>
//         </Col>
//       </Row>
//     </Container>
//   );
// }

// export default VendorList;