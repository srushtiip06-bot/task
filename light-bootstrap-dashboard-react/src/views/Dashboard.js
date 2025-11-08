import React, { useState, useEffect, useCallback } from 'react';
import { useHistory } from 'react-router-dom';
import { Users, Package, Truck, DollarSign, MapPin, Wrench, X } from 'lucide-react';
import { AgGridReact } from 'ag-grid-react';
import { StatCard } from '../components/stat-card.jsx';
import { ModuleCard } from '../components/module-card.jsx';

const Dashboard = () => {
  const history = useHistory();
  const [currentDate, setCurrentDate] = useState('');
  const [openDialog, setOpenDialog] = useState(null);
  const [isDarkTheme, setIsDarkTheme] = useState(() => {
    return document.body.classList.contains('dark-theme');
  });
  const [laborData, setLaborData] = useState([]);
  const [inventoryData, setInventoryData] = useState([]);
  const [rentedData, setRentedData] = useState([]);
  const [stats, setStats] = useState({
    totalWorkers: 156,
    activeSites: 8,
    inventoryItems: 234,
    monthlyRevenue: '₹12.5L'
  });

  // Listen for theme changes
  useEffect(() => {
    const checkTheme = () => {
      setIsDarkTheme(document.body.classList.contains('dark-theme'));
    };

    // Check theme on mount
    checkTheme();

    // Listen for class changes (for theme toggles)
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const date = new Date().toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    setCurrentDate(date);
  }, []);

  const fetchLaborData = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8080/api/labours');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      const labors = data.map(item => ({
        id: item.id || item.ID || '',
        name: item.Name || item.name || '',
        dailyWage: item.daily_wage || item.dailyWage || 0,
        wagesDue: item.total_wages_due || item.totalWagesDue || 0,
      }));
      setLaborData(labors);
      setStats(prev => ({ ...prev, totalWorkers: data.length }));
    } catch (error) {
      console.error('Error fetching labor data:', error);
    }
  }, []);

  const fetchInventoryData = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8080/api/invent/allSiteInvent');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      const inventory = data.map(item => ({
        site: item.site || item.Site || '',
        type: item.equipmentType || item.type || '',
        name: item.equipmentName || item.name || '',
        quantity: item.qty || item.quantity || 0,
      }));
      setInventoryData(inventory);
      setStats(prev => ({ ...prev, inventoryItems: data.length }));
    } catch (error) {
      console.error('Error fetching inventory data:', error);
    }
  }, []);

  const fetchRentalsData = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8080/api/vendors/actvRentals');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      const rentals = data.map(item => ({
        enteredSite: item.enteredSite || item.siteIn || '',
        currentSite: item.currentSite || item.currentSite || '',
        dateIn: item.dateIn || item.dateIn || '',
        eqID: item.eqID || item.eqpID || '',
        eqName: item.eqName || item.eqpName || '',
        vendorID: item.vendorID || item.vendorID || '',
        ppd: item.ppd || item.ppd || 0,
        qty: item.qty || item.qty || 0,
      }));
      setRentedData(rentals);
    } catch (error) {
      console.error('Error fetching rentals data:', error);
    }
  }, []);

  useEffect(() => {
    fetchLaborData();
    fetchInventoryData();
  }, [fetchLaborData, fetchInventoryData]);

  const statCards = [
    { 
      title: 'Total Workers', 
      value: stats.totalWorkers, 
      icon: Users, 
      trend: { value: '12%', isPositive: true },
      iconBgColor: 'hsl(210, 100%, 95%)', // Light primary blue
      iconColor: 'hsl(210, 100%, 45%)' // Primary blue
    },
    { 
      title: 'Active Sites', 
      value: stats.activeSites, 
      icon: MapPin, 
      trend: { value: '2%', isPositive: true },
      iconBgColor: 'hsl(210, 100%, 95%)',
      iconColor: 'hsl(210, 100%, 45%)'
    },
    { 
      title: 'Inventory Items', 
      value: stats.inventoryItems, 
      icon: Package, 
      trend: { value: '8%', isPositive: false },
      iconBgColor: 'hsl(210, 100%, 95%)',
      iconColor: 'hsl(210, 100%, 45%)'
    },
    { 
      title: 'Monthly Revenue', 
      value: stats.monthlyRevenue, 
      icon: DollarSign, 
      trend: { value: '15%', isPositive: true },
      iconBgColor: 'hsl(210, 100%, 95%)',
      iconColor: 'hsl(210, 100%, 45%)'
    },
  ];

  const laborColumns = [
    { headerName: "ID", field: "id", filter: true, flex: 1 },
    { headerName: "Name", field: "name", filter: true, flex: 1 },
    { headerName: "Daily Wage", field: "dailyWage", filter: true, flex: 1 },
    { headerName: "Wages Due", field: "wagesDue", filter: true, flex: 1 },
  ];

  const inventoryColumns = [
    { headerName: "Site", field: "site", filter: true, flex: 1 },
    { headerName: "Equipment Type", field: "type", filter: true, flex: 1 },
    { headerName: "Equipment Name", field: "name", filter: true, flex: 1 },
    { headerName: "Quantity", field: "quantity", filter: true, flex: 1 },
  ];

  const rentalColumns = [
    { headerName: "Site In", field: "enteredSite", filter: true, flex: 1 },
    { headerName: "Current Site", field: "currentSite", filter: true, flex: 1 },
    { headerName: "Date In", field: "dateIn", filter: true, flex: 1 },
    { headerName: "Eqp ID", field: "eqID", filter: true, flex: 1 },
    { headerName: "Eqp Name", field: "eqName", filter: true, flex: 1 },
    { headerName: "Vendor ID", field: "vendorID", filter: true, flex: 1 },
    { headerName: "PPD", field: "ppd", filter: true, flex: 1 },
    { headerName: "Qty", field: "qty", filter: true, flex: 1 },
  ];

  const handleCardClick = async (cardType) => {
    switch (cardType) {
      case "labor":
        await fetchLaborData();
        setOpenDialog("labor");
        break;
      case "inventory":
        await fetchInventoryData();
        setOpenDialog("inventory");
        break;
      case "rentals":
        await fetchRentalsData();
        setOpenDialog("rentals");
        break;
      case "sites":
        history.push("/admin/management");
        break;
    }
  };

  const modules = [
    {
      title: 'Labour Management',
      description: 'Manage workers, attendance, and payroll',
      icon: Users,
      stats: [
        { label: 'Active Workers', value: stats.totalWorkers },
        { label: 'Present Today', value: 142 },
      ],
      alerts: 3,
      iconBgColor: 'hsl(210, 100%, 95%)',
      iconColor: 'hsl(210, 100%, 45%)',
      onClick: () => handleCardClick('labor'),
    },
    {
      title: 'Inventory',
      description: 'Track materials and equipment',
      icon: Package,
      stats: [
        { label: 'Total Items', value: stats.inventoryItems },
        { label: 'Low Stock', value: 12 },
      ],
      alerts: 12,
      iconBgColor: 'hsl(210, 100%, 95%)',
      iconColor: 'hsl(210, 100%, 45%)',
      onClick: () => handleCardClick('inventory'),
    },
    {
      title: 'Equipment Rentals',
      description: 'Manage equipment and rentals',
      icon: Truck,
      stats: [
        { label: 'Total Equipment', value: 45 },
        { label: 'Active Rentals', value: 18 },
      ],
      alerts: 0,
      iconBgColor: 'hsl(210, 100%, 95%)',
      iconColor: 'hsl(210, 100%, 45%)',
      onClick: () => handleCardClick('rentals'),
    },
    {
      title: 'Site Management',
      description: 'Oversee all project sites',
      icon: MapPin,
      stats: [
        { label: 'Active Sites', value: stats.activeSites },
        { label: 'Completed', value: 24 },
      ],
      alerts: 0,
      iconBgColor: 'hsl(210, 100%, 95%)',
      iconColor: 'hsl(210, 100%, 45%)',
      onClick: () => handleCardClick('sites'),
    },
  ];

  return (
    <div style={{
      padding: '0',
      margin: '0',
      width: '100%',
      minHeight: '100vh',
      backgroundColor: isDarkTheme ? "#2d2d2d" : "hsl(210, 20%, 98%)",
      color: isDarkTheme ? "#ffffff" : "hsl(210, 20%, 15%)",
      transition: "all 0.3s ease"
    }}>
      <div style={{
        padding: '24px',
        maxWidth: '100%',
        margin: '0',
        backgroundColor: 'transparent'
      }}>
        {/* Header */}
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{
            fontSize: '30px',
            fontWeight: '700',
            color: isDarkTheme ? "#ffffff" : "hsl(210, 20%, 15%)",
            margin: 0,
            letterSpacing: '-0.025em'
          }}>
            Welcome back, Admin
          </h1>
          <p style={{
            fontSize: '14px',
            color: isDarkTheme ? "#cccccc" : "hsl(210, 10%, 45%)",
            marginTop: '8px',
            marginBottom: 0
          }}>
            {currentDate}
          </p>
        </div>

        {/* Stats Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '24px',
          marginBottom: '24px'
        }}>
          {statCards.map((stat, index) => (
            <StatCard
              key={index}
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              trend={stat.trend}
              iconBgColor={stat.iconBgColor}
              iconColor={stat.iconColor}
            />
          ))}
        </div>

        {/* Module Cards Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
          gap: '24px'
        }}>
          {modules.map((module, index) => (
            <ModuleCard
              key={index}
              title={module.title}
              description={module.description}
              icon={module.icon}
              stats={module.stats}
              alerts={module.alerts}
              onAction={module.onClick}
              iconBgColor={module.iconBgColor}
              iconColor={module.iconColor}
            />
          ))}
        </div>
      </div>

      {/* Dialogs */}
      {openDialog === "labor" && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }} onClick={() => setOpenDialog(null)}>
          <div style={{
            backgroundColor: isDarkTheme ? "#3d3d3d" : "white",
            border: `1px solid ${isDarkTheme ? "#555" : "#E5E7EB"}`,
            borderRadius: '8px',
            width: '90%',
            maxWidth: '1200px',
            maxHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
            color: isDarkTheme ? "#ffffff" : "inherit"
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{
              padding: '20px',
              borderBottom: `1px solid ${isDarkTheme ? "#555" : "#E5E7EB"}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: isDarkTheme ? "#ffffff" : "inherit" }}>Labor Details</h2>
              <button onClick={() => setOpenDialog(null)} style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                color: isDarkTheme ? "#ffffff" : "inherit"
              }}>
                <X style={{ width: '24px', height: '24px' }} />
              </button>
            </div>
            <div className={`ag-theme-alpine${isDarkTheme ? '-dark' : ''}`} style={{ height: '60vh', padding: '20px' }}>
              <AgGridReact
                columnDefs={laborColumns}
                rowData={laborData}
                defaultColDef={{
                  resizable: true,
                  sortable: true,
                  filter: true,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {openDialog === "inventory" && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }} onClick={() => setOpenDialog(null)}>
          <div style={{
            backgroundColor: isDarkTheme ? "#3d3d3d" : "white",
            border: `1px solid ${isDarkTheme ? "#555" : "#E5E7EB"}`,
            borderRadius: '8px',
            width: '90%',
            maxWidth: '1200px',
            maxHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
            color: isDarkTheme ? "#ffffff" : "inherit"
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{
              padding: '20px',
              borderBottom: `1px solid ${isDarkTheme ? "#555" : "#E5E7EB"}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: isDarkTheme ? "#ffffff" : "inherit" }}>Owned Inventory</h2>
              <button onClick={() => setOpenDialog(null)} style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                color: isDarkTheme ? "#ffffff" : "inherit"
              }}>
                <X style={{ width: '24px', height: '24px' }} />
              </button>
            </div>
            <div className={`ag-theme-alpine${isDarkTheme ? '-dark' : ''}`} style={{ height: '60vh', padding: '20px' }}>
              <AgGridReact
                columnDefs={inventoryColumns}
                rowData={inventoryData}
                defaultColDef={{
                  resizable: true,
                  sortable: true,
                  filter: true,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {openDialog === "rentals" && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }} onClick={() => setOpenDialog(null)}>
          <div style={{
            backgroundColor: isDarkTheme ? "#3d3d3d" : "white",
            border: `1px solid ${isDarkTheme ? "#555" : "#E5E7EB"}`,
            borderRadius: '8px',
            width: '90%',
            maxWidth: '1200px',
            maxHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
            color: isDarkTheme ? "#ffffff" : "inherit"
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{
              padding: '20px',
              borderBottom: `1px solid ${isDarkTheme ? "#555" : "#E5E7EB"}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: isDarkTheme ? "#ffffff" : "inherit" }}>Rented Inventory</h2>
              <button onClick={() => setOpenDialog(null)} style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                color: isDarkTheme ? "#ffffff" : "inherit"
              }}>
                <X style={{ width: '24px', height: '24px' }} />
              </button>
            </div>
            <div className={`ag-theme-alpine${isDarkTheme ? '-dark' : ''}`} style={{ height: '60vh', padding: '20px' }}>
              <AgGridReact
                columnDefs={rentalColumns}
                rowData={rentedData}
                defaultColDef={{
                  resizable: true,
                  sortable: true,
                  filter: true,
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;