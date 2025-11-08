const db = require('../config/database');
const { ref, get, set, update } = require('firebase/database');

const getAllLabours = async () => {
  const allLaboursRef = ref(db, 'Labours');
  try {
    const snapshot = await get(allLaboursRef);

    if (!snapshot.exists()) return [];

    const labours = Object.entries(snapshot.val()).map(([id, data]) => ({
      id,
      name: data.Name,
      dailyWage: data.daily_wage,
      labourType: data.labourType,
      total_days_worked: data.total_days_worked,
      total_wages_due: data.total_wages_due,
      total_wages_paid: data.total_wages_paid,
      LastAttSite: data.LastAttSite,
    }));

    return labours;
  } catch (error) {
    throw new Error("Failed to fetch labours: " + error.message);
  }
};

const addNewLabour = async (newLabourData) => {
  console.log(newLabourData);
  const laborRef = ref(db, `Labours/${newLabourData.id}`);
  try {

    return update(laborRef, newLabourData);

  } catch (error) {
    throw new Error("Failed to make labour payment: " + error.message);
  }
};

const getAttLabourIDs = async (site, attendanceDate) => {
  const labourAttendanceRef = ref(db, `attendance/${site}/${attendanceDate}`);
  // console.log(site, attendanceDate);
  try {
    // const snapshot = await get(labourAttendanceRef);
    const snapshot = await get(labourAttendanceRef);
    if (!snapshot.exists()) return [];

    const labourIDs = Object.entries(snapshot.val()).map(([id]) => ({
      id
    }));
    
    // Return empty array if no data exists
    return labourIDs;
  } catch (error) {
    throw new Error("Error fetching labour attendance: " + error.message);
  }
};

// const addLabourAttendance = async (site, date, labourId, updates) => {
//   const attendanceRef = ref(db, `attendance/${site}/${date}/${labourId}`);
//   // try{   
//   return set(attendanceRef, updates);
//   // }
//   // catch (error) {
//   //   throw new Error("Failed to add labour attendance: " + error.message);
//   // }
// }

const makeLabourPayment = (labourId, updates) => {
    const labourPayRef = ref(db, `Labours/${labourId}`);
    // try {
    return update(labourPayRef, updates);
  // }
    // catch (error) {
    //   throw new Error("Failed to make labour payment: " + error.message);
    // }
}

module.exports = {addNewLabour, getAllLabours, makeLabourPayment, getAttLabourIDs };
