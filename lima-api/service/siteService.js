const db = require('../config/database');
const { ref, get, update } = require('firebase/database');

const addSite = async (siteID, updates) => {
    const vendorRef = ref(db, `Sites/${siteID}`);
    await update(vendorRef, updates);
    return { success: true };
  };

const getAllSites = async () => {
    const allSitesRef = ref(db, `Sites`);
    const snapshot = await get(allSitesRef);
    
    if (snapshot.exists()) {
        const sites = Object.keys(snapshot.val());
        return sites;
    }
    return [];
};

const editManagerEmails = async (site, updates) => {
    const sitesRef = ref(db, `Sites/${site}/ManagerEmails`);
    return update(sitesRef, updates);
};

module.exports = {
    addSite,
    getAllSites,
    editManagerEmails
};