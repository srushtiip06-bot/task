import React, { useState, useEffect } from "react";
import { Card, Container, Row, Col, Table, Button, Spinner, Alert } from "react-bootstrap";
import { getDatabase, ref, onValue } from "firebase/database";
import app from "../../firebase";

const Inventory = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      setError(null);

      const db = getDatabase(app);
      const sitesRef = ref(db, "Sites");

      onValue(sitesRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const allInventory = [];

          // Collect inventory from all sites
          Object.entries(data).forEach(([siteId, siteData]) => {
            if (siteData.Inventory) {
              Object.entries(siteData.Inventory).forEach(([equipmentType, items]) => {
                Object.entries(items).forEach(([itemName, itemData]) => {
                  allInventory.push({
                    siteId,
                    equipmentType,
                    itemName,
                    quantity: itemData.Qty || 0,
                  });
                });
              });
            }
          });

          setInventory(allInventory);
        } else {
          setInventory([]);
        }
        setLoading(false);
      });
    } catch (error) {
      console.error("Error fetching inventory:", error);
      setError("Failed to fetch inventory data");
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container fluid>
        <Row>
          <Col md="12">
            <Card>
              <Card.Header>
                <Card.Title as="h4">Inventory Management</Card.Title>
              </Card.Header>
              <Card.Body>
                <div className="text-center">
                  <Spinner animation="border" role="status">
                    <span className="sr-only">Loading...</span>
                  </Spinner>
                  <p>Loading inventory data...</p>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container fluid>
      <Row>
        <Col md="12">
          <Card>
            <Card.Header>
              <Card.Title as="h4">Inventory Management</Card.Title>
              <p className="card-category">Manage your construction equipment and materials</p>
            </Card.Header>
            <Card.Body>
              {error && (
                <Alert variant="danger">
                  {error}
                </Alert>
              )}

              {inventory.length === 0 ? (
                <div className="text-center">
                  <p>No inventory found. Add inventory through site management.</p>
                </div>
              ) : (
                <Table responsive>
                  <thead>
                    <tr>
                      <th>Site</th>
                      <th>Equipment Type</th>
                      <th>Item Name</th>
                      <th>Quantity</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.map((item, index) => (
                      <tr key={index}>
                        <td>{item.siteId}</td>
                        <td>{item.equipmentType}</td>
                        <td>{item.itemName}</td>
                        <td>{item.quantity}</td>
                        <td>
                          <span className={`badge badge-${item.quantity > 0 ? 'success' : 'warning'}`}>
                            {item.quantity > 0 ? 'Available' : 'Out of Stock'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Inventory;
