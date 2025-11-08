import React, { useState, useEffect } from "react";
import { Card, Container, Row, Col, Table } from "react-bootstrap";
import { getDatabase, ref, onValue } from "firebase/database";
import app from "../../firebase";

const Labour = () => {
  const [labours, setLabours] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const db = getDatabase(app);
    const laboursRef = ref(db, "Labours");

    onValue(laboursRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const laboursArray = Object.entries(data).map(([key, value]) => ({
          id: key,
          ...value,
        }));
        setLabours(laboursArray);
      } else {
        setLabours([]);
      }
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <Container fluid>
        <Row>
          <Col md="12">
            <Card>
              <Card.Header>
                <Card.Title as="h4">Labour Management</Card.Title>
              </Card.Header>
              <Card.Body>
                <div className="text-center">
                  <div className="spinner-border" role="status">
                    <span className="sr-only">Loading...</span>
                  </div>
                  <p>Loading labour data...</p>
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
              <Card.Title as="h4">Labour Management</Card.Title>
              <p className="card-category">Manage your labour workforce</p>
            </Card.Header>
            <Card.Body>
              {labours.length === 0 ? (
                <div className="text-center">
                  <p>No labour records found. Add labour through the attendance system.</p>
                </div>
              ) : (
                <Table responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Age</th>
                      <th>Contact</th>
                      <th>Daily Wage</th>
                      <th>Days Worked</th>
                      <th>Total Wages Due</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {labours.map((labour) => (
                      <tr key={labour.id}>
                        <td>{labour.id}</td>
                        <td>{labour.Name}</td>
                        <td>{labour.Age}</td>
                        <td>{labour.ContactNo}</td>
                        <td>₹{labour.daily_wage}</td>
                        <td>{labour.total_days_worked || 0}</td>
                        <td>₹{labour.total_wages_due || 0}</td>
                        <td>
                          <span className={`badge badge-${labour.total_wages_due > 0 ? 'warning' : 'success'}`}>
                            {labour.total_wages_due > 0 ? 'Pending' : 'Paid'}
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

export default Labour;
