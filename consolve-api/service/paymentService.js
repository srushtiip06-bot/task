const db = require('../config/database');
const { ref, get, set } = require('firebase/database');

const addNewPayment = async (labourId, updates) => {
    const paymentsRef = ref(db, `payments/${labourId}`);
    
    // Fetch existing payments
    const snapshot = await get(paymentsRef);
    let totalPayments = 0;

    if (snapshot.exists()) {
        const payments = snapshot.val();
        totalPayments = Object.keys(payments).length;
    }

    console.log(`Total Number of Payments for Labour ID ${labourId}:`, totalPayments);
    
    // Push new payment entry (unique ID under labourId)
    // const paymentID = 'P' + (totalPayments + 1).toString; 
    const paymentID = `P${totalPayments + 1}`;
    const newPaymentRef = ref(db, `payments/${labourId}/${paymentID}`);
    console.log('New payment recorded!!');
    return set(newPaymentRef, updates);
    //     const paymentID = 'P' + toString(totalPayments + 1); 
    //     const newPaymentRef = ref(db, `payments/${labourId}/${paymentID}`);
    //     console.log('New payment recorded!!');
    // return set(newPaymentRef, updates)
};

const getPayments = async (labourId) => {
    const paymentsRef = ref(db, `payments/${labourId}`);
    const snapshot = await get(paymentsRef);
    if (!snapshot.exists()) return [];
    const payments = Object.entries(snapshot.val()).map(([id, data]) => ({
        id,
        ...data,
    }));
    return payments;
}

module.exports = {
    addNewPayment,
    getPayments
};