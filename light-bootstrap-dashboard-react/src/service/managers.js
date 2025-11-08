import app from "../firebase"
import { getDatabase, onValue, ref, remove, update } from "firebase/database"

const db = getDatabase(app)

export const getAllManagers = (callback) => {
    const allManagersRef = ref(db, `JS_Corp`);
    onValue(allManagersRef, callback)
}

export const getManagerSites = (managerID, callback) => {
    console.log("used getManagerSites", managerID)
    const allSitesRef = ref(db, `JS_Corp/${managerID}`);
    onValue(allSitesRef, callback)
}

export const updateManagerSites = (managerID, updates) => {
    const SitesRef = ref(db, `JS_Corp/${managerID}/Sites`);
    return update(SitesRef, updates)
}

export const removeManagerSites = (managerID, siteToRemove) => {
    console.log("used removeManagerSites");
    const SitesRef = ref(db, `JS_Corp/${managerID}/Sites/${siteToRemove}`);
    return remove(SitesRef)
}

export const addManager = (managerID, updates) => {
    const managerRef = ref(db, `JS_Corp/${managerID}`);
    return update(managerRef, updates)
}
