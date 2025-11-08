import React, { useEffect, useMemo, useState } from "react";
import { getDatabase, ref, onValue, set, update } from "firebase/database";
import app from "../firebase";
// react-bootstrap components
import { Card, Container, Row, Col, Table, Modal, Form } from "react-bootstrap";
import {Button } from "@mui/material";
// import { Container, Box, Card, CardContent, Typography, Button } from "@mui/material";

import ExistingLabours from "./ExistingLabours/ExistingLabours";
import { addLabourAttendance } from "service/attendance";
import { updateLabourWages } from "service/attendance";
import { useHistory, useParams } from "react-router-dom/cjs/react-router-dom";
import SiteAttendanceView from "./Attendance/SiteAttendanceView";

const Site = () => {

    let params = useParams();
    let history = useHistory()
    let { site } = params

    const [siteData, setSiteData] = useState({})

    const [selectedDate, setSelectedDate] = useState(null)

    useEffect(() => {

        const db = getDatabase(app)
        const labourAttendanceRef = ref(db, `attendance/${site}/`);

        // Fetch labour attendance data
        onValue(labourAttendanceRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                setSiteData(data)
            }
        });
    }, [])

    let attendanceDates = useMemo(() => {
        const labourDates = Object.keys(siteData);
        if (labourDates && labourDates.length > 0) {
            return labourDates
        }
        return []
    }, [siteData])


    return (
        <>
            {selectedDate ?
                <SiteAttendanceView
                    date={selectedDate}
                    onBack={() => setSelectedDate(null)}
                    labourAttendance={selectedDate ? Object.entries(siteData[selectedDate]).map(([key, value]) => ({
                        id: key,
                        ...value,
                      })) : []}
                      site={site}
                />
                :
                
                <Container fluid>
                    <Button variant="contained" sx={{ backgroundColor: "#808080", color: "white", mr: 2 }} onClick={() => history.replace(`labour`)}>
                        Back to Sites
                    </Button>
                    <h4>Labour Management: {site} Site</h4>
                    <div style={{ display: "flex", gap: "10px" }}>
                        <Button
                            variant="contained"
                            sx={{ backgroundColor: "#000000", color: "white", mr: 10 }}
                            onClick={() => history.replace(`${site}/newAttendance`, { site })}
                        >
                            Add New Attendance
                        </Button>
                        <Button
                            variant="contained"
                            sx={{ backgroundColor: "#000000", color: "white", mr: 10 }}
                            onClick={() => history.replace(`${site}/payLabour`, { site })}
                        >
                            Pay a Labour
                        </Button>
                        <Button
                            variant="contained"
                            sx={{ backgroundColor: "#000000", color: "white" }}
                            onClick={() => history.replace(`${site}/payStats`, { site })}
                        >
                            Payment Records
                        </Button>
                    </div>


                    <h4>Labour Attendance</h4>
                    <Row>
                        {attendanceDates.map((date, index) => (
                            <Col md="4" key={index} className="mb-4">
                                <Card>
                                    <Card.Body>
                                        <Card.Title as="h4"><b>{date}</b></Card.Title>
                                        <h3></h3>
                                        <Button variant="contained" color='primary' onClick={() => setSelectedDate(date)}>
                                            View Attendance
                                        </Button>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </Container>}
                
        </>
    );
}

export default Site;