const db = require('../config/database');
const { ref, get, push, set, query, orderByChild, equalTo, update, remove } = require('firebase/database');

// Helper function to find manager ID by email
const findManagerIdByEmail = async (email) => {
    try {
        const managersRef = ref(db, 'JS_Corp');
        const snapshot = await get(managersRef);
        
        if (!snapshot.exists()) {
            return null;
        }
        
        const managers = snapshot.val();
        for (const [managerId, managerData] of Object.entries(managers)) {
            if (managerData.Email === email) {
                return managerId;
            }
        }
        
        return null;
    } catch (error) {
        console.error('Error finding manager by email:', error);
        return null;
    }
};

const addService = async (serviceData) => {
    try {
        // Add timestamp to the service data
        const serviceWithTimestamp = {
            ...serviceData,
            createdOn: new Date().toISOString()
        };

        // Create a new service entry
        const servicesRef = ref(db, 'Services');
        const newServiceRef = push(servicesRef);
        
        // Set the service data with the generated key
        await set(newServiceRef, serviceWithTimestamp);
        
        // Also add the site to the Sites collection for other modules
        const siteName = serviceData.siteName;
        if (siteName) {
            const createdOn = new Date().toISOString().replace(/T/, '_').replace(/:/g, '_').replace(/\..+/, '');
            
            // Prepare site data with createdOn
            const siteData = { createdOn };
            
            // Add manager email if assigned
            if (serviceData.assignedManager && serviceData.assignedManager.trim() !== '') {
                // Create a Firebase-safe key for the email (replace dots and @ with underscores)
                const emailKey = serviceData.assignedManager.replace(/[.@]/g, '_');
                siteData.ManagerEmails = {
                    [emailKey]: "true"
                };
            }
            
            // Store site with only createdOn and ManagerEmails structure
            const siteRef = ref(db, `Sites/${siteName}`);
            await set(siteRef, siteData);
            
            // Explicitly remove siteName field if it exists (safety)
            const siteNameFieldRef = ref(db, `Sites/${siteName}/siteName`);
            await remove(siteNameFieldRef);

            // Initialize attendance structure for the new site with createdOn
            const attendanceRef = ref(db, `attendance/${siteName}`);
            await set(attendanceRef, { createdOn });
            
            // IMPORTANT: Assign the new site to the selected manager
            if (serviceData.assignedManager && serviceData.assignedManager.trim() !== '') {
                const managerId = await findManagerIdByEmail(serviceData.assignedManager);
                if (managerId) {
                    console.log(`🔄 Assigning site "${siteName}" to manager "${managerId}" (${serviceData.assignedManager})`);
                    
                    // Add site to manager's Sites list
                    const managerSiteRef = ref(db, `JS_Corp/${managerId}/Sites/${siteName}`);
                    await set(managerSiteRef, true);
                    
                    console.log(`✅ Site "${siteName}" successfully assigned to manager "${managerId}"`);
                } else {
                    console.warn(`⚠️ Manager with email "${serviceData.assignedManager}" not found in JS_Corp collection`);
                }
            }
        }
        
        return { success: true, serviceId: newServiceRef.key };
    } catch (error) {
        throw new Error(`Failed to add service: ${error.message}`);
    }
};

const getAllServices = async () => {
    try {
        const servicesRef = ref(db, 'Services');
        const snapshot = await get(servicesRef);
        
        if (snapshot.exists()) {
            const services = [];
            snapshot.forEach((childSnapshot) => {
                services.push({
                    id: childSnapshot.key,
                    ...childSnapshot.val()
                });
            });
            return services;
        }
        return [];
    } catch (error) {
        throw new Error(`Failed to get all services: ${error.message}`);
    }
};

const checkSiteExists = async (siteName) => {
    try {
        // Convert input to lowercase for case-insensitive comparison
        const normalizedSiteName = siteName.toLowerCase();
        
        // Check in Sites collection first (primary check)
        const sitesRef = ref(db, 'Sites');
        const snapshot = await get(sitesRef);
        
        if (snapshot.exists()) {
            const sites = snapshot.val();
            const siteExists = Object.keys(sites).some(siteKey => {
                const storedSiteName = sites[siteKey].siteName || siteKey;
                return storedSiteName.toLowerCase() === normalizedSiteName;
            });
            if (siteExists) return true;
        }
        
        // Also check in Services collection for existing service requests
        const servicesRef = ref(db, 'Services');
        const servicesSnapshot = await get(servicesRef);
        
        if (servicesSnapshot.exists()) {
            const services = servicesSnapshot.val();
            const serviceSiteExists = Object.values(services).some(service => 
                service.siteName.toLowerCase() === normalizedSiteName
            );
            return serviceSiteExists;
        }
        
        return false;
    } catch (error) {
        throw new Error(`Failed to check site existence: ${error.message}`);
    }
};

const getServicesBySite = async (siteName) => {
    try {
        const servicesRef = ref(db, 'Services');
        const servicesQuery = query(servicesRef, orderByChild('siteName'), equalTo(siteName));
        const snapshot = await get(servicesQuery);
        
        if (snapshot.exists()) {
            const services = [];
            snapshot.forEach((childSnapshot) => {
                services.push({
                    id: childSnapshot.key,
                    ...childSnapshot.val()
                });
            });
            return services;
        }
        return [];
    } catch (error) {
        throw new Error(`Failed to get services by site: ${error.message}`);
    }
};

module.exports = {
    addService,
    getAllServices,
    checkSiteExists,
    getServicesBySite
}; 