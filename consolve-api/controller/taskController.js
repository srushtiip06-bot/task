const { db } = require("../config/firebase");
const { ref, set, get, update, remove, child } = require("firebase/database");

// Helper function to get a database reference
const getDbRef = (path) => ref(db, path);

// Create a new task
const createTask = async (req, res) => {
    try {
        let { Tasks, siteId, updates } = req.body;

        // Support both formats: { siteId, Tasks } and { siteId, updates: { Tasks } }
        if (!Tasks && updates && updates.Tasks) {
            Tasks = updates.Tasks;
        }
        
        // Validate required fields
        if (!siteId) {
            return res.status(400).json({
                success: false,
                message: 'siteId is required in the request body'
            });
        }
        
        if (!Tasks) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task data format. Expected { Tasks: { taskId: { ... } }, siteId: "your-site-id" } or { updates: { Tasks: { taskId: { ... } } }, siteId: "your-site-id" }'
            });
        }
        
        const taskId = Object.keys(Tasks)[0];
        const taskData = Tasks[taskId];
        
        if (!taskData) {
            return res.status(400).json({
                success: false,
                message: 'No task data provided'
            });
        }
        
        // Calculate duration in days if startDate and endDate are provided
        let durationInDays = 0;
        if (taskData.startDate && taskData.endDate) {
            const startDate = new Date(taskData.startDate);
            const endDate = new Date(taskData.endDate);
            durationInDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
        }
        
        // Get a reference to the task
        const taskRef = getDbRef(`Sites/${siteId}/tasks/${taskId}`);
        
        // Extract Resources before creating taskToSave to avoid including them in the main task data
        const { Resources, ...taskDataWithoutResources } = taskData;
        
        // Ensure task name starts with a capital letter
        const formattedTaskData = {
            ...taskDataWithoutResources
        };
        
        if (formattedTaskData.name) {
            formattedTaskData.name = formattedTaskData.name.charAt(0).toUpperCase() + 
                                   formattedTaskData.name.slice(1);
        }
        
        // Prepare the task data with timestamps
        const taskToSave = {
            ...formattedTaskData,
            durationInDays,
            updatedAt: new Date().toISOString()
        };
        
        // If this is a new task, set createdAt
        if (!taskData.createdAt) {
            taskToSave.createdAt = new Date().toISOString();
        }
        
        console.log('Task data to save (without Resources):', JSON.stringify(taskToSave, null, 2));
        
        // Save the task data
        await set(taskRef, taskToSave);
        
        // Save Resources in separate nodes and update inventory
        if (taskData.Resources) {
            const { Aggregates = {}, Equipment = {} } = taskData.Resources;
            
            // Save Aggregates
            const aggregatesRef = ref(db, `Sites/${siteId}/tasks/${taskId}/Resources/Aggregates`);
            await set(aggregatesRef, Aggregates);
            
            // Save Equipment and update engagement
            const equipmentRef = ref(db, `Sites/${siteId}/tasks/${taskId}/Resources/Equipment`);
            await set(equipmentRef, Equipment);
            
            // Update equipment engagement in inventory
            try {
                const equipmentUpdates = [];
                
                // Process equipment engagement
                console.log('Processing equipment engagement for task:', taskId);
                console.log('Equipment data:', JSON.stringify(Equipment, null, 2));
                
                for (const [equipmentId, equipment] of Object.entries(Equipment)) {
                    if (equipment && equipment.quantity > 0) {
                        console.log(`Processing equipment ${equipment.name} (ID: ${equipmentId}) with quantity: ${equipment.quantity}`);
                        try {
                            const equipmentType = equipment.type || 'General';
                            console.log(`Calling updateEquipmentEngagement with:`, {
                                siteId,
                                equipmentType,
                                equipmentName: equipment.name,
                                quantity: equipment.quantity
                            });
                            
                            const result = await inventoryService.updateEquipmentEngagement(
                                siteId,
                                equipmentType,
                                equipment.name,
                                equipment.quantity
                            );
                            
                            console.log(`Successfully updated equipment ${equipment.name}:`, result);
                            equipmentUpdates.push({
                                id: equipmentId,
                                status: 'success',
                                data: result
                            });
                        } catch (error) {
                            console.error(`Failed to update equipment ${equipment.name}:`, error);
                            equipmentUpdates.push({
                                id: equipmentId,
                                status: 'error',
                                error: error.message
                            });
                        }
                    }
                }
                
                // Log the results of equipment updates
                console.log('Equipment engagement updates:', equipmentUpdates);
                
            } catch (error) {
                console.error('Error updating equipment engagement:', error);
                // Don't fail the entire task creation if inventory update fails
                // but log it for investigation
            }
        }
        
        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            taskId
        });
    } catch (error) {
        console.error('Error creating task:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to create task',
            error: error.message 
        });
    }
};

// Get tasks by site and optional taskId from request body or query
const getTasksBySite = async (req, res) => {
    try {
        const { siteid, siteId, taskid, taskId } = { ...req.query, ...req.body };
        const siteName = (siteId || siteid || '').trim();
        const taskKey = taskId || taskid;

        if (!siteName) {
            return res.status(400).json({
                success: false,
                message: 'siteid is required in the request body'
            });
        }

        // If taskId provided, return only that task
        if (taskKey) {
            const taskRef = getDbRef(`Sites/${siteName}/tasks/${taskKey}`);
            const snapshot = await get(taskRef);

            if (!snapshot.exists()) {
                return res.status(404).json({
                    success: false,
                    message: 'Task not found'
                });
            }

            const baseTask = { id: snapshot.key, ...snapshot.val(), Resources: { Aggregates: {}, Equipment: {} } };

            const tasksRootRef = getDbRef(`Sites/${siteName}/tasks`);
            const aggregatesSnapshot = await get(child(tasksRootRef, `${taskKey}/Resources/Aggregates`));
            if (aggregatesSnapshot.exists()) {
                baseTask.Resources.Aggregates = aggregatesSnapshot.val();
            }
            const equipmentSnapshot = await get(child(tasksRootRef, `${taskKey}/Resources/Equipment`));
            if (equipmentSnapshot.exists()) {
                baseTask.Resources.Equipment = equipmentSnapshot.val();
            }

            return res.status(200).json({ success: true, task: baseTask });
        }

        // Otherwise, return all tasks for the site (same as getTasks but using body)
        const tasksRef = getDbRef(`Sites/${siteName}/tasks`);
        const snapshot = await get(tasksRef);

        if (!snapshot.exists()) {
            return res.status(200).json({ success: true, tasks: [] });
        }

        const tasks = [];
        for (const [id, data] of Object.entries(snapshot.val())) {
            const task = {
                id,
                ...data,
                Resources: { Aggregates: {}, Equipment: {} }
            };

            const aggregatesSnapshot = await get(child(tasksRef, `${id}/Resources/Aggregates`));
            if (aggregatesSnapshot.exists()) {
                task.Resources.Aggregates = aggregatesSnapshot.val();
            }
            const equipmentSnapshot = await get(child(tasksRef, `${id}/Resources/Equipment`));
            if (equipmentSnapshot.exists()) {
                task.Resources.Equipment = equipmentSnapshot.val();
            }

            tasks.push(task);
        }

        return res.status(200).json({ success: true, tasks });
    } catch (error) {
        console.error('Error fetching tasks by site:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch tasks',
            error: error.message
        });
    }
};

// Get all tasks for a site
const getTasks = async (req, res) => {
    try {
        const { siteName } = req.params;
        const tasksRef = getDbRef(`Sites/${siteName}/tasks`);
        const snapshot = await get(tasksRef);
        
        if (!snapshot.exists()) {
            return res.status(200).json({ success: true, tasks: [] });
        }
        
        const tasks = [];
        
        // Process each task
        for (const [taskId, taskData] of Object.entries(snapshot.val())) {
            const task = {
                id: taskId,
                ...taskData,
                Resources: {
                    Aggregates: {},
                    Equipment: {}
                }
            };
            
            // Fetch Aggregates
            const aggregatesSnapshot = await get(child(tasksRef, `${taskId}/Resources/Aggregates`));
            if (aggregatesSnapshot.exists()) {
                task.Resources.Aggregates = aggregatesSnapshot.val();
            }
            
            // Fetch Equipment
            const equipmentSnapshot = await get(child(tasksRef, `${taskId}/Resources/Equipment`));
            if (equipmentSnapshot.exists()) {
                task.Resources.Equipment = equipmentSnapshot.val();
            }
            
            tasks.push(task);
        }
        
        res.status(200).json({ success: true, tasks });
    } catch (error) {
        console.error('Error fetching tasks:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch tasks',
            error: error.message 
        });
    }
};

// Get a single task by ID
const getTaskById = async (req, res) => {
    try {
        const { siteName, taskId } = req.params;
        const snapshot = await get(getDbRef(`Sites/${siteName}/tasks/${taskId}`));
        
        if (!snapshot.exists()) {
            return res.status(404).json({ 
                success: false, 
                message: 'Task not found' 
            });
        }
        
        res.status(200).json({ 
            success: true, 
            task: { id: snapshot.key, ...snapshot.val() } 
        });
    } catch (error) {
        console.error('Error fetching task:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch task',
            error: error.message 
        });
    }
};

// Update a task
const updateTask = async (req, res) => {
    try {
        const { siteName, taskId } = req.params;
        let taskData = req.body;
        
        // If the request contains a Tasks object with the task data, extract it
        if (taskData.Tasks && taskData.Tasks[taskId]) {
            taskData = taskData.Tasks[taskId];
        }
        
        // Check if task exists
        const taskPath = `Sites/${siteId}/tasks/${taskId}`;
        const taskRef = getDbRef(taskPath);
        const snapshot = await get(taskRef);
        
        if (!snapshot.exists()) {
            return res.status(404).json({ 
                success: false, 
                message: 'Task not found' 
            });
        }
        
        // Calculate duration in days if dates are being updated
        let updateData = { ...taskData };
        
        // If Resources is present in the update, handle it separately
        const resources = updateData.Resources;
        delete updateData.Resources; // Remove Resources from the main update data
        
        if (taskData.startDate && taskData.endDate) {
            const startDate = new Date(taskData.startDate);
            const endDate = new Date(taskData.endDate);
            updateData.durationInDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
        }
        
        // Update the main task data
        await update(taskRef, {
            ...updateData,
            updatedAt: new Date().toISOString()
        });
        
        // Handle Resources update if present
        if (resources) {
            const { Aggregates = {}, Equipment = {} } = resources;
            
            // Update Aggregates if they exist
            if (Object.keys(Aggregates).length > 0) {
                const aggregatesRef = ref(db, `${taskPath}/Resources/Aggregates`);
                await update(aggregatesRef, Aggregates);
            }
            
            // Update Equipment if they exist
            if (Object.keys(Equipment).length > 0) {
                const equipmentRef = ref(db, `${taskPath}/Resources/Equipment`);
                await update(equipmentRef, Equipment);
            }
        }
        
        res.status(200).json({ 
            success: true, 
            message: 'Task updated successfully' 
        });
    } catch (error) {
        console.error('Error updating task:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to update task',
            error: error.message 
        });
    }
};

// Delete a task
const deleteTask = async (req, res) => {
    try {
        const { siteId, taskId } = req.body;
        const taskRef = getDbRef(`Sites/${siteId}/tasks/${taskId}`);
        
        // Check if task exists
        const snapshot = await get(taskRef);
        if (!snapshot.exists()) {
            return res.status(404).json({ 
                success: false, 
                message: 'Task not found' 
            });
        }
        
        // Delete the task
        await remove(taskRef);
        
        res.status(200).json({ 
            success: true, 
            message: 'Task deleted successfully' 
        });
    } catch (error) {
        console.error('Error deleting task:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to delete task',
            error: error.message 
        });
    }
};

// Update task status
const updateTaskStatus = async (req, res) => {
    try {
        const { siteName, taskId } = req.params;
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'Status is required'
            });
        }

        const taskRef = ref(db, `Sites/${siteName}/tasks/${taskId}`);
        const snapshot = await get(taskRef);

        if (!snapshot.exists()) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        await update(taskRef, {
            status,
            updatedAt: new Date().toISOString()
        });

        res.json({
            success: true,
            message: 'Task status updated successfully',
            taskId,
            status
        });
    } catch (error) {
        console.error('Error updating task status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update task status',
            error: error.message
        });
    }
};

/**
 * Get equipment engagement details
 * @route GET /api/tasks/:siteName/equipment/:equipmentName/engagement
 */
const getEquipmentEngagement = async (req, res) => {
    try {
        const { siteName, equipmentName } = req.params;
        const { type = 'General' } = req.query;

        // Get current engagement status
        const engagement = await taskService.getEquipmentEngagement(siteName, type, equipmentName);
        
        // Find tasks using this equipment
        const tasksUsingEquipment = await taskService.findTasksUsingEquipment(siteName, equipmentName);

        res.json({
            success: true,
            data: {
                equipment: engagement,
                tasks: tasksUsingEquipment
            }
        });
    } catch (error) {
        console.error('Error getting equipment engagement:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get equipment engagement',
            error: error.message
        });
    }
};

// Export all controller functions
module.exports = {
    createTask,
    getTasksBySite,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
    updateTaskStatus,
    getEquipmentEngagement
};