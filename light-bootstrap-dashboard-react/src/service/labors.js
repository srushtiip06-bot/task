import app from "../firebase"
import { getDatabase, onValue, ref, set, update } from "firebase/database"

const db = getDatabase(app)

export const getAllLabours = (callback) => {
    const allLaboursRef = ref(db, `Labours`);
    onValue(allLaboursRef, callback)
}

export const addLabourAttendance = (site, date, labourId, updates) => {
    const attendanceRef = ref(db, `attendance/${site}/${date}/${labourId}`);
    return set(attendanceRef, updates)
}

export const makeLabourPayment = (labourId, updates) => {
    const labourPayRef = ref(db, `Labours/${labourId}`);
    return update(labourPayRef, updates)
}