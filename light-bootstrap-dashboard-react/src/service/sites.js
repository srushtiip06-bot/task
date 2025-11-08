import app from "../firebase"
import { getDatabase, ref, onValue} from "firebase/database"

const db = getDatabase(app)

export const getAllSites = (callback) => {
    const allSitesRef = ref(db, `Sites`);
    onValue(allSitesRef, callback)
}

export const editManagerEmails = (siteID, updates) => {
    const SitesRef = ref(db, `Sites/${siteID}/ManagerEmails`);
    return update(SitesRef, updates)
}