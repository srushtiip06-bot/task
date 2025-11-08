import React, { useMemo, useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Grid,
  IconButton,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Divider,
  Paper,
  Tooltip,
  ListSubheader
} from "@mui/material";
import { Add, Delete } from "@mui/icons-material";
import dayjs from "dayjs";
import { useSnackbar } from "notistack";
import { getAllSites } from "../service/sites";
import { useAuth } from "../contexts/AuthContext";
import { getManagerSites } from "../service/managers";
import { useLocation } from "react-router-dom/cjs/react-router-dom";
import { fetchEquipmentDetails, fetchAggregates, fetchSiteInventory, fetchUserSites as fetchUserSitesApi, fetchSiteInventoryApi, fetchInventoryAllSites as fetchInventoryAllSitesApi } from "../service/api";

// Sites are loaded dynamically from Firebase via getAllSites

const DUMMY_RESOURCES = {
  Equipment: [
    { id: "eq-1", name: "Excavator" },
    { id: "eq-2", name: "Crane" },
    { id: "eq-3", name: "Bulldozer" },
  ],
  Material: [
    { id: "mt-1", name: "Cement" },
    { id: "mt-2", name: "Steel" },
    { id: "mt-3", name: "Sand" },
  ],
};

const loadTasks = () => {
  try {
    const raw = localStorage.getItem("tasks:list");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveTasks = (tasks) => {
  localStorage.setItem("tasks:list", JSON.stringify(tasks));
};

// Check overlap between [aStart, aEnd] and [bStart, bEnd]
const isOverlapping = (aStart, aEnd, bStart, bEnd) => {
  return dayjs(aStart).isBefore(bEnd) && dayjs(bStart).isBefore(aEnd);
};

export default function Tasks() {
  const { enqueueSnackbar } = useSnackbar();
  const { currentUser } = useAuth();
  const location = useLocation();
  const history = useHistory();
  const [tasks, setTasks] = useState(() => loadTasks());
  const [open, setOpen] = useState(false);

  // Theme consistency with Add Inventory form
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

  // Form state
  const [taskName, setTaskName] = useState("");
  const [description, setDescription] = useState("");
  const [siteId, setSiteId] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [allocations, setAllocations] = useState([
    {
      type: "Equipment",
      resourceId: "",
      quantity: 1,
      start: "",
      end: "",
    },
  ]);
  const [errors, setErrors] = useState({});
  // Per-row resource name options/loading/error
  const [allocOptions, setAllocOptions] = useState([[]]);
  const [allocLoading, setAllocLoading] = useState([false]);
  const [allocErr, setAllocErr] = useState([""]);
  // Per-row equipment type options/loading/error (for Equipment only)
  const [equipTypeOptions, setEquipTypeOptions] = useState([[]]);
  const [equipTypeLoading, setEquipTypeLoading] = useState([false]);
  const [equipTypeErr, setEquipTypeErr] = useState([""]);
  // Grouped equipment options per row: [ [ { group: 'Machine', items: ['Drill', ...] }, ... ] ]
  const [equipGroupedOptions, setEquipGroupedOptions] = useState([[]]);
  const [firebaseSites, setFirebaseSites] = useState({});
  const [backendSites, setBackendSites] = useState([]);
  const [assignedSiteIds, setAssignedSiteIds] = useState([]);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const resetForm = () => {
    setTaskName("");
    setDescription("");
    setSiteId("");
    setStartAt("");
    setEndAt("");
    setAllocations([
      { type: "Equipment", resourceId: "", quantity: 1, start: "", end: "" },
    ]);
    setAllocOptions([[]]);
    setAllocLoading([false]);
    setAllocErr([""]);
    setEquipTypeOptions([[]]);
    setEquipTypeLoading([false]);
    setEquipTypeErr([""]);
    setEquipGroupedOptions([[]]);
    setErrors({});
  };

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  const resourcesForType = (type) => DUMMY_RESOURCES[type] || [];

  const validate = () => {
    const e = {};
    if (!taskName.trim()) e.taskName = "Task Name is required";
    if (!siteId) e.siteId = "Site is required";

    if (startAt && endAt && !dayjs(startAt).isBefore(dayjs(endAt))) {
      e.timeRange = "Start must be before End";
    }

    allocations.forEach((al, idx) => {
      // Common visible fields
      if (!al.quantity || Number(al.quantity) <= 0) e[`alloc_${idx}_quantity`] = "Must be positive";
      if (al.start && al.end && !dayjs(al.start).isBefore(dayjs(al.end))) {
        e[`alloc_${idx}_time`] = "Allocation start must be before end";
      }

      // Type-specific required fields
      if (al.type === 'Equipment') {
        if (!al.name?.trim()) e[`alloc_${idx}_name`] = 'Name is required';
        if (!al.status?.trim()) e[`alloc_${idx}_status`] = 'Status is required';
      }
      if (al.type === 'Material') {
        if (!al.name?.trim()) e[`alloc_${idx}_name`] = 'Name is required';
        if (!al.unit?.trim()) e[`alloc_${idx}_unit`] = 'Unit is required';
      }
      if (al.type === 'Tool') {
        if (!al.name?.trim()) e[`alloc_${idx}_name`] = 'Name is required';
      }
      if (al.type === 'Vehicle') {
        if (!al.name?.trim()) e[`alloc_${idx}_name`] = 'Name is required';
        if (!al.plateNumber?.trim()) e[`alloc_${idx}_plate`] = 'Plate Number is required';
      }
    });

    // Overlap check against existing tasks for same resource
    allocations.forEach((al, idx) => {
      if (!al.resourceId || !al.start || !al.end) return;
      tasks.forEach((t) => {
        (t.allocations || []).forEach((ta) => {
          if (ta.resourceId === al.resourceId) {
            if (isOverlapping(al.start, al.end, ta.start, ta.end)) {
              e[`alloc_${idx}_overlap`]= "Overlaps an existing allocation for this resource";
            }
          }
        });
      });
    });

    // Intra-form overlap check for same resource among allocations in this form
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

  const handleAddAllocation = () => {
    setAllocations((arr) => ([...arr, { type: "Equipment", resourceId: "", quantity: 1, start: null, end: null, name: "", model: "", status: "", unit: "", supplier: "", plateNumber: "", driver: "" }]));
    setAllocOptions((o) => ([...o, []]));
    setAllocLoading((l) => ([...l, false]));
    setAllocErr((e) => ([...e, ""]));
    setEquipTypeOptions((o) => ([...o, []]));
    setEquipTypeLoading((l) => ([...l, false]));
    setEquipTypeErr((e) => ([...e, ""]));
    setEquipGroupedOptions((o) => ([...o, []]));
  };

  const handleRemoveAllocation = (index) => {
    setAllocations((arr) => arr.filter((_, i) => i !== index));
    setAllocOptions((o) => o.filter((_, i) => i !== index));
    setAllocLoading((l) => l.filter((_, i) => i !== index));
    setAllocErr((e) => e.filter((_, i) => i !== index));
    setEquipTypeOptions((o) => o.filter((_, i) => i !== index));
    setEquipTypeLoading((l) => l.filter((_, i) => i !== index));
    setEquipTypeErr((e) => e.filter((_, i) => i !== index));
    setEquipGroupedOptions((o) => o.filter((_, i) => i !== index));
  };

  const handleAllocationChange = (index, field, value) => {
    setAllocations((arr) => arr.map((item, i) => i === index ? { ...item, [field]: value } : item));
    try {
      if (field === 'name') {
        const current = allocations[index];
        const isEquip = (current?.type || '') === 'Equipment';
        const nameVal = value;
        if (isEquip && nameVal && siteId) {
          fetchEquipmentDetails({ siteId, name: nameVal, type: 'Equipment' })
            .then((details) => {
              setAllocations((arr2) => arr2.map((it, i) => {
                if (i !== index) return it;
                if ((it.name || '') !== nameVal) return it;
                const upd = { ...it };
                if (details?.model) upd.model = details.model;
                if (details?.status) upd.status = details.status;
                if (details?.unit && it.type === 'Material') upd.unit = details.unit;
                if (details?.supplier) upd.supplier = details.supplier;
                return upd;
              }));
            })
            .catch(() => {});
        }
      }
    } catch {}
  };

  // Load Resource Name options for a given row based on type and site
  const loadRowOptions = async (rowIdx, typeVal, selectedEquipType = "") => {
    // Guard setup of arrays
    setAllocLoading((l) => l.map((v,i)=> i===rowIdx ? true : v));
    setAllocErr((e)=> e.map((v,i)=> i===rowIdx ? "" : v));
    try {
      let options = [];
      if (typeVal === 'Equipment') {
        if (!siteId) throw new Error('Select a site first');
        let inv = [];
        try {
          inv = await fetchSiteInventoryApi(siteId);
        } catch {}
        if (!inv || inv.length === 0) {
          inv = await fetchSiteInventory(siteId);
        }
        // Build grouped structure by machine type
        const byType = (inv || []).reduce((acc, it) => {
          const t = (it.type || '').toString();
          if (!t) return acc;
          acc[t] = acc[t] || [];
          acc[t].push(it.name);
          return acc;
        }, {});
        const orderPref = ['Machine', 'Machine 1', 'Machine1'];
        const typesOrdered = [
          ...orderPref.filter((t) => byType[t] && byType[t].length),
          ...Object.keys(byType).filter((t) => !orderPref.includes(t))
        ];
        const grouped = typesOrdered.map((t) => ({ group: (t === 'Machine1' ? 'Machine 1' : t), items: byType[t] }));
        setEquipGroupedOptions((o) => o.map((arr, i) => i === rowIdx ? grouped : arr));
        // If a specific equipment type (category) is chosen, only show that group's items
        if (selectedEquipType) {
          const normSel = (selectedEquipType || '').replace(/\s+/g, '').toLowerCase();
          const matchedKey = Object.keys(byType).find(k => k.replace(/\s+/g, '').toLowerCase() === normSel);
          if (matchedKey && byType[matchedKey]) {
            options = (byType[matchedKey] || []).map((n) => ({ label: n, value: n }));
          } else if (byType[selectedEquipType]) {
            options = (byType[selectedEquipType] || []).map((n) => ({ label: n, value: n }));
          }
        } else {
          // Otherwise flatten all for general selection
          options = typesOrdered.flatMap((t) => (byType[t] || []).map((n) => ({ label: n, value: n })));
        }
      } else if (typeVal === 'Material') {
        if (!siteId) throw new Error('Select a site first');
        // Prefer backend materials API if available
        let mats = [];
        try {
          const inv = await fetchSiteInventoryApi(siteId);
          mats = (inv || []).filter(it => (it.resource_type || it.category || it.group || it.type) === 'Material')
            .map(it => it.name || it.item_name)
            .filter(Boolean);
        } catch {}
        if (!mats || mats.length === 0) {
          try {
            const aggs = await fetchAggregates(siteId);
            mats = (aggs || []).map(a => a.name).filter(Boolean);
          } catch {}
        }
        options = Array.from(new Set(mats)).map(n => ({ label: n, value: n }));
      }
      setAllocOptions((o) => o.map((arr,i)=> i===rowIdx ? options : arr));
    } catch (err) {
      setAllocErr((e)=> e.map((v,i)=> i===rowIdx ? (err?.message || 'Failed to load options') : v));
      setAllocOptions((o)=> o.map((arr,i)=> i===rowIdx ? [] : arr));
    } finally {
      setAllocLoading((l) => l.map((v,i)=> i===rowIdx ? false : v));
    }
  };

  // Load Equipment Type categories: CIVILSTAFF, Aggregates, Machine, Machine1, etc.
  const loadEquipmentTypes = async (rowIdx) => {
    setEquipTypeLoading((l) => l.map((v,i)=> i===rowIdx ? true : v));
    setEquipTypeErr((e)=> e.map((v,i)=> i===rowIdx ? "" : v));
    try {
      if (!siteId) throw new Error('Select a site first');
      let inv = [];
      try { inv = await fetchSiteInventoryApi(siteId); } catch {}
      if (!inv || inv.length === 0) {
        inv = await fetchSiteInventory(siteId);
      }
      // start with machine categories from inventory
      let types = Array.from(new Set((inv || []).map(it => (it.type || '').toString()))).filter(Boolean);
      // Normalize known aliases for display (e.g., Machine1 -> Machine 1)
      types = Array.from(new Set(types.map(t => (t === 'Machine1' ? 'Machine 1' : t))));
      // Only expose machines for cascading when Equipment is selected
      types = types.filter(t => ['Machine','Machine 1'].includes(t));
      const pref = ['Machine','Machine 1'];
      types = [...pref.filter(p => types.includes(p)), ...types.filter(t => !pref.includes(t))];
      setEquipTypeOptions((o)=> o.map((arr,i)=> i===rowIdx ? types : arr));
    } catch (err) {
      setEquipTypeErr((e)=> e.map((v,i)=> i===rowIdx ? (err?.message || 'Failed to load equipment types') : v));
      setEquipTypeOptions((o)=> o.map((arr,i)=> i===rowIdx ? [] : arr));
    } finally {
      setEquipTypeLoading((l)=> l.map((v,i)=> i===rowIdx ? false : v));
    }
  };

  // Change resource type and prefill visible fields with sensible defaults
  const handleAllocationTypeChange = (index, newType) => {
    setAllocations((arr) => arr.map((item, i) => {
      if (i !== index) return item;
      const base = { ...item, type: newType };
      // Reset all type-specific fields first
      base.name = ""; base.model = ""; base.status = ""; base.unit = ""; base.supplier = ""; base.plateNumber = ""; base.driver = ""; base.equipmentType = "";
      // Provide defaults by type so details are immediately visible
      if (newType === 'Equipment') {
        base.status = 'Available';
      } else if (newType === 'Material') {
        base.unit = base.unit || 'bag';
      }
      return base;
    }));
    // Load dropdown options for the row
    try {
      if (newType === 'Equipment') {
        loadEquipmentTypes(index);
        loadRowOptions(index, newType, allocations[index]?.equipmentType || "");
      } else if (newType === 'Material') {
        loadRowOptions(index, newType);
      } else {
        // Staff or other types can be handled later
        setAllocOptions((o)=> o.map((arr,i)=> i===index ? [] : arr));
      }
    } catch {}
    // Clear any previous validation errors for the row
    setErrors((e) => {
      const cp = { ...e };
      delete cp[`alloc_${index}_name`];
      delete cp[`alloc_${index}_status`];
      delete cp[`alloc_${index}_unit`];
      delete cp[`alloc_${index}_plate`];
      return cp;
    });
  };

  // Reload options when site or allocations change
  useEffect(() => {
    allocations.forEach((al, idx) => {
      if (al?.type) {
        try { loadRowOptions(idx, al.type); } catch {}
      }
    });
  }, [siteId, allocations]);

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const newTask = {
      id: `task-${Date.now()}`,
      name: taskName.trim(),
      description: description.trim(),
      siteId: siteId || null,
      startAt: startAt ? dayjs(startAt).toISOString() : null,
      endAt: endAt ? dayjs(endAt).toISOString() : null,
      allocations: allocations.map((a) => ({
        ...a,
        start: a.start ? dayjs(a.start).toISOString() : null,
        end: a.end ? dayjs(a.end).toISOString() : null,
        quantity: Number(a.quantity)
      }))
    };

    setTasks((prev) => [newTask, ...prev]);
    enqueueSnackbar("Task created successfully", { variant: "success" });

    // No API call (local-only mode)
    // Keep dialog open and reset the form so user sees live list update
    resetForm();
  };

  useEffect(() => {
    let unsub = null;
    try {
      unsub = getAllSites((snapshot) => {
        const data = snapshot.val() || {};
        const mapped = Object.entries(data).reduce((acc, [id, val]) => {
          acc[id] = { id, ...val };
          return acc;
        }, {});
        setFirebaseSites(mapped);
      });
    } catch {}
    return () => { try { if (typeof unsub === 'function') unsub(); } catch {} };
  }, []);

  // Load sites from backend API as well
  useEffect(() => {
    if (!currentUser?.uid) return;
    fetchUserSitesApi(currentUser.uid)
      .then((list) => {
        const normalized = (Array.isArray(list) ? list : []).map((s) => ({ id: s.siteId || s.id, ...s }));
        setBackendSites(normalized);
      })
      .catch(() => setBackendSites([]));
  }, [currentUser?.uid]);

  // Optionally fetch all-site inventory via GET for diagnostics/availability
  useEffect(() => {
    fetchInventoryAllSitesApi().catch(() => {});
  }, []);

  // Preselect site from query string if provided
  useEffect(() => {
    try {
      const params = new URLSearchParams(location.search || "");
      const sid = params.get("siteId");
      if (sid) setSiteId(sid);
      const oc = params.get("openCreate");
      if (oc === 'true') setOpen(true);
    } catch {}
  }, [location.search]);

  // Subscribe to user's assigned sites in real-time
  useEffect(() => {
    if (!currentUser?.uid) return;
    try {
      getManagerSites(currentUser.uid, (snapshot) => {
        const data = snapshot.val() || {};
        const sitesObj = data.Sites || data.sites || {};
        const ids = Object.keys(sitesObj).filter((k) => !!sitesObj[k]);
        setAssignedSiteIds(ids);
      });
    } catch {}
  }, [currentUser?.uid]);

  const sitesArray = useMemo(() => {
    const map = new Map();
    (Object.values(firebaseSites || {})).forEach((s) => { if (s?.id) map.set(s.id, s); });
    (backendSites || []).forEach((s) => { if (s?.id) map.set(s.id, { ...(map.get(s.id) || {}), ...s }); });
    const arr = Array.from(map.values());
    return arr.filter(s => {
      const st = (s.status || s.Status || s.siteStatus || '').toString().toLowerCase();
      return !st || st === 'active' || st === 'available';
    });
  }, [firebaseSites, backendSites]);

  const userSites = useMemo(() => {
    if (assignedSiteIds && assignedSiteIds.length > 0) {
      const setIds = new Set(assignedSiteIds);
      return sitesArray.filter((s) => setIds.has(s.id));
    }
    return sitesArray;
  }, [sitesArray, assignedSiteIds]);

  return (
      <Box sx={{ p: 2 }}>
        {/* Inline Create Task form */}
        <Paper sx={{
          borderRadius: 3,
          backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
          color: isDarkTheme ? "#ffffff" : "#333",
          boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
          border: isDarkTheme ? '1px solid #555' : '1px solid #e0e0e0',
          overflow: 'hidden',
          mb: 3
        }}>
          <Box sx={{
            bgcolor: '#1976D2',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            py: 2,
            px: 3,
            fontWeight: 600,
            fontSize: '1.1rem'
          }}>
            Create Task
          </Box>
          <Box component="form" onSubmit={onSubmit} sx={{ p: 3 }}>
            <Grid container spacing={2}>
              {/* Task Name */}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Task Name"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  error={Boolean(errors.taskName)}
                  helperText={errors.taskName}
                />
              </Grid>
              {/* Site Selection */}
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel id="site-select-label" sx={{
                    fontSize: '0.9rem',
                    color: isDarkTheme ? '#ffffff' : '#333',
                    '&.Mui-focused': { color: isDarkTheme ? '#4FC3F7' : '#1976D2' }
                  }}>Site</InputLabel>
                  <Select
                    labelId="site-select-label"
                    label="Site"
                    value={siteId}
                    onChange={(e) => setSiteId(e.target.value)}
                    sx={{
                      backgroundColor: isDarkTheme ? '#555' : '#ffffff',
                      color: isDarkTheme ? '#ffffff' : '#333',
                      '& .MuiOutlinedInput-notchedOutline': { borderColor: isDarkTheme ? '#666' : '#ccc' },
                      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: isDarkTheme ? '#4FC3F7' : '#1976D2' },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: isDarkTheme ? '#4FC3F7' : '#1976D2', borderWidth: 2 },
                      '& .MuiSelect-icon': { color: isDarkTheme ? '#ffffff' : '#333' }
                    }}
                  >
                    {sitesArray.length === 0 && (
                      <MenuItem value="" disabled>No sites available</MenuItem>
                    )}
                    {sitesArray.map((s) => (
                      <MenuItem key={s.id} value={s.id}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.2 }}>
                            {s.SiteName || s.name || s.id}
                          </Typography>
                          {(s.Address || s.SiteAddress || s.details || s.status || s.Status) && (
                            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.1 }}>
                              {(s.Address || s.SiteAddress || s.details) || ''}
                              {s.status || s.Status ? ` • ${(s.status || s.Status)}` : ''}
                            </Typography>
                          )}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Description */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  multiline
                  minRows={3}
                />
              </Grid>

              {/* Start/End */}
              <Grid item xs={12} md={6}>
                <TextField
                  type="datetime-local"
                  fullWidth
                  label="Start Date/Time"
                  value={startAt}
                  onChange={(e) => setStartAt(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  type="datetime-local"
                  fullWidth
                  label="End Date/Time"
                  value={endAt}
                  onChange={(e) => setEndAt(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              {errors.timeRange && (
                <Grid item xs={12}>
                  <Typography color="error" variant="body2">{errors.timeRange}</Typography>
                </Grid>
              )}

              {/* Resource Allocation Section */}
              <Grid item xs={12}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                  <Typography variant="subtitle1" fontWeight={600}>RESOURCES</Typography>
                  <Button size="small" startIcon={<Add />} onClick={handleAddAllocation}>+ ADD EQUIPMENT</Button>
                </Box>
                <Divider sx={{ mb: 2 }} />

                {allocations.map((al, idx) => (
                  <Paper key={idx} variant="outlined" sx={{ p: 2, mb: 2 }}>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControl fullWidth>
                          <InputLabel id={`type-${idx}`}>Equipment</InputLabel>
                          <Select
                            labelId={`type-${idx}`}
                            label="Equipment"
                            value={al.type}
                            onChange={(e) => handleAllocationTypeChange(idx, e.target.value)}
                          >
                            <MenuItem value="Equipment">Equipment</MenuItem>
                            <MenuItem value="Material">Material</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>

                      {al.type === 'Equipment' && (
                        <Grid item xs={12} sm={6} md={3}>
                          <FormControl fullWidth>
                            <InputLabel id={`eqtype-${idx}`}>Machine</InputLabel>
                            <Select
                              labelId={`eqtype-${idx}`}
                              label="Machine"
                              value={al.equipmentType || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                handleAllocationChange(idx, 'equipmentType', val);
                                try { loadRowOptions(idx, 'Equipment', val); } catch {}
                              }}
                              onOpen={() => { if (!equipTypeOptions[idx] || equipTypeOptions[idx].length === 0) try { loadEquipmentTypes(idx); } catch {} }}
                              disabled={!siteId || equipTypeLoading[idx]}
                            >
                              {equipTypeLoading[idx] && (<MenuItem value="" disabled>Loading...</MenuItem>)}
                              {!equipTypeLoading[idx] && !siteId && (<MenuItem value="" disabled>Select a site first</MenuItem>)}
                              {(equipTypeOptions[idx] || []).map(t => (
                                <MenuItem key={t} value={t}>{t}</MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                          {equipTypeErr[idx] && (<Typography color="error" variant="caption">{equipTypeErr[idx]}</Typography>)}
                        </Grid>
                      )}

                      {/* Resource Name dropdown */}
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControl fullWidth>
                          <InputLabel id={`resname-${idx}`}>Resource Name</InputLabel>
                          <Select
                            labelId={`resname-${idx}`}
                            label="Resource Name"
                            value={al.name || ''}
                            onChange={(e) => handleAllocationChange(idx, 'name', e.target.value)}
                            disabled={allocLoading[idx] || !siteId}
                          >
                            {allocLoading[idx] && (
                              <MenuItem value="" disabled>Loading...</MenuItem>
                            )}
                            {!allocLoading[idx] && !siteId && (
                              <MenuItem value="" disabled>Select a site first</MenuItem>
                            )}
                            {!allocLoading[idx] && allocOptions[idx] && allocOptions[idx].length === 0 && (
                              <MenuItem value="" disabled>No options</MenuItem>
                            )}
                            {(allocOptions[idx] || []).map(opt => (
                              <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                        {allocErr[idx] && (
                          <Typography color="error" variant="caption">{allocErr[idx]}</Typography>
                        )}
                      </Grid>

                      {/* Quantity */}
                      <Grid item xs={12} sm={6} md={2}>
                        <TextField
                          type="number"
                          fullWidth
                          label="Quantity"
                          value={al.quantity}
                          onChange={(e) => handleAllocationChange(idx, "quantity", e.target.value)}
                          error={Boolean(errors[`alloc_${idx}_quantity`] )}
                          helperText={errors[`alloc_${idx}_quantity`]}
                          inputProps={{ min: 1 }}
                        />
                      </Grid>

                      {/* Allocation Start/End */}
                      <Grid item xs={12} sm={6} md={2}>
                        <TextField
                          type="datetime-local"
                          fullWidth
                          label="Start"
                          value={al.start || ""}
                          onChange={(e) => handleAllocationChange(idx, "start", e.target.value)}
                          InputLabelProps={{ shrink: true }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={2}>
                        <TextField
                          type="datetime-local"
                          fullWidth
                          label="End"
                          value={al.end || ""}
                          onChange={(e) => handleAllocationChange(idx, "end", e.target.value)}
                          InputLabelProps={{ shrink: true }}
                        />
                      </Grid>

                      {/* Details visible fields by type */}
                      {al.type === 'Equipment' && (
                        <>
                          <Grid item xs={12} sm={6} md={3}>
                            <TextField fullWidth label="Model" value={al.model || ''} onChange={(e)=>handleAllocationChange(idx,'model',e.target.value)} />
                          </Grid>
                          <Grid item xs={12} sm={6} md={3}>
                            <FormControl fullWidth error={Boolean(errors[`alloc_${idx}_status`])}>
                              <InputLabel id={`status-${idx}`}>Status</InputLabel>
                              <Select labelId={`status-${idx}`} label="Status" value={al.status || ''} onChange={(e)=>handleAllocationChange(idx,'status',e.target.value)}>
                                <MenuItem value="Available">Available</MenuItem>
                                <MenuItem value="In Use">In Use</MenuItem>
                                <MenuItem value="Maintenance">Maintenance</MenuItem>
                              </Select>
                            </FormControl>
                          </Grid>
                        </>
                      )}

                      {al.type === 'Material' && (
                        <>
                          <Grid item xs={12} sm={6} md={3}>
                            <FormControl fullWidth error={Boolean(errors[`alloc_${idx}_unit`])}>
                              <InputLabel id={`unit-${idx}`}>Unit</InputLabel>
                              <Select labelId={`unit-${idx}`} label="Unit" value={al.unit || ''} onChange={(e)=>handleAllocationChange(idx,'unit',e.target.value)}>
                                <MenuItem value="kg">kg</MenuItem>
                                <MenuItem value="ton">ton</MenuItem>
                                <MenuItem value="bag">bag</MenuItem>
                                <MenuItem value="piece">piece</MenuItem>
                              </Select>
                            </FormControl>
                          </Grid>
                          <Grid item xs={12} sm={6} md={3}>
                            <TextField fullWidth label="Supplier" value={al.supplier || ''} onChange={(e)=>handleAllocationChange(idx,'supplier',e.target.value)} />
                          </Grid>
                        </>
                      )}

                      {/* Remove allocation */}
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

              {/* Form Actions */}
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 1 }}>
                  <Button
                    type="button"
                    variant="outlined"
                    onClick={resetForm}
                    sx={{
                      px: 4, py: 1.2, borderRadius: 2, textTransform: 'none', fontWeight: 500,
                      borderColor: isDarkTheme ? '#ffffff' : '#757575', color: isDarkTheme ? '#ffffff' : '#757575',
                      '&:hover': { borderColor: isDarkTheme ? '#cccccc' : '#616161', bgcolor: isDarkTheme ? 'rgba(255,255,255,0.1)' : 'rgba(117,117,117,0.04)' }
                    }}
                  >
                    Reset
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    sx={{ px: 4, py: 1.2, borderRadius: 2, textTransform: 'none', fontWeight: 600, bgcolor: '#1976D2', '&:hover': { bgcolor: '#1565C0' } }}
                  >
                    Create Task
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Paper>

        {/* Sites list for current user */}
        <Box>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Your Sites</Typography>
          <Grid container spacing={2}>
            {userSites.map((s) => (
              <Grid key={s.id} item xs={12} sm={6} md={4}>
                <Paper sx={{
                  p: 2,
                  borderRadius: 2,
                  boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
                  backgroundColor: isDarkTheme ? "#3d3d3d" : "#ffffff",
                  border: isDarkTheme ? '1px solid #555' : '1px solid #e0e0e0',
                  transition: 'all 0.3s ease',
                  '&:hover': { transform: 'translateY(-2px)', boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)' }
                }}>
                  <Typography variant="subtitle2" color="text.secondary">Site</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                    {s.SiteName || s.name || s.id}
                  </Typography>
                  {(s.id || s.Address || s.SiteAddress || s.status || s.Status) && (
                    <Typography variant="body2" color="text.secondary">
                      {(s.Address || s.SiteAddress) ? (s.Address || s.SiteAddress) + ' • ' : ''}{s.status || s.Status || ''}{(s.status || s.Status) && s.id ? ' • ' : ''}{s.id}
                    </Typography>
                  )}
                </Paper>
              </Grid>
            ))}
            {userSites.length === 0 && (
              <Grid item xs={12}>
                <Paper sx={{ p: 2, borderRadius: 2, textAlign: 'center', color: 'text.secondary' }}>
                  No sites assigned.
                </Paper>
              </Grid>
            )}
          </Grid>
        </Box>
      </Box>
  );
}
