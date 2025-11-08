const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const { ref, get, set, update, remove } = require('firebase/database');

// ============= VALIDATION =============

function validateTaskFields(body) {
  const errors = [];

  const name = body.name ?? body.taskName;
  const start = body.startAt ?? body.startDate;
  const end = body.endAt ?? body.endDate;

  if (!name || String(name).trim() === '') {
    errors.push('taskName is required');
  }

  if (!start) {
    errors.push('startDate is required');
  }

  if (!end) {
    errors.push('endDate is required');
  }

  if (start && end) {
    const s = new Date(start);
    const e = new Date(end);

    if (isNaN(s.getTime())) {
      errors.push('startDate is not valid');
    }

    if (isNaN(e.getTime())) {
      errors.push('endDate is not valid');
    }

    if (s >= e) {
      errors.push('startDate must be before endDate');
    }
  }

  return errors;
}

function validateResources(resources) {
  if (!resources || resources.length === 0) {
    return { valid: true, errors: [] };
  }

  const errors = [];

  resources.forEach((resource, index) => {
    if (!resource.type || !['Equipment', 'Material'].includes(resource.type)) {
      errors.push(`Resource ${index + 1}: type must be 'Equipment' or 'Material'`);
    }
    
    if (!resource.name || resource.name.trim() === '') {
      errors.push(`Resource ${index + 1}: name is required`);
    }
    
    if (!resource.quantity || resource.quantity <= 0) {
      errors.push(`Resource ${index + 1}: quantity must be greater than 0`);
    }
  });

  return {
    valid: errors.length === 0,
    errors: errors
  };
}

// Helpers

const normalize = (raw, idFromKey) => {
  if (!raw) return null;
  const id = raw.id || raw.taskId || idFromKey;
  return {
    id,
    name: raw.name ?? raw.taskName ?? '',
    description: raw.description ?? '',
    siteId: raw.siteId ?? raw.site ?? null,
    startAt: raw.startAt ?? raw.startDate ?? null,
    endAt: raw.endAt ?? raw.endDate ?? null,
    status: raw.status ?? 'Pending',
    allocations: raw.allocations ?? raw.resources ?? []
  };
};

const denormalize = (obj) => ({
  id: obj.id,
  name: obj.name,
  description: obj.description || '',
  siteId: obj.siteId || null,
  siteName: obj.siteName || null,
  startAt: obj.startAt || null,
  endAt: obj.endAt || null,
  status: obj.status || 'Pending',
  allocations: Array.isArray(obj.allocations) ? obj.allocations : (obj.resources || [])
});

// ============= TASK OPERATIONS =============

// Find which site a task belongs to by scanning Sites tree
const findTaskSite = async (taskId) => {
  const sitesSnap = await get(ref(db, 'Sites'));
  if (!sitesSnap.exists()) return { siteId: null, task: null };
  const sites = sitesSnap.val() || {};
  for (const [sid, siteObj] of Object.entries(sites)) {
    const t = siteObj?.Tasks?.[taskId];
    if (t) return { siteId: sid, task: normalize(t, taskId) };
  }
  return { siteId: null, task: null };
};

// Create Task
const createTask = async (taskData) => {
  // Validate fields (supports both legacy and new field names)
  const fieldErrors = validateTaskFields(taskData);
  if (fieldErrors.length > 0) {
    const error = new Error(fieldErrors.join(', '));
    error.code = 'VALIDATION_ERROR';
    throw error;
  }

  // Validate resources
  const resources = taskData.allocations ?? taskData.resources;
  const resourceValidation = validateResources(resources);
  if (!resourceValidation.valid) {
    const error = new Error(resourceValidation.errors.join(', '));
    error.code = 'RESOURCE_VALIDATION_ERROR';
    throw error;
  }

  const taskId = taskData.id || uuidv4();
  const now = new Date().toISOString();

  const task = normalize({
    id: taskId,
    name: (taskData.name ?? taskData.taskName)?.trim(),
    description: (taskData.description ?? '').trim(),
    siteId: taskData.siteId ?? taskData.site ?? null,
    siteName: taskData.siteName ?? null,
    startAt: taskData.startAt ?? taskData.startDate,
    endAt: taskData.endAt ?? taskData.endDate,
    status: taskData.status ?? 'Pending',
    allocations: resources || []
  }, taskId);

  const toSave = { ...denormalize(task), createdAt: now, updatedAt: now };
  if (!toSave.siteId) {
    const error = new Error('siteId is required to create a task');
    error.code = 'VALIDATION_ERROR';
    throw error;
  }
  await set(ref(db, `Sites/${toSave.siteId}/Tasks/${taskId}`), toSave);
  return toSave;
};

// Get All Tasks
const getTasks = async (filters = {}) => {
  const { search, siteId, status } = filters || {};
  let tasks = [];
  if (siteId) {
    const snap = await get(ref(db, `Sites/${siteId}/Tasks`));
    const val = snap.exists() ? snap.val() : {};
    tasks = Object.entries(val).map(([id, data]) => normalize(data, id));
  } else {
    // Aggregate from all sites
    const sitesSnap = await get(ref(db, 'Sites'));
    const sites = sitesSnap.exists() ? sitesSnap.val() : {};
    Object.entries(sites).forEach(([sid, siteObj]) => {
      const tnode = siteObj?.Tasks || {};
      Object.entries(tnode).forEach(([id, data]) => {
        tasks.push(normalize({ ...data, siteId: data.siteId || sid }, id));
      });
    });
  }

  // Apply search filter
  if (search) {
    const searchLower = search.toLowerCase();
    tasks = tasks.filter(task => {
      const taskNameMatch = (task.name || '').toLowerCase().includes(searchLower);
      const descriptionMatch = (task.description || '').toLowerCase().includes(searchLower);
      return taskNameMatch || descriptionMatch;
    });
  }

  if (siteId) {
    tasks = tasks.filter(t => (t.siteId || '') === siteId);
  }
  if (status) {
    const st = String(status).toLowerCase();
    tasks = tasks.filter(t => String(t.status || '').toLowerCase() === st);
  }

  return tasks;
};

// Get Task by ID
const getTaskById = async (taskId) => {
  const { task } = await findTaskSite(taskId);
  if (!task) {
    const error = new Error('Task not found');
    error.code = 'TASK_NOT_FOUND';
    throw error;
  }
  return task;
};

// Update Task
const updateTask = async (taskId, updateData) => {
  const { siteId: currentSite, task: current } = await findTaskSite(taskId);
  if (!current) {
    const error = new Error('Task not found');
    error.code = 'TASK_NOT_FOUND';
    throw error;
  }
  const merged = normalize({ ...current, ...updateData, id: taskId }, taskId);

  // Validate dates if updating
  if (merged.startAt && merged.endAt) {
    const s = new Date(merged.startAt);
    const e = new Date(merged.endAt);
    if (s >= e) {
      const error = new Error('startDate must be before endDate');
      error.code = 'VALIDATION_ERROR';
      throw error;
    }
  }

  const toSave = { ...denormalize(merged), updatedAt: new Date().toISOString() };
  // Handle site path updates (site change)
  const oldSite = current.siteId || currentSite;
  const newSite = toSave.siteId || oldSite;
  if (!newSite) {
    const error = new Error('siteId is required');
    error.code = 'VALIDATION_ERROR';
    throw error;
  }
  if (oldSite && oldSite !== newSite) {
    await remove(ref(db, `Sites/${oldSite}/Tasks/${taskId}`));
  }
  await update(ref(db, `Sites/${newSite}/Tasks/${taskId}`), toSave);
  return normalize(toSave, taskId);
};

// Delete Task
const deleteTask = async (taskId) => {
  const { siteId, task } = await findTaskSite(taskId);
  if (!task) {
    const error = new Error('Task not found');
    error.code = 'TASK_NOT_FOUND';
    throw error;
  }
  if (siteId) {
    await remove(ref(db, `Sites/${siteId}/Tasks/${taskId}`));
  }
  return true;
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
};