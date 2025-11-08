const {app} = require("./firebase")
const {getDatabase} = require("firebase/database")

const db = getDatabase(app)

module.exports = db