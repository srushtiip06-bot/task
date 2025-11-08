import React, { useEffect, useMemo, useState } from "react";
import { Box, Grid, Card, CardContent, Typography, Chip, Button, Stack, TextField, MenuItem } from "@mui/material";
import { useSnackbar } from "notistack";
import { useHistory } from "react-router-dom/cjs/react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { fetchUserSites, fetchSites } from "../../service/api";
import { getManagerSites } from "../../service/managers";

const statusColor = (status) => {
  const s = (status || "").toString().toLowerCase();
  if (s === "active") return "success";
  if (s === "pending") return "warning";
  if (s === "completed") return "error";
  return "default";
};

export default function SitesList() {
  const { enqueueSnackbar } = useSnackbar();
  const history = useHistory();
  const { currentUser } = useAuth();

  const [sites, setSites] = useState([]);
  const [query, setQuery] = useState("");
  // Default to ongoing/active sites
  const [statusFilter, setStatusFilter] = useState("active");
  const [assignedSiteIds, setAssignedSiteIds] = useState([]);
  const [fbSitesMap, setFbSitesMap] = useState(new Map());

  // Theme detection for subtle background tweaks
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

  // Load sites from backend API filtered by current user, with Firebase fallback
  useEffect(() => {
    const load = async () => {
      if (!currentUser?.uid) return;
      try {
        const data = await fetchUserSites(currentUser.uid);
        if (Array.isArray(data) && data.length > 0) {
          setSites(data);
          // also set assigned ids from backend result so we can filter immediately
          const ids = Array.from(new Set(data.map((s) => s.siteId || s.id).filter(Boolean)));
          if (ids.length) setAssignedSiteIds(ids);
          // continue to also load Firebase for enrichment below
        }
      } catch (e) {
        // continue to Firebase fallback
      }
      try {
        const fb = await fetchSites();
        setSites(Array.isArray(fb) ? fb : []);
      } catch (e) {
        enqueueSnackbar("Failed to load sites", { variant: "error" });
        setSites([]);
      }
    };
    load();
  }, [currentUser?.uid, enqueueSnackbar]);

  // Load Firebase sites once to enrich titles/status when backend list lacks them
  useEffect(() => {
    const loadFb = async () => {
      try {
        const fb = await fetchSites();
        const map = new Map();
        (Array.isArray(fb) ? fb : []).forEach((s) => {
          const id = s.id || s.siteId;
          if (id) map.set(id, s);
        });
        setFbSitesMap(map);
      } catch {}
    };
    loadFb();
  }, []);

  // Subscribe to assigned sites for the current manager/user (Firebase)
  useEffect(() => {
    if (!currentUser?.uid) return;
    let unsubscribe;
    try {
      unsubscribe = getManagerSites(currentUser.uid, (snapshot) => {
        const data = snapshot.val() || {};
        const sitesObj = data.Sites || data.sites || {};
        const ids = Object.keys(sitesObj).filter((k) => !!sitesObj[k]);
        setAssignedSiteIds(ids);
      });
    } catch {}
    return () => { try { if (typeof unsubscribe === 'function') unsubscribe(); } catch {} };
  }, [currentUser?.uid]);

  const goToTasks = (siteId, autoOpen=false) => {
    const extra = autoOpen ? `&openCreate=true` : "";
    history.push(`/admin/tasks?siteId=${encodeURIComponent(siteId)}${extra}`);
  };

  const goToDetails = (siteId) => {
    history.push(`/admin/sites/${encodeURIComponent(siteId)}`);
  };

  const siteTitle = (s) => s.siteName || s.SiteName || s.name || s.siteId || s.id;
  const siteAddress = (s) => s.address || s.Address || s.SiteAddress || s.location || "";
  const siteStatus = (s) => s.status || s.Status || s.siteStatus || "";
  const inventorySummary = (s) => s.inventorySummary || s.InventorySummary || null;

  // Build filtered list: only user's assigned sites when we have that info
  const visibleSites = useMemo(() => {
    const byAssignment = assignedSiteIds && assignedSiteIds.length
      ? (sites || []).filter((s) => {
          const id = s.siteId || s.id;
          return id && assignedSiteIds.includes(id);
        })
      : (sites || []);
    // Enrich from Firebase map so card titles/status show up
    return byAssignment.map((s) => {
      const id = s.siteId || s.id;
      const fb = id ? fbSitesMap.get(id) : undefined;
      return fb ? { ...fb, ...s } : s;
    });
  }, [sites, assignedSiteIds, fbSitesMap]);

  return (
    <Box sx={{ p: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }} alignItems={{ xs: 'stretch', sm: 'center' }}>
        <Typography variant="h5" sx={{ fontWeight: 600, color: isDarkTheme ? '#ffffff' : '#333', flex: 1 }}>
          Ongoing Sites
        </Typography>
        <TextField
          size="small"
          placeholder="Search sites..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <TextField
          select
          size="small"
          label="Status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="">All</MenuItem>
          <MenuItem value="active">Active</MenuItem>
          <MenuItem value="pending">Pending</MenuItem>
          <MenuItem value="completed">Completed</MenuItem>
        </TextField>
      </Stack>

      <Grid container spacing={2}>
        {visibleSites
          .filter((s) => {
            const name = (siteTitle(s) + " " + (siteAddress(s) || "") + " " + (s.siteId || "")).toLowerCase();
            const q = query.trim().toLowerCase();
            const matchesQuery = !q || name.includes(q);
            const st = (siteStatus(s) || "").toLowerCase();
            const matchesStatus = !statusFilter || st === statusFilter || (!st && statusFilter === 'active');
            return matchesQuery && matchesStatus;
          })
          .map((s) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={s.siteId || s.id}>
            <Card elevation={0} sx={{
              width: '100%',
              maxWidth: 320,
              borderRadius: 2,
              boxShadow: isDarkTheme ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)',
              backgroundColor: isDarkTheme ? '#3d3d3d' : '#ffffff',
              border: isDarkTheme ? '1px solid #555' : '1px solid #e0e0e0',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: isDarkTheme ? '0 4px 15px rgba(0,0,0,0.4)' : '0 4px 15px rgba(0,0,0,0.1)'
              },
              display: 'flex',
              flexDirection: 'column',
              height: 'auto',
              minHeight: 180
            }}>
                <CardContent sx={{ p: 2.5, flexGrow: 1, display: 'flex', flexDirection: 'column', color: isDarkTheme ? '#ffffff' : '#333' }}>
                  <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1} sx={{ mb: 1.5 }}>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem', lineHeight: 1.3, mb: 0, color: isDarkTheme ? '#ffffff' : '#333' }}>
                        {siteTitle(s)}
                      </Typography>
                    </Box>
                    {siteStatus(s) && (
                      <Box sx={{
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 3,
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        bgcolor: (() => {
                          const st = (siteStatus(s) || '').toLowerCase();
                          if (st === 'active') return isDarkTheme ? 'rgba(76, 175, 80, 0.2)' : '#E8F5E9';
                          if (st === 'pending') return isDarkTheme ? 'rgba(255, 193, 7, 0.2)' : '#FFF8E1';
                          if (st === 'completed') return isDarkTheme ? 'rgba(244, 67, 54, 0.2)' : '#FFEBEE';
                          return isDarkTheme ? 'rgba(25, 118, 210, 0.2)' : '#E3F2FD';
                        })(),
                        color: (() => {
                          const st = (siteStatus(s) || '').toLowerCase();
                          if (st === 'active') return isDarkTheme ? '#A5D6A7' : '#2E7D32';
                          if (st === 'pending') return isDarkTheme ? '#FFE082' : '#F9A825';
                          if (st === 'completed') return isDarkTheme ? '#EF9A9A' : '#C62828';
                          return isDarkTheme ? '#4FC3F7' : '#1976D2';
                        })()
                      }}>
                        {siteStatus(s)}
                      </Box>
                    )}
                  </Stack>
                  {/* Intentionally hide address/inventory lines to match simple card UI */}

                  <Box sx={{ mt: 2 }}>
                    <Button variant="contained" fullWidth onClick={() => goToDetails(s.siteId || s.id)}>
                      View Details
                    </Button>
                  </Box>
                </CardContent>
            </Card>
          </Grid>
        ))}

        {visibleSites.length === 0 && (
          <Grid item xs={12}>
            <Box sx={{ p: 3, textAlign: 'center', color: isDarkTheme ? '#aaa' : 'text.secondary' }}>
              <Typography variant="body1">No sites found.</Typography>
            </Box>
          </Grid>
        )}
      </Grid>

      {/* Details handled by dedicated page at /admin/sites/:siteId */}
    </Box>
  );
}
