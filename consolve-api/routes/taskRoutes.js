const express = require("express");
const { 
    createTask, 
    getTasks, 
    getTaskById, 
    updateTask, 
    deleteTask, 
    updateTaskStatus,
    getEquipmentEngagement,
    getTasksBySite
} = require("../controller/taskController");

const router = express.Router();

// Create a new task for a site
router.post("/tasks/add", createTask);

// Get all tasks for a site via URL param (used by frontend)
router.get("/:siteName/tasks", getTasks);

// Single tasks search endpoint (supports both GET with query and POST with JSON body)
// GET  http://localhost:8080/api/tasks?siteid=Iskon&taskid=Task1
// POST http://localhost:8080/api/tasks  { siteid, taskid? }
router.get("/tasks", getTasksBySite);
// router.post("/tasks", getTasksBySite);

// Get a single task by ID
router.get("/:siteName/tasks/:taskId", getTaskById);

// Update a task
router.put("/:siteName/tasks/:taskId", updateTask);

// Delete a task
router.delete("/tasks/delete", deleteTask);
 
// Update task status
router.patch("/:siteName/tasks/:taskId/status", updateTaskStatus);

// Get equipment engagement details
router.get("/:siteName/equipment/:equipmentName/engagement", getEquipmentEngagement);

module.exports = router;