import app from "../firebase";
import { getDatabase, onValue, ref, set, update, remove } from "firebase/database";

const db = getDatabase(app);

// Define the conversion rate
const KGS_PER_BAG = 50;

// Helper function to calculate derived values
const calculateAggregateDerivedValues = (bags, used) => {
    const totalBags = bags || 0; // Ensure bags is a number, default to 0
    const bagsUsed = used || 0; // Ensure used is a number, default to 0
    const remainingBags = totalBags - bagsUsed;
    const quantityInKgs = totalBags * KGS_PER_BAG;
    return { remainingBags, quantityInKgs };
};

// Fetches all aggregates for a specific site
// The callback receives a snapshot, which you can process to get the data.
export const getAllSiteAggregates = (siteID, callback) => {
    const aggregatesRef = ref(db, `Sites/${siteID}/Aggregates`);
    // The callback will be invoked with the DataSnapshot of all aggregates under that site.
    // The snapshot will now include Kgs and RemainingBags if they exist in the DB.
    // NO CHANGE NEEDED HERE, it reads what's there.
    return onValue(aggregatesRef, callback);
};

// Add or update an aggregate for a specific site
// aggregateName is now the direct child under Aggregates.
// bags and used are properties of this aggregate.
// This function WILL store Kgs and RemainingBags in the DB.
export const addOrUpdateAggregate = (siteID, aggregateName, bags, used = 0) => {
    const aggregateRef = ref(db, `Sites/${siteID}/Aggregates/${aggregateName}`);
    const { remainingBags, quantityInKgs } = calculateAggregateDerivedValues(bags, used);

    // THIS IS WHERE Kgs and RemainingBags ARE WRITTEN TO THE DATABASE
    return set(aggregateRef, {
        Bags: bags,
        Used: used,
        RemainingBags: remainingBags, // Store remaining bags
        Kgs: quantityInKgs // Store quantity in Kgs
    });
};

// Update the quantity (bags) and used amount of an existing aggregate
// This function WILL ensure Kgs and RemainingBags are recalculated and updated in the DB.
export const updateAggregate = async (siteID, aggregateName, updates) => {
    const aggregateRef = ref(db, `Sites/${siteID}/Aggregates/${aggregateName}`);

    // Fetch current data to ensure accurate recalculation if only partial updates are provided
    const snapshot = await new Promise(resolve => onValue(aggregateRef, resolve, { onlyOnce: true }));
    const currentData = snapshot.val() || { Bags: 0, Used: 0 };

    const newBags = updates.Bags !== undefined ? updates.Bags : currentData.Bags;
    const newUsed = updates.Used !== undefined ? updates.Used : currentData.Used;

    const { remainingBags, quantityInKgs } = calculateAggregateDerivedValues(newBags, newUsed);

    const finalUpdates = {
        ...updates, // Apply the original updates
        Bags: newBags, // Ensure Bags is explicitly set to the new value or current
        Used: newUsed, // Ensure Used is explicitly set to the new value or current
        RemainingBags: remainingBags, // Update remaining bags
        Kgs: quantityInKgs // Update quantity in Kgs
    };

    // THIS IS WHERE Kgs and RemainingBags ARE WRITTEN TO THE DATABASE DURING AN UPDATE
    return update(aggregateRef, finalUpdates);
};

// Remove a specific aggregate from a site's aggregates list
export const deleteAggregate = (siteID, aggregateName) => {
    const aggregateRef = ref(db, `Sites/${siteID}/Aggregates/${aggregateName}`);
    // NO CHANGE NEEDED HERE, it removes the entire aggregate node.
    return remove(aggregateRef);
};

// Fetches all aggregates for all sites
// This function WILL read Kgs and RemainingBags from the DB if they exist,
// or calculate them on the fly for older data that hasn't been updated yet.
export const getAllSitesAggregates = (callback) => {
    const sitesRef = ref(db, 'Sites');
    const unsubscribe = onValue(sitesRef, (snapshot) => {
        const aggregateData = [];
        snapshot.forEach((siteSnapshot) => {
            const siteId = siteSnapshot.key;
            const aggregates = siteSnapshot.child('Aggregates').val(); // Get all aggregates for this site

            if (aggregates) {
                // Iterate directly over the aggregate names (keys) and their data
                Object.entries(aggregates).forEach(([name, data]) => {
                    const bags = data.Bags || 0;
                    const used = data.Used || 0;
                    // It attempts to read RemainingBags and Kgs from 'data',
                    // falling back to calculation if they are 'undefined' (e.g., for old data)
                    const remainingBags = data.RemainingBags !== undefined ? data.RemainingBags : (bags - used);
                    const quantityInKgs = data.Kgs !== undefined ? data.Kgs : (bags * KGS_PER_BAG);

                    aggregateData.push({
                        site: siteId,
                        name: name,
                        bags: bags,
                        used: used,
                        remainingBags: remainingBags, // Include remaining bags
                        quantityInKgs: quantityInKgs, // Include quantity in Kgs
                    });
                });
            }
        });
        callback(aggregateData);
    });
    return unsubscribe;
};