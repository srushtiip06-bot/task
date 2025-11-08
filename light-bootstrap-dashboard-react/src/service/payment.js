import app from "../firebase"
import { getDatabase, onValue, get, push, ref, set, update } from "firebase/database"

const db = getDatabase(app)

export const addNewPayment = (labourId, updates) => {
    const paymentsRef = ref(db, `payments/${labourId}`);
    
        // Fetch existing payments
        const snapshot = get(paymentsRef)
        .then((snapshot) => {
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
        return set(newPaymentRef, updates)
        })
        .catch((error) => {
            console.error("Error fetching payments:", error);
            throw error;
        });
    //     const paymentID = 'P' + toString(totalPayments + 1); 
    //     const newPaymentRef = ref(db, `payments/${labourId}/${paymentID}`);
    //     console.log('New payment recorded!!');
    // return set(newPaymentRef, updates)
}