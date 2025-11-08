const taskService = require("../service/taskService");

// Create Task
exports.createTask = async (req, res) => {
  try {
    const task = await taskService.createTask(req.body);
    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task
    });
  } catch (error) {
    console.error('Error creating task:', error);
    const statusCode = 
      error.code === 'VALIDATION_ERROR' || error.code === 'RESOURCE_VALIDATION_ERROR' ? 400 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
};

// Get All Tasks
exports.getTasks = async (req, res) => {
  try {
    const tasks = await taskService.getTasks(req.query);
    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    console.error('Error getting tasks:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Get Task by ID
exports.getTaskById = async (req, res) => {
  const { id } = req.params;
  try {
    const task = await taskService.getTaskById(id);
    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    console.error('Error getting task:', error);
    res.status(error.code === 'TASK_NOT_FOUND' ? 404 : 500).json({
      success: false,
      error: error.message
    });
  }
};

// Update Task
exports.updateTask = async (req, res) => {
  const { id } = req.params;
  try {
    const task = await taskService.updateTask(id, req.body);
    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task
    });
  } catch (error) {
    console.error('Error updating task:', error);
    const statusCode = 
      error.code === 'TASK_NOT_FOUND' ? 404 : 
      error.code === 'VALIDATION_ERROR' ? 400 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message
    });
  }
};

// Delete Task
exports.deleteTask = async (req, res) => {
  const { id } = req.params;
  try {
    await taskService.deleteTask(id);
    res.status(200).json({
      success: true,
      message: "Task deleted successfully"
    });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(error.code === 'TASK_NOT_FOUND' ? 404 : 500).json({
      success: false,
      error: error.message
    });
  }
};