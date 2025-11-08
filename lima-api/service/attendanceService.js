const db = require('../config/database');
const { ref, get, update, set, remove } = require('firebase/database');

const updateLabourWages = async (labour, site) => {
    console.log(labour);
    const labourRef = ref(db, `Labours/${labour.id}/`);
    
    if (labour.labourType === "subcontractor") {
        if (labour.Shift_info === "1 shift") {
            return update(labourRef, {
                LastAttSite: site, 
                total_days_worked: labour.total_days_worked + 1, 
                total_wages_due: labour.total_wages_due + (labour.daily_wage * labour.Doublets)
            });
        }
        else if (labour.Shift_info === "1/2 shift") {
            return update(labourRef, {
                LastAttSite: site, 
                total_days_worked: labour.total_days_worked + 0.5, 
                total_wages_due: labour.total_wages_due + ((labour.daily_wage * labour.Doublets) / 2)
            });
        }
        else if (labour.Shift_info === "2x shift") {
            return update(labourRef, {
                LastAttSite: site, 
                total_days_worked: labour.total_days_worked + 2, 
                total_wages_due: labour.total_wages_due + ((labour.daily_wage * labour.Doublets) * 2)
            });
        }
        else {
            return update(labourRef, {
                LastAttSite: site, 
                total_days_worked: labour.total_days_worked + 1.5, 
                total_wages_due: labour.total_wages_due + ((labour.daily_wage * labour.Doublets) * 1.5)
            });
        }
    }
    else {
        console.log("Here for Soloworker");
        if (labour.Shift_info === "1 shift") {
            return update(labourRef, {
                LastAttSite: site, 
                total_days_worked: labour.total_days_worked + 1, 
                total_wages_due: labour.total_wages_due + labour.daily_wage
            });
        }
        else if (labour.Shift_info === "1/2 shift") {
            return update(labourRef, {
                LastAttSite: site, 
                total_days_worked: labour.total_days_worked + 0.5, 
                total_wages_due: labour.total_wages_due + (labour.daily_wage / 2)
            });
        }
        else if (labour.Shift_info === "2x shift") {
            return update(labourRef, {
                LastAttSite: site, 
                total_days_worked: labour.total_days_worked + 2, 
                total_wages_due: labour.total_wages_due + (labour.daily_wage * 2)
            });
        }
        else {
            return update(labourRef, {
                LastAttSite: site, 
                total_days_worked: labour.total_days_worked + 1.5, 
                total_wages_due: labour.total_wages_due + (labour.daily_wage * 1.5)
            });
        }
    }
};

const addLabourAttendance = async (site, date, labourId, updates) => {
    const attendanceRef = ref(db, `attendance/${site}/${date}/${labourId}`);
    return set(attendanceRef, updates);
};

const reUpdateLabourWages = async (site, date, labourID, updates) => {
    console.log(site, date, labourID, updates);
    const oldAttendanceRef = ref(db, `attendance/${site}/${date}/${labourID}`);
    const oldAttSnapshot = await get(oldAttendanceRef);
    const oldAttData = oldAttSnapshot.val();
    
    if (!oldAttData) {
        console.log("No previous attendance data found");
        return;
    }
    
    const labourRef = ref(db, `Labours/${labourID}/`);
    const labourSnapshot = await get(labourRef);
    const labour = labourSnapshot.val();
    
    if (!labour) {
        console.log("No labour data found");
        return;
    }
    
    let oldWagesAdded = 0;
    let oldDaysWorked = 0;
    
    // Calculate old values based on previous attendance
    if (labour.labourType === "subcontractor") {
        if (oldAttData.Shift_info === "1 shift") {
            oldDaysWorked = 1; 
            oldWagesAdded = (labour.daily_wage * oldAttData.Doublets);
        } else if (oldAttData.Shift_info === "1/2 shift") {   
            oldDaysWorked = 0.5; 
            oldWagesAdded = ((labour.daily_wage * oldAttData.Doublets) / 2);
        } else if (oldAttData.Shift_info === "2x shift") {
            oldDaysWorked = 2;
            oldWagesAdded = ((labour.daily_wage * oldAttData.Doublets) * 2);
        } else {
            oldDaysWorked = 1.5;
            oldWagesAdded = ((labour.daily_wage * oldAttData.Doublets) * 1.5);
        }
    } else {
        if (oldAttData.Shift_info === "1 shift") {
            oldDaysWorked = 1;
            oldWagesAdded = labour.daily_wage;
        } else if (oldAttData.Shift_info === "1/2 shift") {
            oldDaysWorked = 0.5;
            oldWagesAdded = (labour.daily_wage / 2);
        } else if (oldAttData.Shift_info === "2x shift") {
            oldDaysWorked = 2;
            oldWagesAdded = (labour.daily_wage * 2);
        } else {
            oldDaysWorked = 1.5;
            oldWagesAdded = (labour.daily_wage * 1.5);
        }
    }
    
    // Update with new values
    let newDaysWorked = 0;
    let newWagesAdded = 0;
    
    if (labour.labourType === "subcontractor") {
        if (updates.Shift_info === "1 shift") {
            newDaysWorked = 1;
            newWagesAdded = (labour.daily_wage * updates.Doublets);
        } else if (updates.Shift_info === "1/2 shift") {
            newDaysWorked = 0.5;
            newWagesAdded = ((labour.daily_wage * updates.Doublets) / 2);
        } else if (updates.Shift_info === "2x shift") {
            newDaysWorked = 2;
            newWagesAdded = ((labour.daily_wage * updates.Doublets) * 2);
        } else {
            newDaysWorked = 1.5;
            newWagesAdded = ((labour.daily_wage * updates.Doublets) * 1.5);
        }
    } else {
        if (updates.Shift_info === "1 shift") {
            newDaysWorked = 1;
            newWagesAdded = labour.daily_wage;
        } else if (updates.Shift_info === "1/2 shift") {
            newDaysWorked = 0.5;
            newWagesAdded = (labour.daily_wage / 2);
        } else if (updates.Shift_info === "2x shift") {
            newDaysWorked = 2;
            newWagesAdded = (labour.daily_wage * 2);
        } else {
            newDaysWorked = 1.5;
            newWagesAdded = (labour.daily_wage * 1.5);
        }
    }
     
    // Update the labour record
    await update(labourRef, {
        total_days_worked: labour.total_days_worked - oldDaysWorked + newDaysWorked,
        total_wages_due: labour.total_wages_due - oldWagesAdded + newWagesAdded
    });
    
    return true;
};

const markLabourAbsent = async (site, date, labourID) => {
    const oldAttendanceRef = ref(db, `attendance/${site}/${date}/${labourID}`);
    const oldAttSnapshot = await get(oldAttendanceRef);
    const oldAttData = oldAttSnapshot.val();
    
    if (!oldAttData) {
        console.log("No previous attendance data found");
        return;
    }
    
    const labourRef = ref(db, `Labours/${labourID}/`);
    const labourSnapshot = await get(labourRef);
    const labour = labourSnapshot.val();
    
    if (!labour) {
        console.log("No labour data found");
        return;
    }
    
    let oldWagesAdded = 0;
    let oldDaysWorked = 0;
    
    // Calculate old values based on previous attendance
    if (labour.labourType === "subcontractor") {
        if (oldAttData.Shift_info === "1 shift") {
            oldDaysWorked = 1; 
            oldWagesAdded = (labour.daily_wage * oldAttData.Doublets);
        } else if (oldAttData.Shift_info === "1/2 shift") {   
            oldDaysWorked = 0.5; 
            oldWagesAdded = ((labour.daily_wage * oldAttData.Doublets) / 2);
        } else if (oldAttData.Shift_info === "2x shift") {
            oldDaysWorked = 2;
            oldWagesAdded = ((labour.daily_wage * oldAttData.Doublets) * 2);
        } else {
            oldDaysWorked = 1.5;
            oldWagesAdded = ((labour.daily_wage * oldAttData.Doublets) * 1.5);
        }
    } else {
        if (oldAttData.Shift_info === "1 shift") {
            oldDaysWorked = 1;
            oldWagesAdded = labour.daily_wage;
        } else if (oldAttData.Shift_info === "1/2 shift") {
            oldDaysWorked = 0.5;
            oldWagesAdded = (labour.daily_wage / 2);
        } else if (oldAttData.Shift_info === "2x shift") {
            oldDaysWorked = 2;
            oldWagesAdded = (labour.daily_wage * 2);
        } else {
            oldDaysWorked = 1.5;
            oldWagesAdded = (labour.daily_wage * 1.5);
        }
    }
    
    // Update the labour record
    await update(labourRef, {
        total_days_worked: labour.total_days_worked - oldDaysWorked,
        total_wages_due: labour.total_wages_due - oldWagesAdded 
    });
    await remove(oldAttendanceRef);
    return true;
};

const getAttendanceDates = async (site) => {
    const labourAttendanceRef = ref(db, `attendance/${site}`);
    // console.log(site, attendanceDate);
    try {
      // const snapshot = await get(labourAttendanceRef);
      const snapshot = await get(labourAttendanceRef);
      if (!snapshot.exists()) return [];
  
      const attDates = Object.entries(snapshot.val()).map(([id]) => ({
        id
      }));

      return attDates;
    } catch (error) {
      throw new Error("Error fetching labour attendance: " + error.message);
    }
  };

  const getAttendance = async (site, date) => {
    const AttendanceRef = ref(db, `attendance/${site}/${date}`);
    console.log(site, date);
    try {
      // const snapshot = await get(labourAttendanceRef);
      const snapshot = await get(AttendanceRef);
      if (!snapshot.exists()) return [];
  
      const attDates = Object.entries(snapshot.val()).map(([id, data]) => ({
        id, 
        Shift_info: data.Shift_info,
        Doublets: data.Doublets,
        Shift:data.Shift,
        Name:data.Name
      }));

      return attDates;
    } catch (error) {
      throw new Error("Error fetching labour attendance: " + error.message);
    }
  };
module.exports = {
    updateLabourWages,
    addLabourAttendance,
    reUpdateLabourWages,
    markLabourAbsent,
    getAttendanceDates,
    getAttendance
};

