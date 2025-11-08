import React, { useEffect, useState, useMemo } from "react";
import { useParams, useHistory } from "react-router-dom/cjs/react-router-dom";
import { Box, Typography, Chip, Button, Stack, Paper, Divider, Grid, Table, TableHead, TableRow, TableCell, TableBody, Dialog, DialogTitle, DialogContent, DialogActions, TextField, FormControl, InputLabel, Select, MenuItem, IconButton, Tooltip } from "@mui/material";
import { Add, Close, Delete } from "@mui/icons-material";
import dayjs from "dayjs";
import { useSnackbar } from "notistack";
import { useAuth } from "../../contexts/AuthContext";
import { fetchUserSites } from "../../service/api";
import { getAllSites } from "../../service/sites";

const statusColor = (status) => {
  const s = (status || "").toString().toLowerCase();
  if (s === "active") return "success";
  if (s === "pending") return "warning";
  if (s === "completed") return "error";
  return "default";
};

export default function SiteDetails() {
  const { enqueueSnackbar } = useSnackbar();
  const { currentUser } = useAuth();
  const history = useHistory();
  const { siteId } = useParams();

  const [site, setSite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDarkTheme, setIsDarkTheme] = useState(() => {
    try { return document.body.classList.contains('dark-theme'); } catch { return false; }
  });

  useEffect(() => {
    const checkTheme = () => setIsDarkTheme(document.body.classList.contains('dark-theme'));
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const load = async () => {
      if (!siteId) return;
      try {
        // 1) Try backend assigned sites
        let found = null;
        try {
          if (currentUser?.uid) {
            const list = await fetchUserSites(currentUser.uid);
            const arr = Array.isArray(list) ? list : [];
            found = arr.find((s) => (
              s?.siteId === siteId || s?.id === siteId || s?.name === siteId || s?.SiteName === siteId
            ));
          }
        } catch {}

        // 2) Fallback: Firebase Sites tree
        if (!found) {
          try {
            await new Promise((resolve) => {
              const unsub = getAllSites((snapshot) => {
                try {
                  const data = snapshot.val() || {};
                  // Match by key or by common fields
                  if (data[siteId]) {
                    found = { id: siteId, ...data[siteId] };
                  } else {
                    const entry = Object.entries(data).find(([id, val]) => (
                      id === siteId || val?.SiteName === siteId || val?.name === siteId
                    ));
                    if (entry) found = { id: entry[0], ...entry[1] };
                  }
                } finally {
                  try { unsub(); } catch {}
                  resolve();
                }
              });
            });
          } catch {}
        }

        // 3) Last resort: set minimal site so UI renders
        if (!found) {
          enqueueSnackbar("Site not found in assignments. Showing empty shell.", { variant: "info" });
          setSite({ id: siteId, siteName: siteId });
        } else {
          setSite(found);
        }
      } catch (e) {
        enqueueSnackbar("Failed to load site details", { variant: "error" });
        setSite({ id: siteId, siteName: siteId });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [currentUser?.uid, siteId, enqueueSnackbar]);

  const goBack = () => history.push("/admin/sites");
  const createTask = () => { setIsEditing(false); setEditingTaskId(""); setOpen(true); };
  const openEdit = (t) => {
    setIsEditing(true);
    setEditingTaskId(t.id);
    setTaskName(t.name || "");
    setDescription(t.description || "");
    setStartAt(t.startAt ? dayjs(t.startAt).format('YYYY-MM-DDTHH:mm') : "");
    setEndAt(t.endAt ? dayjs(t.endAt).format('YYYY-MM-DDTHH:mm') : "");
    // Prefill allocations if present
    const pre = (t.allocations || []).map(a => ({
      type: a.type || "Equipment",
      resourceId: a.resourceId || a.name || "",
      quantity: a.quantity || 1,
      start: a.start ? dayjs(a.start).format('YYYY-MM-DDTHH:mm') : "",
      end: a.end ? dayjs(a.end).format('YYYY-MM-DDTHH:mm') : "",
    }));
    setAllocations(pre.length ? pre : [{ type: "Equipment", resourceId: "", quantity: 1, start: "", end: "" }]);
    setErrors({});
    setOpen(true);
  };

  const siteTitle = useMemo(() => site?.siteName || site?.SiteName || site?.name || siteId, [site, siteId]);

  // Load tasks from localStorage and filter by siteId
  const [refreshKey, setRefreshKey] = useState(0);
  const tasksForSite = useMemo(() => {
    try {
      const raw = localStorage.getItem('tasks:list');
      const list = raw ? JSON.parse(raw) : [];
      return (list || []).filter(t => t.siteId === siteId);
    } catch {
      return [];
    }
  }, [siteId, loading, refreshKey]);

  // Task form dialog state (mirrors Tasks.js fields)
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState("");
  const [taskName, setTaskName] = useState("");
  const [description, setDescription] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [allocations, setAllocations] = useState([
    { type: "Equipment", resourceId: "", quantity: 1, start: "", end: "" }
  ]);
  const [errors, setErrors] = useState({});

  // Task details modal state
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [extendOpen, setExtendOpen] = useState(false);
  const [newEnd, setNewEnd] = useState("");
  const [addAllocOpen, setAddAllocOpen] = useState(false);
  const [allocForm, setAllocForm] = useState({ type: "Equipment", name: "", quantity: 1, start: "", end: "" });

  const resetForm = () => {
    setTaskName("");
    setDescription("");
    setStartAt("");
    setEndAt("");
    setAllocations([{ type: "Equipment", resourceId: "", quantity: 1, start: "", end: "" }]);
    setErrors({});
  };

  const handleClose = () => { setOpen(false); resetForm(); setIsEditing(false); setEditingTaskId(""); };

  const openDetails = (task) => { setSelectedTask(task); setDetailsOpen(true); };
  const closeDetails = () => { setDetailsOpen(false); setSelectedTask(null); };

  const persistSelectedTask = (updated) => {
    try {
      const raw = localStorage.getItem('tasks:list');
      const list = raw ? JSON.parse(raw) : [];
      const idx = list.findIndex(t => t.id === updated.id);
      if (idx >= 0) { list[idx] = updated; localStorage.setItem('tasks:list', JSON.stringify(list)); }
    } catch {}
    setSelectedTask(updated);
    setRefreshKey((k)=>k+1);
  };

  const handleExtendSave = () => {
    if (!selectedTask) return;
    const endIso = newEnd ? dayjs(newEnd).toISOString() : null;
    const updated = { ...selectedTask, endAt: endIso };
    persistSelectedTask(updated);
    setExtendOpen(false);
  };

  const handleFreeResources = () => {
    if (!selectedTask) return;
    const updated = { ...selectedTask, allocations: [] };
    persistSelectedTask(updated);
  };

  const handleAddAllocationSave = () => {
    if (!selectedTask) return;
    const add = { ...allocForm, quantity: Number(allocForm.quantity) || 1, start: allocForm.start ? dayjs(allocForm.start).toISOString() : null, end: allocForm.end ? dayjs(allocForm.end).toISOString() : null };
    const updated = { ...selectedTask, allocations: [...(selectedTask.allocations || []), add] };
    persistSelectedTask(updated);
    setAddAllocOpen(false);
    setAllocForm({ type: "Equipment", name: "", quantity: 1, start: "", end: "" });
  };

  const DUMMY_RESOURCES = {
    Equipment: [
      { id: "eq-1", name: "Excavator" },
      { id: "eq-2", name: "Crane" },
      { id: "eq-3", name: "Bulldozer" }
    ],
    Material: [
      { id: "mt-1", name: "Cement" },
      { id: "mt-2", name: "Steel" },
      { id: "mt-3", name: "Sand" }
    ]
  };

  const resourcesForType = (type) => DUMMY_RESOURCES[type] || [];

  const isOverlapping = (aStart, aEnd, bStart, bEnd) => {
    return dayjs(aStart).isBefore(bEnd) && dayjs(bStart).isBefore(aEnd);
  };

  const validate = () => {
    const e = {};
    if (!taskName.trim()) e.taskName = "Task Name is required";
    if (startAt && endAt && !dayjs(startAt).isBefore(dayjs(endAt))) {
      e.timeRange = "Start must be before End";
    }
    allocations.forEach((al, idx) => {
      if (!al.resourceId) e[`alloc_${idx}_resourceId`] = "Select a resource";
      if (!al.quantity || Number(al.quantity) <= 0) e[`alloc_${idx}_quantity`] = "Must be positive";
      if (al.start && al.end && !dayjs(al.start).isBefore(dayjs(al.end))) {
        e[`alloc_${idx}_time`] = "Allocation start must be before end";
      }
    });
    // Intra-form overlap for same resource
    for (let i = 0; i < allocations.length; i++) {
      const a = allocations[i];
      if (!a.resourceId || !a.start || !a.end) continue;
      for (let j = i + 1; j < allocations.length; j++) {
        const b = allocations[j];
        if (!b.resourceId || !b.start || !b.end) continue;
        if (a.resourceId === b.resourceId && isOverlapping(a.start, a.end, b.start, b.end)) {
          e[`alloc_${i}_overlap`] = "Overlaps another allocation for this resource in the form";
          e[`alloc_${j}_overlap`] = "Overlaps another allocation for this resource in the form";
        }
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAddAllocation = () => setAllocations((arr) => ([...arr, { type: "Equipment", resourceId: "", quantity: 1, start: "", end: "" }]));
  const handleRemoveAllocation = (index) => setAllocations((arr) => arr.filter((_, i) => i !== index));
  const handleAllocationChange = (index, field, value) => setAllocations((arr) => arr.map((item, i) => i === index ? { ...item, [field]: value } : item));

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const raw = localStorage.getItem('tasks:list');
      const list = raw ? JSON.parse(raw) : [];
      if (isEditing && editingTaskId) {
        // Update existing
        const idx = list.findIndex(t => t.id === editingTaskId);
        if (idx === -1) throw new Error('Task not found');
        const updatedTask = {
          ...list[idx],
          name: taskName.trim(),
          description: description.trim(),
          startAt: startAt ? dayjs(startAt).toISOString() : null,
          endAt: endAt ? dayjs(endAt).toISOString() : null,
          allocations: allocations.map((a) => ({
            ...a,
            name: a.resourceId || a.name,
            start: a.start ? dayjs(a.start).toISOString() : null,
            end: a.end ? dayjs(a.end).toISOString() : null,
            quantity: Number(a.quantity)
          }))
        };
        const clone = [...list];
        clone[idx] = updatedTask;
        localStorage.setItem('tasks:list', JSON.stringify(clone));
        // Best-effort API PATCH
        try {
          fetch(`/api/tasks/${encodeURIComponent(editingTaskId)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: updatedTask.name,
              description: updatedTask.description,
              startAt: updatedTask.startAt,
              endAt: updatedTask.endAt
            })
          }).catch(() => {});
        } catch {}
        enqueueSnackbar('Task updated successfully', { variant: 'success' });
      } else {
        // Create new
        const newTask = {
          id: `task-${Date.now()}`,
          name: taskName.trim(),
          description: description.trim(),
          siteId: siteId, // lock to current site
          startAt: startAt ? dayjs(startAt).toISOString() : null,
          endAt: endAt ? dayjs(endAt).toISOString() : null,
          allocations: allocations.map((a) => ({
            ...a,
            start: a.start ? dayjs(a.start).toISOString() : null,
            end: a.end ? dayjs(a.end).toISOString() : null,
            quantity: Number(a.quantity)
          }))
        };
        const updated = [newTask, ...(Array.isArray(list) ? list : [])];
        localStorage.setItem('tasks:list', JSON.stringify(updated));
        // Best-effort API POST (non-blocking)
        try {
          fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTask)
          }).catch(() => {});
        } catch {}
        enqueueSnackbar('Task created successfully', { variant: 'success' });
      }
      setOpen(false);
      resetForm();
      setIsEditing(false);
      setEditingTaskId("");
      setRefreshKey((k) => k + 1);
    } catch {
      enqueueSnackbar(isEditing ? 'Failed to update task' : 'Failed to create task', { variant: 'error' });
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 600, color: isDarkTheme ? '#ffffff' : '#333' }}>
          Site Tasks
        </Typography>
      </Stack>

      <Paper elevation={3} sx={{ p: 2, borderRadius: 2 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
          <Button variant="outlined" color="secondary" onClick={goBack}>Back to Tasks</Button>
          <Button variant="contained" onClick={createTask}>+ Add New Task</Button>
        </Stack>

        {loading ? (
          <Typography variant="body2" color="text.secondary">Loading...</Typography>
        ) : !site ? (
          <Typography variant="body2" color="text.secondary">Site not found or not assigned.</Typography>
        ) : (
          <>
            {/* Site header info */}
            <Box sx={{ mb: 2, px: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Manage tasks for {siteTitle}</Typography>
            </Box>

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Task Name</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Start Date</TableCell>
                  <TableCell>End Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tasksForSite.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                      <Box sx={{ mb: 1, opacity: 0.7 }}>NO TASKS FOUND</Box>
                      <Button variant="outlined" onClick={createTask}>+ Add New Task</Button>
                    </TableCell>
                  </TableRow>
                ) : (
                  tasksForSite.map((t) => (
                    <TableRow key={t.id} hover sx={{ cursor: 'pointer' }} onClick={() => history.push(`/admin/task/${t.id}`)}>
                      <TableCell>{t.name}</TableCell>
                      <TableCell sx={{ maxWidth: 360, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.description}</TableCell>
                      <TableCell>{t.startAt ? new Date(t.startAt).toLocaleString() : '-'}</TableCell>
                      <TableCell>{t.endAt ? new Date(t.endAt).toLocaleString() : '-'}</TableCell>
                      <TableCell>{t.status || '-'}</TableCell>
                      <TableCell align="right" onClick={(e)=> e.stopPropagation()}>
                        <Button size="small" variant="text" onClick={() => history.push(`/admin/task/${t.id}`)} sx={{ mr: 1 }}>View</Button>
                        <Button size="small" variant="text" onClick={() => openEdit(t)}>Edit</Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </>
        )}
      </Paper>

      {/* Create Task Dialog (same fields as main form) */}
      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="md"
        PaperProps={{ sx: { borderRadius: 3, backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff", color: isDarkTheme ? "#ffffff" : "#333" } }}
      >
        <DialogTitle sx={{ bgcolor: '#1976D2', color: 'white', fontSize: '1.25rem', fontWeight: 600, py: 2, px: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {isEditing ? 'Edit Task' : 'Create Task'}
          <IconButton aria-label="close" onClick={handleClose} sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.2)', '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' } }} size="small">
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 0, backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff" }}>
          <Box id="siteTaskForm" component="form" onSubmit={onSubmit} sx={{ p: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField fullWidth required label="Task Name" value={taskName} onChange={(e) => setTaskName(e.target.value)} error={Boolean(errors.taskName)} helperText={errors.taskName} />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField fullWidth label="Site" value={siteTitle} InputProps={{ readOnly: true }} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Description" value={description} onChange={(e) => setDescription(e.target.value)} multiline minRows={3} />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField type="datetime-local" fullWidth label="Start Date/Time" value={startAt} onChange={(e) => setStartAt(e.target.value)} InputLabelProps={{ shrink: true }} />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField type="datetime-local" fullWidth label="End Date/Time" value={endAt} onChange={(e) => setEndAt(e.target.value)} InputLabelProps={{ shrink: true }} />
              </Grid>
              {errors.timeRange && (
                <Grid item xs={12}>
                  <Typography color="error" variant="body2">{errors.timeRange}</Typography>
                </Grid>
              )}

              <Grid item xs={12}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="subtitle1" fontWeight={600}>Resource Allocation</Typography>
                  <Button size="small" startIcon={<Add />} onClick={handleAddAllocation}>Add Allocation</Button>
                </Box>
                <Divider sx={{ mb: 2 }} />

                {allocations.map((al, idx) => (
                  <Paper key={idx} variant="outlined" sx={{ p: 2, mb: 2 }}>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControl fullWidth>
                          <InputLabel id={`type-${idx}`}>Resource Type</InputLabel>
                          <Select labelId={`type-${idx}`} label="Resource Type" value={al.type} onChange={(e) => handleAllocationChange(idx, 'type', e.target.value)}>
                            <MenuItem value="Equipment">Equipment</MenuItem>
                            <MenuItem value="Material">Material</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControl fullWidth error={Boolean(errors[`alloc_${idx}_resourceId`])}>
                          <InputLabel id={`res-${idx}`}>Aggregate</InputLabel>
                          <Select labelId={`res-${idx}`} label="Aggregate" value={al.resourceId} onChange={(e) => handleAllocationChange(idx, 'resourceId', e.target.value)}>
                            {resourcesForType(al.type).map((r) => (
                              <MenuItem key={r.id} value={r.id}>{r.name}</MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                        {errors[`alloc_${idx}_resourceId`] && (
                          <Typography color="error" variant="caption">{errors[`alloc_${idx}_resourceId`]}</Typography>
                        )}
                      </Grid>
                      <Grid item xs={12} sm={6} md={2}>
                        <TextField type="number" fullWidth label="Quantity" value={al.quantity} onChange={(e) => handleAllocationChange(idx, 'quantity', e.target.value)} error={Boolean(errors[`alloc_${idx}_quantity`])} helperText={errors[`alloc_${idx}_quantity`]} inputProps={{ min: 1 }} />
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <TextField type="datetime-local" fullWidth label="Allocation Start" value={al.start} onChange={(e) => handleAllocationChange(idx, 'start', e.target.value)} InputLabelProps={{ shrink: true }} />
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <TextField type="datetime-local" fullWidth label="Allocation End" value={al.end} onChange={(e) => handleAllocationChange(idx, 'end', e.target.value)} InputLabelProps={{ shrink: true }} />
                      </Grid>
                      {(errors[`alloc_${idx}_time`] || errors[`alloc_${idx}_overlap`]) && (
                        <Grid item xs={12}>
                          <Typography color="error" variant="caption">{errors[`alloc_${idx}_time`] || errors[`alloc_${idx}_overlap`]}</Typography>
                        </Grid>
                      )}
                      <Grid item xs={12} md="auto">
                        <Tooltip title="Remove allocation">
                          <span>
                            <IconButton onClick={() => handleRemoveAllocation(idx)} disabled={allocations.length === 1}>
                              <Delete />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </Grid>
                    </Grid>
                  </Paper>
                ))}
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button type="button" variant="outlined" onClick={handleClose} sx={{ px: 4, py: 1.2, borderRadius: 2, textTransform: 'none', fontWeight: 500 }}>
            Cancel
          </Button>
          <Button type="submit" form="siteTaskForm" variant="contained" sx={{ px: 4, py: 1.2, borderRadius: 2, textTransform: 'none', fontWeight: 600, bgcolor: '#1976D2', '&:hover': { bgcolor: '#1565C0' } }}>
            {isEditing ? 'Save Changes' : 'Create Task'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Task Details Modal (Sized to preserve sidebar) */}
      <Dialog open={detailsOpen} onClose={closeDetails} fullWidth maxWidth="lg">
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>{selectedTask?.name || 'Task Details'}</Typography>
            <Typography variant="caption" color="text.secondary">ID: {selectedTask?.id}</Typography>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip size="small" label={(selectedTask?.status || 'Pending').toString()} />
            <Button onClick={closeDetails}>Close</Button>
          </Stack>
        </DialogTitle>
        <DialogContent dividers>
          {selectedTask && (
            <Box>
              {/* Task Details */}
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, mb: 2 }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>Task Details</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" color="text.secondary">Description</Typography>
                    <Typography variant="body2">{selectedTask.description || '-'}</Typography>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Typography variant="caption" color="text.secondary">Site</Typography>
                    <Typography variant="body2">{siteTitle}</Typography>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Typography variant="caption" color="text.secondary">Time</Typography>
                    <Typography variant="body2">{selectedTask.startAt ? dayjs(selectedTask.startAt).format('YYYY-MM-DD HH:mm') : '-'} — {selectedTask.endAt ? dayjs(selectedTask.endAt).format('YYYY-MM-DD HH:mm') : '-'}</Typography>
                  </Grid>
                </Grid>
              </Paper>

              {/* Resource Allocation */}
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="subtitle2">Resource Allocation</Typography>
                  <Stack direction="row" spacing={1}>
                    <Button size="small" variant="contained" onClick={() => setAddAllocOpen(true)}>Add Resource</Button>
                    <Button size="small" variant="outlined" onClick={() => setExtendOpen(true)}>Extend Time</Button>
                    <Button size="small" variant="outlined" color="warning" onClick={handleFreeResources}>Free Resources</Button>
                  </Stack>
                </Stack>
                {(selectedTask.allocations || []).length === 0 ? (
                  <Typography variant="body2" color="text.secondary">No resources assigned</Typography>
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Resource Name</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell>Allocation Period</TableCell>
                        <TableCell align="right">Quantity</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {(selectedTask.allocations || []).map((a, idx) => (
                        <TableRow key={idx}>
                          <TableCell>{a.name || a.resourceId || '-'}</TableCell>
                          <TableCell>{a.type || 'Resource'}</TableCell>
                          <TableCell>
                            {a.start ? dayjs(a.start).format('YYYY-MM-DD HH:mm') : '-'} {'–'} {a.end ? dayjs(a.end).format('YYYY-MM-DD HH:mm') : '-'}
                          </TableCell>
                          <TableCell align="right">{a.quantity ?? '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </Paper>
            </Box>
          )}
        </DialogContent>
      </Dialog>

      {/* Extend Time Modal */}
      <Dialog open={extendOpen} onClose={()=>setExtendOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Extend Task Time</DialogTitle>
        <DialogContent>
          <TextField type="datetime-local" label="New End Date/Time" value={newEnd} onChange={(e)=>setNewEnd(e.target.value)} fullWidth InputLabelProps={{ shrink: true }} sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setExtendOpen(false)}>Cancel</Button>
          <Button onClick={handleExtendSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      {/* Add Resource Allocation Modal */}
      <Dialog open={addAllocOpen} onClose={()=>setAddAllocOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add Resource</DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel id="alloc-type">Type</InputLabel>
                <Select labelId="alloc-type" label="Type" value={allocForm.type} onChange={(e)=>setAllocForm(f=>({...f, type: e.target.value}))}>
                  <MenuItem value="Equipment">Equipment</MenuItem>
                  <MenuItem value="Material">Material</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Resource Name" value={allocForm.name} onChange={(e)=>setAllocForm(f=>({...f, name: e.target.value}))} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="number" label="Quantity" inputProps={{ min:1 }} value={allocForm.quantity} onChange={(e)=>setAllocForm(f=>({...f, quantity: e.target.value}))} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="datetime-local" label="Start" InputLabelProps={{ shrink: true }} value={allocForm.start} onChange={(e)=>setAllocForm(f=>({...f, start: e.target.value}))} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth type="datetime-local" label="End" InputLabelProps={{ shrink: true }} value={allocForm.end} onChange={(e)=>setAllocForm(f=>({...f, end: e.target.value}))} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setAddAllocOpen(false)}>Cancel</Button>
          <Button onClick={handleAddAllocationSave} variant="contained">Add</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
