import app from "../firebase"
import { getDatabase, onValue, ref, set, update, remove, runTransaction } from "firebase/database"

const db = getDatabase(app)

export const getAllVendors = (callback) => {
    const allVendorsRef = ref(db, `rentedInventory`);
    onValue(allVendorsRef, callback)
}

export const getVendorEqs = (vendorID, callback) => {
    const vendorEqsRef = ref(db, `rentedInventory/${vendorID}`);
    return onValue(vendorEqsRef, callback)
}

export const updateEqTransaction = (vendorID, Tx_ID, updates) => {
    const transactionRef = ref(db, `rentedInventory/${vendorID}/${Tx_ID}`);
    return update(transactionRef, updates)
}

export const addRentalInvToSite = (siteID, Tx_ID, updates, type) => {

  const transactionRef = ref(db, `Sites/${siteID}/rentedInventory/${Tx_ID}`);
  runTransaction(transactionRef, (currentData) => {
    console.log(currentData);
    // If data doesn't exist yet, initialize it
    if (!currentData && type==="import") {
      return updates;
    }
    
    // Otherwise, update the Qty field by adding the new value
    if (type==="import"){
    return {
      ...currentData,
      Qty: (currentData.Qty || 0) + updates.QtyTransferred
    };
    }else{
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
    })
    .catch((error) => {
      console.error('Transaction failed: ', error);
    });
}
export const addNewTransaction = (vendorID, Tx_ID, updates) => {
    // const transactionID = `Tr_${date}`;
    const transactionRef = ref(db, `rentedInventory/${vendorID}/${Tx_ID}`);
    return set(transactionRef, updates)
}

// export const addRentalInvToSite = (siteID, Tx_ID, updates) => {
//     // const transactionID = `Tr_${date}`;
//     // console.log(transactionID);
//     const transactionRef = ref(db, `Sites/${siteID}/rentedInventory/${Tx_ID}`);
//     return set(transactionRef, updates)
// }

export const getSiteEqs = (siteID, callback) => {
    const siteRef = ref(db, `Sites/${siteID}/rentedInventory`);
    return onValue(siteRef, callback)
 }

export const deleteTxFromSite = (siteID, Tx_ID) => {
    const transactionRef = ref(db, `Sites/${siteID}/rentedInventory/${Tx_ID}`);
    return remove(transactionRef)
}

// Add this new function
export const getActiveRentals = (callback) => {
    const activeRentalsRef = ref(db, 'rentedInventory');
    onValue(activeRentalsRef, (snapshot) => {
      const activeRentals = [];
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
      callback(activeRentals);
    });
  };