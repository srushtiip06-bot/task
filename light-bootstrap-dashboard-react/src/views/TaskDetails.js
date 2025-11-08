import React, { useEffect, useMemo, useState } from "react";
import { useParams, useHistory } from "react-router-dom";
import dayjs from "dayjs";
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Chip,
  Button,
  IconButton,
  TextField,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Fade,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from "@mui/material";
import { ArrowBack, Edit, Save } from "@mui/icons-material";
import { fetchTaskById, updateTask, fetchAllocations, addAllocation, deleteAllocation, fetchSites, updateAllocation } from "../service/api";

const loadLocalTask = (id) => {
  try {
    const raw = localStorage.getItem("tasks:list");
    const list = raw ? JSON.parse(raw) : [];
    return list.find((t) => t.id === id) || null;
  } catch {
    return null;
  }
};

export default function TaskDetails() {
  const { id } = useParams();
  const history = useHistory();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [task, setTask] = useState(null);
  const [nameEdit, setNameEdit] = useState("");
  const [nameEditing, setNameEditing] = useState(false);
  const [extendOpen, setExtendOpen] = useState(false);
  const [newEnd, setNewEnd] = useState("");
  const [allocations, setAllocations] = useState([]);
  const [allocLoading, setAllocLoading] = useState(false);
  const [addAllocOpen, setAddAllocOpen] = useState(false);
  const [allocForm, setAllocForm] = useState({ type: "Equipment", name: "", quantity: 1, start: "", end: "" });
  const [siteName, setSiteName] = useState("");
  // Per-allocation extend dialog
  const [extendAllocOpen, setExtendAllocOpen] = useState(false);
  const [extendAllocIdx, setExtendAllocIdx] = useState(-1);
  const [extendAllocEnd, setExtendAllocEnd] = useState("");

  // Theme tracking (dark mode)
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
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        // Try API first
        const data = await fetchTaskById(id);
        if (mounted) {
          setTask(data);
          setNameEdit((data?.name || ""));
        }
      } catch (e) {
        // Fallback to localStorage
        const local = loadLocalTask(id);
        if (mounted) {
          setTask(local);
          setNameEdit((local?.name || ""));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  // Resolve site name from Firebase (fallback only shows siteId if not found)
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!task?.siteId) { setSiteName(""); return; }
      try {
        const sites = await fetchSites();
        const found = (sites || []).find(s => s.id === task.siteId || s.siteId === task.siteId || s.SiteName === task.siteId || s.name === task.siteId);
        if (mounted) setSiteName(found?.siteName || found?.SiteName || found?.name || found?.id || task.siteId);
      } catch {
        if (mounted) setSiteName(task.siteId);
      }
    })();
    return () => { mounted = false; };
  }, [task?.siteId]);

  // Load allocations from API, fall back to task.allocations once task available
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!task?.id) return;
      setAllocLoading(true);
      try {
        const list = await fetchAllocations(task.id);
        if (mounted) setAllocations(Array.isArray(list) ? list : (task.allocations || []));
      } catch {
        if (mounted) setAllocations(task.allocations || []);
      } finally {
        if (mounted) setAllocLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [task?.id]);

  const status = (task?.status || "Pending").toString();

  // Removed timeline/stepper/progress as requested

  const handleSaveName = async () => {
    if (!task) return;
    const updated = { ...task, name: nameEdit };
    setSaving(true);
    try {
      try {
        await updateTask(task.id, { name: nameEdit });
      } catch {}
      // Update local cache
      setTask(updated);
      try {
        const raw = localStorage.getItem("tasks:list");
        const list = raw ? JSON.parse(raw) : [];
        const idx = list.findIndex((t) => t.id === task.id);
        if (idx >= 0) { list[idx] = updated; localStorage.setItem("tasks:list", JSON.stringify(list)); }
      } catch {}
      setNameEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleFreeResources = async () => {
    // Best-effort: if API supports bulk delete, integrate here; otherwise clear locally
    try {
      // Attempt to delete individually when IDs exist
      for (const a of allocations) {
        if (a?.id) {
          try { await deleteAllocation(a.id); } catch {}
        }
      }
    } catch {}
    setAllocations([]);
  };

  const handleExtend = async () => {
    if (!task) return;
    const newEndIso = newEnd ? dayjs(newEnd).toISOString() : null;
    if (!newEndIso) return;
    setSaving(true);
    try {
      try {
        await updateTask(task.id, { endAt: newEndIso });
      } catch {}
      const updated = { ...task, endAt: newEndIso };
      setTask(updated);
      try {
        const raw = localStorage.getItem("tasks:list");
        const list = raw ? JSON.parse(raw) : [];
        const idx = list.findIndex((t) => t.id === task.id);
        if (idx >= 0) { list[idx] = updated; localStorage.setItem("tasks:list", JSON.stringify(list)); }
      } catch {}
      setExtendOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const refreshAllocations = async () => {
    if (!task?.id) return;
    setAllocLoading(true);
    try {
      const list = await fetchAllocations(task.id);
      setAllocations(Array.isArray(list) ? list : (task.allocations || []));
    } catch {
      setAllocations(task.allocations || []);
    } finally {
      setAllocLoading(false);
    }
  };

  const handleAddAllocationSave = async () => {
    if (!task?.id) return;
    const newAlloc = {
      type: allocForm.type,
      name: allocForm.name,
      quantity: Number(allocForm.quantity) || 1,
      start: allocForm.start ? dayjs(allocForm.start).toISOString() : null,
      end: allocForm.end ? dayjs(allocForm.end).toISOString() : null,
    };
    // Optimistic local update
    setAllocations((prev) => [...prev, { ...newAlloc, id: undefined }]);
    // Persist to localStorage copy of task
    try {
      const raw = localStorage.getItem('tasks:list');
      const list = raw ? JSON.parse(raw) : [];
      const idx = list.findIndex((t) => t.id === task.id);
      if (idx >= 0) {
        const clone = [...list];
        const t = { ...clone[idx] };
        t.allocations = [...(t.allocations || []), newAlloc];
        clone[idx] = t;
        localStorage.setItem('tasks:list', JSON.stringify(clone));
      }
    } catch {}
    setAddAllocOpen(false);
    setAllocForm({ type: "Equipment", name: "", quantity: 1, start: "", end: "" });
    // Best-effort API
    try {
      await addAllocation({ taskId: task.id, ...newAlloc });
      await refreshAllocations();
    } catch {
      // keep local optimistic state if API fails
    }
  };

  const handleRemoveAllocation = async (allocationId, index) => {
    // Optimistic local removal if no id
    if (!allocationId && typeof index === 'number') {
      setAllocations((prev) => prev.filter((_, i) => i !== index));
      try {
        const raw = localStorage.getItem('tasks:list');
        const list = raw ? JSON.parse(raw) : [];
        const idx = list.findIndex((t) => t.id === task.id);
        if (idx >= 0) {
          const clone = [...list];
          const t = { ...clone[idx] };
          t.allocations = (t.allocations || []).filter((_, i) => i !== index);
          clone[idx] = t;
          localStorage.setItem('tasks:list', JSON.stringify(clone));
        }
      } catch {}
      return;
    }
    setSaving(true);
    try {
      try { if (allocationId) await deleteAllocation(allocationId); } catch {}
      await refreshAllocations();
    } finally {
      setSaving(false);
    }
  };

  const handleExtendAllocationSave = () => {
    if (extendAllocIdx < 0) return;
    const updated = [...allocations];
    updated[extendAllocIdx] = {
      ...updated[extendAllocIdx],
      end: extendAllocEnd ? dayjs(extendAllocEnd).toISOString() : null
    };
    (async () => {
      try {
        const idToUpdate = updated[extendAllocIdx]?.id;
        if (idToUpdate) {
          try { await updateAllocation(idToUpdate, { end: updated[extendAllocIdx].end }); } catch {}
        }
        setAllocations(updated);
      } finally {
        setExtendAllocOpen(false);
        setExtendAllocIdx(-1);
        setExtendAllocEnd("");
      }
    })();
  };

  const openExtendAllocation = (idx) => {
    setExtendAllocIdx(idx);
    const al = allocations[idx];
    setExtendAllocEnd(al?.end ? dayjs(al.end).format('YYYY-MM-DDTHH:mm') : "");
    setAddAllocOpen(false);
    setExtendAllocOpen(true);
  };

  if (loading) {
    return (
      <Box sx={{ p: 2 }}>
        <Skeleton variant="rectangular" height={40} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" height={120} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" height={200} />
      </Box>
    );
  }

  if (!task) {
    return (
      <Box sx={{ p: 2 }}>
        <Button startIcon={<ArrowBack />} onClick={() => history.goBack()} sx={{ mb: 2 }}>Back</Button>
        <Typography variant="h6">Task not found</Typography>
      </Box>
    );
  }

  return (
    <Fade in timeout={300}>
    <Box sx={{ p: 2 }}>
      <Button startIcon={<ArrowBack />} onClick={() => history.goBack()} sx={{ mb: 2 }}>Back</Button>

      {/* Header (no charts) */}
      <Card variant="outlined" sx={{ mb: 2, borderRadius: 3, boxShadow: isDarkTheme ? '0 8px 24px rgba(0,0,0,0.5)' : '0 8px 24px rgba(0,0,0,0.06)', bgcolor: isDarkTheme ? '#151a1f' : '#fff', borderColor: isDarkTheme ? '#2a2f35' : '#e5e7eb' }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', color: isDarkTheme ? '#e5e7eb' : 'inherit' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              {nameEditing ? (
                <>
                  <TextField size="small" value={nameEdit} onChange={(e)=>setNameEdit(e.target.value)} />
                  <Button startIcon={<Save />} size="small" variant="contained" disabled={saving} onClick={handleSaveName}>Save</Button>
                </>
              ) : (
                <>
                  <Typography variant="h4" sx={{ fontWeight: 800 }}>{task.name || 'Untitled Task'}</Typography>
                  <IconButton size="small" onClick={()=>setNameEditing(true)}><Edit /></IconButton>
                </>
              )}
            </Box>
            <Chip size="small" label={status} color="warning" sx={{ bgcolor: '#FFF3CD', color: '#775A00', fontWeight: 600 }} />
          </Box>
          <Typography variant="caption" color={isDarkTheme ? 'rgba(229,231,235,0.6)' : 'text.secondary'} sx={{ display: 'block', mt: 0.5 }}>Task ID: {task.id}</Typography>
        </CardContent>
      </Card>

      {/* Basic Information */}
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Card variant="outlined" sx={{ borderRadius: 3, boxShadow: isDarkTheme ? '0 8px 24px rgba(0,0,0,0.5)' : '0 8px 24px rgba(0,0,0,0.06)', bgcolor: isDarkTheme ? '#171c22' : '#fff', borderColor: isDarkTheme ? '#2a2f35' : '#e5e7eb' }}>
            <CardHeader titleTypographyProps={{ fontWeight: 800 }} title="BASIC INFORMATION" action={<Chip size="small" label={status} color="warning" sx={{ bgcolor: '#FFF3CD', color: '#775A00', fontWeight: 600 }} />} />
            <CardContent>
              {task.description && (
                <>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>Task Description</Typography>
                  <Typography variant="body2" sx={{ mb: 2, color: isDarkTheme ? 'rgba(229,231,235,0.75)' : 'text.secondary' }}>{task.description}</Typography>
                </>
              )}
              <Divider sx={{ my: 1, borderColor: isDarkTheme ? 'rgba(229,231,235,0.1)' : 'divider' }} />
              <Typography variant="subtitle2" sx={{ mb: 1 }}>Site Details</Typography>
              <Typography variant="body2" sx={{ color: isDarkTheme ? '#e5e7eb' : 'inherit' }}>Site: {siteName || task.siteId}</Typography>
              {(task.startAt || task.endAt) && (
                <Typography variant="body2" sx={{ mt: 1, color: isDarkTheme ? 'rgba(229,231,235,0.7)' : 'text.secondary' }}>
                  Time: {task.startAt ? dayjs(task.startAt).format('YYYY-MM-DD HH:mm') : ''}{task.startAt && task.endAt ? ' — ' : ''}{task.endAt ? dayjs(task.endAt).format('YYYY-MM-DD HH:mm') : ''}
                </Typography>
              )}
              {task.createdAt && (
                <Typography variant="body2" sx={{ mt: 0.5, color: isDarkTheme ? 'rgba(229,231,235,0.7)' : 'text.secondary' }}>
                  Created At: {dayjs(task.createdAt).format('YYYY-MM-DD HH:mm')}
                </Typography>
              )}
              {task.updatedAt && (
                <Typography variant="body2" sx={{ mt: 0.5, color: isDarkTheme ? 'rgba(229,231,235,0.7)' : 'text.secondary' }}>
                  Updated At: {dayjs(task.updatedAt).format('YYYY-MM-DD HH:mm')}
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Timeline (text only, no charts) */}
        <Grid item xs={12}>
          <Card variant="outlined" sx={{ borderRadius: 3, boxShadow: isDarkTheme ? '0 8px 24px rgba(0,0,0,0.5)' : '0 8px 24px rgba(0,0,0,0.06)', bgcolor: isDarkTheme ? '#171c22' : '#fff', borderColor: isDarkTheme ? '#2a2f35' : '#e5e7eb' }}>
            <CardHeader
              titleTypographyProps={{ fontWeight: 800 }}
              title="TIMELINE"
              action={<Button size="small" variant="contained" onClick={()=>setAddAllocOpen(true)}>Add Resource</Button>}
            />
            <CardContent>
              <Typography variant="body2" sx={{ color: isDarkTheme ? '#e5e7eb' : 'inherit' }}><b>Start:</b> {task.startAt ? dayjs(task.startAt).format('YYYY-MM-DD HH:mm') : '-'}</Typography>
              <Typography variant="body2" sx={{ mt: 0.5, color: isDarkTheme ? '#e5e7eb' : 'inherit' }}><b>End:</b> {task.endAt ? dayjs(task.endAt).format('YYYY-MM-DD HH:mm') : '-'}</Typography>
              <Typography variant="body2" sx={{ mt: 0.5, color: isDarkTheme ? '#e5e7eb' : 'inherit' }}><b>Duration:</b> {(() => {
                const s = task.startAt ? dayjs(task.startAt) : null;
                const e = task.endAt ? dayjs(task.endAt) : null;
                if (!(s && e)) return '-';
                const days = Math.max(0, e.diff(s, 'day'));
                return `${days} day${days===1?'':'s'}`;
              })()}</Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Resource Allocation */}
        <Grid item xs={12}>
          <Card variant="outlined" sx={{ borderRadius: 3, boxShadow: isDarkTheme ? '0 8px 24px rgba(0,0,0,0.5)' : '0 8px 24px rgba(0,0,0,0.06)', bgcolor: isDarkTheme ? '#171c22' : '#fff', borderColor: isDarkTheme ? '#2a2f35' : '#e5e7eb' }}>
            <CardHeader titleTypographyProps={{ fontWeight: 800 }} title="RESOURCE ALLOCATION" />
            <CardContent>
              {allocLoading ? (
                <Typography variant="body2" sx={{ color: isDarkTheme ? 'rgba(229,231,235,0.7)' : 'text.secondary' }}>Loading...</Typography>
              ) : (allocations.length === 0 ? (
                <Typography variant="body2" sx={{ color: isDarkTheme ? 'rgba(229,231,235,0.7)' : 'text.secondary' }}>No resources assigned</Typography>
              ) : (
                <Table size="small" sx={{
                  '& thead th': { color: isDarkTheme ? 'rgba(229,231,235,0.8)' : 'inherit', borderColor: isDarkTheme ? '#2a2f35' : 'divider' },
                  '& tbody td': { color: isDarkTheme ? '#e5e7eb' : 'inherit', borderColor: isDarkTheme ? '#2a2f35' : 'divider' }
                }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Resource Name</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Allocation Period</TableCell>
                      <TableCell align="right">Quantity</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {allocations.map((a, idx) => (
                      <TableRow key={a.id || `${a.name}-${a.start}` }>
                        <TableCell>{a.name || a.resource_name || a.resourceId || '-'}</TableCell>
                        <TableCell>{a.type || a.resource_type || 'Resource'}</TableCell>
                        <TableCell>
                          {(a.start || a.allocation_start) ? dayjs(a.start || a.allocation_start).format('YYYY-MM-DD HH:mm') : '-'}
                          {" "}–{" "}
                          {(a.end || a.allocation_end) ? dayjs(a.end || a.allocation_end).format('YYYY-MM-DD HH:mm') : '-'}
                        </TableCell>
                        <TableCell align="right">{a.quantity ?? a.qty ?? '-'}</TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                            <Button size="small" variant="outlined" onClick={()=>openExtendAllocation(idx)}>Extend Time</Button>
                            <Button size="small" variant="outlined" color="warning" onClick={()=>handleRemoveAllocation(a.id || null, idx)}>Free Resource</Button>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Extend Time Modal */}
      <Dialog open={extendOpen} onClose={()=>setExtendOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Extend Task Time</DialogTitle>
        <DialogContent>
          <TextField
            type="datetime-local"
            label="New End Date/Time"
            value={newEnd}
            onChange={(e)=>setNewEnd(e.target.value)}
            fullWidth
            InputLabelProps={{ shrink: true }}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setExtendOpen(false)}>Cancel</Button>
          <Button onClick={handleExtend} variant="contained" disabled={saving}>Save</Button>
        </DialogActions>
      </Dialog>

  {/* Extend Allocation Modal */}
  <Dialog open={extendAllocOpen} onClose={()=>setExtendAllocOpen(false)} fullWidth maxWidth="xs">
    <DialogTitle>Extend Allocation</DialogTitle>
    <DialogContent>
      <TextField
        type="datetime-local"
        label="New Allocation End"
        value={extendAllocEnd}
        onChange={(e)=>setExtendAllocEnd(e.target.value)}
        fullWidth
        InputLabelProps={{ shrink: true }}
        sx={{ mt: 1 }}
      />
    </DialogContent>
    <DialogActions>
      <Button onClick={()=>setExtendAllocOpen(false)}>Cancel</Button>
      <Button onClick={handleExtendAllocationSave} variant="contained">Save</Button>
    </DialogActions>
  </Dialog>

      {/* Add Resource Allocation Modal */}
      <Dialog open={addAllocOpen} onClose={()=>setAddAllocOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add Resource</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0 }}>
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
          <Button onClick={handleAddAllocationSave} variant="contained" disabled={saving}>Add</Button>
        </DialogActions>
      </Dialog>
    </Box>
    </Fade>
  );
}