const db = require('../config/database');
const { ref, get, update, set, remove, runTransaction } = require('firebase/database');

const addVendor = async (vendorID, updates) => {
    const vendorRef = ref(db, `rentedInventory/${vendorID}`);
    await update(vendorRef, updates);
    return { success: true };
  };
  

const getAllVendors = async () => {
    const allVendorsRef = ref(db, `rentedInventory`);
    const snapshot = await get(allVendorsRef);
    
    if (snapshot.exists()) {
        // Extract just the site IDs as an array
        const vendors = Object.keys(snapshot.val());
        return vendors;
    } else {
        return [];
    }
};

const getVendorEqs = async (vendorID) => {
    const vendorEqsRef = ref(db, `rentedInventory/${vendorID}`);
    const snapshot = await get(vendorEqsRef);
    const data = snapshot.val();
    
    if (data) {
        const vendorsArray = Object.entries(data).map(([key, value]) => ({
            id: key,
            ...value,
        }));
        return vendorsArray;
    }
    return [];
};

const updateEqTransaction = async (vendorID, Tx_ID, updates) => {
    const transactionRef = ref(db, `rentedInventory/${vendorID}/${Tx_ID}`);
    return update(transactionRef, updates);
};

const addRentalInvToSite = async (siteID, Tx_ID, updates, type) => {
    const transactionRef = ref(db, `Sites/${siteID}/rentedInventory/${Tx_ID}`);
    
    return runTransaction(transactionRef, (currentData) => {
        console.log(currentData);
        // If data doesn't exist yet, initialize it
        if (!currentData && type === "import") {
            return updates;
        }
        
        // Otherwise, update the Qty field by adding the new value
        if (type === "import") {
            return {
                ...currentData,
                Qty: (currentData.Qty || 0) + updates.QtyTransferred
            };
        } else {
            return {
                ...currentData,
                Qty: (currentData.Qty || 0) - updates.QtyTransferred
            };
        }
    })
    .then((result) => {
        if (result.committed) {
            console.log('Transaction completed successfully');
        } else {
            console.log('Transaction aborted');
        }
        return result;
    })
    .catch((error) => {
        console.error('Transaction failed: ', error);
        throw error;
    });
};

const addNewTransaction = async (vendorID, Tx_ID, updates) => {
    // const transactionID = `Tr_${date}`;
    const transactionRef = ref(db, `rentedInventory/${vendorID}/${Tx_ID}`);
    return set(transactionRef, updates);
};

// export const addRentalInvToSite = (siteID, Tx_ID, updates) => {
//     // const transactionID = `Tr_${date}`;
//     // console.log(transactionID);
//     const transactionRef = ref(db, `Sites/${siteID}/rentedInventory/${Tx_ID}`);
//     return set(transactionRef, updates)
// }

const getSiteEqs = async (siteID) => {
    const siteRef = ref(db, `Sites/${siteID}/rentedInventory`);
    const snapshot = await get(siteRef);
    const data = snapshot.val();
    
    if (data) {
        const siteEqsArray = Object.entries(data).map(([key, value]) => ({
            id: key,
            ...value,
        }));
        return siteEqsArray;
    }
    return [];
};

const deleteTxFromSite = async (siteID, Tx_ID) => {
    const transactionRef = ref(db, `Sites/${siteID}/rentedInventory/${Tx_ID}`);
    return remove(transactionRef);
};

// Add this new function
const getActiveRentals = async () => {
    console.log('Fetching active rentals...');
    const activeRentalsRef = ref(db, 'rentedInventory');
    const snapshot = await get(activeRentalsRef);
    const activeRentals = [];
    try{
    snapshot.forEach((vendorSnapshot) => {
        vendorSnapshot.forEach((txSnapshot) => {
            const txData = txSnapshot.val();
            if (txData.Status === "Active") {
                activeRentals.push({
                    enteredSite: txData.Entered_Site,
                    currentSite: txData.Current_Site,
                    dateIn: txData.Date_in,
                    eqID: txData.Eq_ID,
                    eqName: txData.Eq_name,
                    vendorID: vendorSnapshot.key,  // Get vendor ID from parent node
                    ppd: txData.PPD,
                    qty: txData.Qty
                });
            }
        });
    });
    
    return activeRentals;
    }catch(e){
        console.log('Error fetching active rentals:', e);
        // throw e;
    }
};

module.exports = {
    addVendor,
    getAllVendors,
    getVendorEqs,
    updateEqTransaction,
    addRentalInvToSite,
    addNewTransaction,
    getSiteEqs,
    deleteTxFromSite,
    getActiveRentals
};