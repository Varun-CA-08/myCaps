import React, { useState, useEffect } from "react";
import { Box, Paper, Typography, Alert, CircularProgress } from "@mui/material";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ErrorIcon from "@mui/icons-material/Error";
import WarningIcon from '@mui/icons-material/Warning';
import LuggageIcon from '@mui/icons-material/Luggage';

import {
  PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, Tooltip, Legend,
  BarChart, Bar, ResponsiveContainer, CartesianGrid, LabelList
} from "recharts";

const DashboardContent = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [activeFlights, setActiveFlights] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [flightStats, setFlightStats] = useState({});
  const [baggageOverview, setBaggageOverview] = useState({});
  const [systemHealth, setSystemHealth] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Enhanced color schemes matching the second code
  const COLORS = ["#2e7d32", "#c62828"];
  const FLIGHT_STATUS_COLORS = {
    "Scheduled": "#1565c0",
    "Boarding": "#f0ad4e", 
    "Departed": "#2e7d32",
    "Delayed": "#f73852ff",
    "Cancelled": "#c62828"
  };
  const BAGGAGE_COLORS = {
    "checkin": "#1565c0",
    "loaded": "#f0ad4e",
    "unloaded": "#2e7d32", 
    "lost": "#c62828"
  };

  // Fetch data from backend
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Get JWT token from localStorage or wherever you store it
        const token = localStorage.getItem('authToken') || localStorage.getItem('token') || localStorage.getItem('jwt');
        
        const headers = {
          'Content-Type': 'application/json'
        };

        // Only add Authorization header if token exists
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        console.log('Token found:', !!token);
        console.log('Headers:', headers);

        // Fetch all dashboard data in parallel
        const [
          overviewRes,
          activeFlightsRes,
          notificationsRes,
          flightStatsRes,
          baggageOverviewRes,
          systemHealthRes
        ] = await Promise.all([
          fetch('http://localhost:4000/api/dashboard/overview', { headers }),
          fetch('http://localhost:4000/api/dashboard/active-flights', { headers }),
          fetch('http://localhost:4000/api/dashboard/notifications?limit=10', { headers }),
          fetch('http://localhost:4000/api/dashboard/flight-stats', { headers }),
          fetch('http://localhost:4000/api/dashboard/baggage-overview', { headers }),
          fetch('http://localhost:4000/api/dashboard/system-health', { headers })
        ]);

        // Check if all requests were successful and contain JSON
        const parseJsonSafely = async (response, name) => {
          if (!response.ok) {
            if (response.status === 401) {
              throw new Error(`Authentication failed for ${name}. Please check your login status.`);
            }
            const text = await response.text();
            throw new Error(`${name} failed: ${response.status} - ${text.substring(0, 100)}`);
          }
          
          const contentType = response.headers.get('content-type');
          if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            throw new Error(`${name} returned non-JSON response: ${text.substring(0, 100)}`);
          }
          
          try {
            return await response.json();
          } catch (jsonError) {
            throw new Error(`${name} returned invalid JSON: ${jsonError.message}`);
          }
        };

        const [
          overviewData,
          activeFlightsData,
          notificationsData,
          flightStatsData,
          baggageOverviewData,
          systemHealthData
        ] = await Promise.all([
          parseJsonSafely(overviewRes, 'Overview'),
          parseJsonSafely(activeFlightsRes, 'Active Flights'),
          parseJsonSafely(notificationsRes, 'Notifications'),
          parseJsonSafely(flightStatsRes, 'Flight Stats'),
          parseJsonSafely(baggageOverviewRes, 'Baggage Overview'),
          parseJsonSafely(systemHealthRes, 'System Health')
        ]);

        setDashboardData(overviewData);
        setActiveFlights(activeFlightsData.flights || []);
        setNotifications(notificationsData.notifications || []);
        setFlightStats(flightStatsData);
        setBaggageOverview(baggageOverviewData);
        setSystemHealth(systemHealthData);
        setError(null);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching dashboard data:', err);
        
        // Fallback to mock data for development
        console.log('Using mock data as fallback...');
        setDashboardData({
          flights: { total: 45, today: 12, delayed: 3, active: 8 },
          baggage: { 
            total: 234, 
            today: 89, 
            byStatus: { checked: 180, in_transit: 30, delivered: 20, lost: 4 }
          },
          updatedAt: new Date().toISOString()
        });
        setActiveFlights([
          { _id: '1', flightNo: 'AI101', origin: 'DEL', destination: 'BOM', status: 'scheduled', gate: 'A1', baggageCount: 45 },
          { _id: '2', flightNo: 'SG205', origin: 'BLR', destination: 'HYD', status: 'boarding', gate: 'B3', baggageCount: 67 },
          { _id: '3', flightNo: 'UK890', origin: 'CCU', destination: 'GOI', status: 'delayed', gate: 'C2', baggageCount: 32 }
        ]);
        setNotifications([
          {
            type: 'flight',
            severity: 'high',
            title: 'Flight Delayed - AI101',
            message: 'Flight AI101 from Delhi to Mumbai has been delayed',
            timestamp: new Date(),
            relatedFlight: { flightNo: 'AI101', origin: 'DEL', destination: 'BOM' }
          }
        ]);
        setFlightStats({
          byStatus: { scheduled: 15, boarding: 8, departed: 18, delayed: 3, cancelled: 1 },
          total: 45
        });
        setBaggageOverview({
          total: 234,
          today: 89,
          byStatus: { checked: 180, in_transit: 30, delivered: 20, lost: 4 },
          recent: [
            { _id: '1', tagId: 'BG001', status: 'checked', flightId: { flightNo: 'AI101' }},
            { _id: '2', tagId: 'BG002', status: 'lost', flightId: { flightNo: 'SG205' }}
          ]
        });
        setSystemHealth({
          status: 'healthy',
          uptime: '2 days, 5 hours',
          memoryUsage: '65%'
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
    
    // Refresh data every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          Failed to load dashboard data: {error}
        </Alert>
      </Box>
    );
  }

  if (!dashboardData) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="info">No data available</Alert>
      </Box>
    );
  }

  // Prepare data for charts with enhanced styling
  const flightStatusData = [
    { 
      name: "Scheduled", 
      value: flightStats.byStatus?.scheduled || 0, 
      color: FLIGHT_STATUS_COLORS.Scheduled
    },
    { 
      name: "Boarding", 
      value: flightStats.byStatus?.boarding || 0, 
      color: FLIGHT_STATUS_COLORS.Boarding
    },
    { 
      name: "Departed", 
      value: flightStats.byStatus?.departed || 0, 
      color: FLIGHT_STATUS_COLORS.Departed
    },
    { 
      name: "Delayed", 
      value: flightStats.byStatus?.delayed || 0, 
      color: FLIGHT_STATUS_COLORS.Delayed
    },
    { 
      name: "Cancelled", 
      value: flightStats.byStatus?.cancelled || 0, 
      color: FLIGHT_STATUS_COLORS.Cancelled
    }
  ].filter(item => item.value > 0);

  const baggageStatusData = [
    { 
      name: "lost", 
      count: dashboardData.baggage?.byStatus?.lost || 0 
    },
    { 
      name: "checkin", 
      count: dashboardData.baggage?.byStatus?.checkin || 0 
    },
    { 
      name: "unloaded", 
      count: dashboardData.baggage?.byStatus?.unloaded || 0 
    },
    { 
      name: "loaded", 
      count: dashboardData.baggage?.byStatus?.loaded || 0 
    }
  ];

  const operationalEfficiency = dashboardData.flights?.total > 0 
    ? Math.round(((dashboardData.flights?.active || 0) / dashboardData.flights?.total) * 100)
    : 0;

  // Enhanced efficiency pie data
  const efficiencyPieData = [
    { name: "Efficient", value: operationalEfficiency },
    { name: "Delayed", value: 100 - operationalEfficiency },
  ];

  // // Generate hourly trend data based on active flights
  // const hourlyTrendData = Array.from({length: 6}, (_, i) => {
  //   const hour = (6 + i * 3).toString().padStart(2, '0') + ':00';
  //   const activeCount = Math.floor(Math.random() * activeFlights.length * 0.3) + 1;
  //   const delayedCount = Math.floor(activeCount * 0.2);
    
  //   return {
  //     hour,
  //     arrivals: activeCount,
  //     departures: Math.max(0, activeCount - 2),
  //     baggageCount: activeCount * 25,
  //     onTime: activeCount - delayedCount,
  //     delayed: delayedCount
  //   };
  // });

  const summaryCards = [
    {
      label: "Total Flights",
      count: dashboardData.flights?.total || 0,
      bgcolor: "#d6e9ff",
      color: "#005baf",
      icon: <FlightTakeoffIcon sx={{ color: "#005baf", fontSize: 30 }} />,
      subtitle: "All registered flights",
    },
    {
      label: "Active Flights",
      count: dashboardData.flights?.active || 0,
      bgcolor: "#d4edda",
      color: "#19692c",
      icon: <CheckCircleIcon sx={{ color: "#19692c", fontSize: 30 }} />,
      subtitle: "Currently operating",
    },
    {
      label: "Delayed Flights",
      count: dashboardData.flights?.delayed || 0,
      bgcolor: "#f8d7da",
      color: "#7d0c15",
      icon: <AccessTimeIcon sx={{ color: "#7d0c15", fontSize: 30 }} />,
      subtitle: "Behind schedule",
    },
    {
      label: "Total Baggage",
      count: dashboardData.baggage?.total || 0,
      bgcolor: "#d6d7ff",
      color: "#3537a6",
      icon: <LuggageIcon sx={{ color: "#3537a6", fontSize: 30 }} />,
      subtitle: "All tracked baggage",
    },
  ];

  return (
    <Box
      sx={{ 
        p: 3,
        bgcolor: "#f8f9fc",
        minHeight: "100vh",
        width: "91vw",
        boxSizing: "border-box",
        overflowY: "auto",
      }}
    >
      {/* Title */}
      <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <FlightTakeoffIcon />
        Airport Operations Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        Real-time monitoring and analytics for flight and baggage operations
      </Typography>

      {/* System Health Indicator */}
      {systemHealth.status && (
        <Box sx={{ mb: 3 }}>
          <Alert 
            severity={systemHealth.status === 'healthy' ? 'success' : 'warning'}
            sx={{ mb: 2 }}
          >
            System Status: {systemHealth.status} | Uptime: {systemHealth.uptime} | 
            Memory Usage: {systemHealth.memoryUsage} | 
            Last Updated: {new Date(dashboardData.updatedAt).toLocaleTimeString()}
          </Alert>
        </Box>
      )}

      {/* Summary Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 2,
          mb: 4,
          width: "100%",
        }}
      >
        {summaryCards.map(({ label, count, bgcolor, color, icon, subtitle }) => (
          <Paper
            key={label}
            sx={{
              bgcolor,
              color,
              p: 2,
              borderRadius: 2,
              display: "flex",
              flexDirection: "column",
              gap: 1,
              minWidth: 220,
              boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
            }}
            elevation={0}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {icon}
              <Typography fontWeight="bold">{label}</Typography>
            </Box>
            <Typography fontWeight="bold" fontSize={28}>
              {count}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.7 }}>
              {subtitle}
            </Typography>
          </Paper>
        ))}
      </Box>

      {/* Top Charts Section - Enhanced */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 3,
          mb: 4,
          width: "100%",
        }}
      >
        <Paper sx={{ 
          p: 2, 
          minHeight: 350,
          borderRadius: 4,
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          display: "flex",
          flexDirection: "column"
        }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            Flight Status Distribution
          </Typography>
          {flightStatusData.length > 0 ? (
            <Box sx={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center" }}>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={flightStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {flightStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [value, name]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 4 }}>
              No flight status data available
            </Typography>
          )}
        </Paper>

        <Paper sx={{ 
          p: 2, 
          minHeight: 350,
          borderRadius: 4,
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          display: "flex",
          flexDirection: "column"
        }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            Operational Efficiency
          </Typography>
          <Box sx={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={efficiencyPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={3}
                >
                  {efficiencyPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <Typography variant="h5" sx={{ mt: 1, fontWeight: 700, color: "#2e7d32", textAlign: "center" }}>
              {operationalEfficiency}%
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
              of active flights operating without delays
            </Typography>
          </Box>
        </Paper>

        <Paper sx={{ 
          p: 2, 
          minHeight: 350,
          borderRadius: 4,
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          display: "flex",
          flexDirection: "column"
        }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            Baggage Management
          </Typography>
          {baggageStatusData.length > 0 ? (
            <Box sx={{ marginLeft: -6, flex: 1, display: "flex", justifyContent: "center", alignItems: "center" }}>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={baggageStatusData} barSize={60} margin={{ top: 20, right: 10, left: 10, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    angle={0}
                    textAnchor="middle"
                    height={60}
                    fontSize={11}
                  />
                  <YAxis fontSize={11} allowDecimals={false} />
                  <Tooltip 
                    formatter={(value, name) => [value, 'Count']}
                    labelFormatter={(label) => `Status: ${label}`}
                    cursor={{ fill: "rgba(0,0,0,0.05)" }}
                  />
                  <Legend />
                  <Bar dataKey="count" name="Baggage Count" radius={[4, 4, 0, 0]}>
                    <LabelList dataKey="count" position="top" fill="#333" />
                    {baggageStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={BAGGAGE_COLORS[entry.name] || '#19692c'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 4 }}>
              No baggage data available
            </Typography>
          )}
        </Paper>
      </Box>

      {/* Bottom Charts Section - Enhanced */}
      {/* <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
          gap: 3,
          mb: 4,
          width: "100%",
        }}
      >
        <Paper sx={{ 
          p: 2, 
          minHeight: 350,
          borderRadius: 4,
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
        }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            Flight Operations Trend
          </Typography>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={hourlyTrendData} margin={{ top: 20, right: 30, left: 0, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis 
                dataKey="hour" 
                fontSize={11}
                label={{ value: 'Time', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                fontSize={11}
                allowDecimals={false}
                label={{ value: 'Flight Count', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                formatter={(value, name) => [value, name]}
                labelFormatter={(label) => `Time: ${label}`}
              />
              <Legend />
              <Bar dataKey="onTime" fill="#2e7d32" name="On Time Flights" radius={[4, 4, 0, 0]} />
              <Bar dataKey="delayed" fill="#c62828" name="Delayed Flights" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Paper>

        <Paper sx={{ 
          p: 2, 
          minHeight: 350,
          borderRadius: 4,
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
        }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            Hourly Operations
          </Typography>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={hourlyTrendData} margin={{ top: 20, right: 30, left: 0, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="hour" 
                fontSize={11}
                label={{ value: 'Time of Day', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                fontSize={11}
                allowDecimals={false}
                label={{ value: 'Count', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                formatter={(value, name) => [value, name]}
                labelFormatter={(label) => `Time: ${label}`}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="arrivals" 
                stroke="#ff6b35" 
                strokeWidth={2}
                name="Arrivals"
                dot={{ fill: '#ff6b35', strokeWidth: 2, r: 3 }}
              />
              <Line 
                type="monotone" 
                dataKey="departures" 
                stroke="#1565c0" 
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Departures"
                dot={{ fill: '#1565c0', strokeWidth: 2, r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Paper>
      </Box> */}

      {/* Critical Alerts */}
      {notifications.length > 0 && (
        <Paper
          sx={{
            p: 3,
            borderRadius: 4,
            bgcolor: "#fff0f0",
            borderLeft: "6px solid #d9534f",
            maxWidth: "100%",
            boxSizing: "border-box",
            boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", mb: 2, gap: 1 }}>
            <WarningIcon sx={{ color: "#d9534f" }} />
            <Typography fontWeight="bold" color="#d9534f" variant="h6">
              Critical Alerts ({notifications.length})
            </Typography>
          </Box>

          {notifications.map((notification, index) => (
            <Box
              key={index}
              sx={{
                borderLeft: `4px solid ${notification.severity === 'critical' ? '#d9534f' : '#f0ad4e'}`,
                mb: 1.5,
                pl: 1.5,
                color: notification.severity === 'critical' ? "#b13434" : "#9a6e1f",
              }}
            >
              <Typography fontWeight="bold" fontSize={14}>
                {notification.title}
              </Typography>
              <Typography fontSize={12}>
                {notification.message}
              </Typography>
              {notification.relatedFlight && (
                <Typography fontSize={11} sx={{ opacity: 0.8 }}>
                  Flight: {notification.relatedFlight.flightNo} ({notification.relatedFlight.origin} → {notification.relatedFlight.destination})
                </Typography>
              )}
              <Typography fontSize={10} sx={{ opacity: 0.6 }}>
                {new Date(notification.timestamp).toLocaleString()}
              </Typography>
            </Box>
          ))}
        </Paper>
      )}

      {/* Active Flights Summary */}
      {activeFlights.length > 0 && (
        <Paper sx={{ bgcolor:'#ecf7d69d',
          p: 3, 
          mt: 3, 
          borderRadius: 4,
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
        }}>
          <Typography fontWeight="bold" variant="h6" mb={2}>
            Active Flights Summary ({activeFlights.length} flights)
          </Typography>
          <Box sx={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", 
            gap: 2,
            maxHeight: 300,
            overflowY: 'auto'
          }}>
            {activeFlights.slice(0, 6).map((flight) => (
              <Box
                key={flight._id}
                sx={{
                  border: "1px solid #e0e0e0",
                  borderRadius: 2,
                  p: 2,
                  bgcolor: "#fafafa",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                }}
              >
                <Typography fontWeight="bold" fontSize={14}>
                  {flight.flightNo}
                </Typography>
                <Typography fontSize={12} color="text.secondary">
                  {flight.origin} → {flight.destination}
                </Typography>
                <Typography fontSize={12} sx={{ 
                  color: flight.status === 'delayed' ? '#d9534f' : '#19692c',
                  textTransform: 'capitalize'
                }}>
                  Status: {flight.status}
                </Typography>
                <Typography fontSize={11} color="text.secondary">
                  Gate: {flight.gate || 'TBD'} | Baggage: {flight.baggageCount || 0}
                </Typography>
              </Box>
            ))}
          </Box>
        </Paper>
      )}

      {/* Recent Baggage Overview */}
      {baggageOverview.recent && baggageOverview.recent.length > 0 && (
        <Paper sx={{ bgcolor:'#ecf7d69d',
          p: 3, 
          mt: 3, 
          borderRadius: 4,
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
        }}>
          <Typography fontWeight="bold" variant="h6" mb={2}>
            Recent Baggage Activity
          </Typography>
          <Box sx={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", 
            gap: 2,
            maxHeight: 200,
            overflowY: 'auto'
          }}>
            {baggageOverview.recent.slice(0, 8).map((baggage) => (
              <Box
                key={baggage._id}
                sx={{
                  border: "1px solid #e0e0e0",
                  borderRadius: 2,
                  p: 1.5,
                  bgcolor: baggage.status === 'lost' ? "#f8ddddff" : "#f9f9f9",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                }}
              >
                <Typography fontWeight="bold" fontSize={12}>
                  {baggage.tagId}
                </Typography>
                <Typography fontSize={11} sx={{ 
                  color: baggage.status === 'lost' ? '#d9534f' : '#19692c',
                  textTransform: 'capitalize'
                }}>
                  Status: {baggage.status}
                </Typography>
                {baggage.flightId && (
                  <Typography fontSize={10} color="text.secondary">
                    Flight: {baggage.flightId.flightNo}
                  </Typography>
                )}
              </Box>
            ))}
          </Box>
        </Paper>
      )}
    </Box>
  );
};

export default DashboardContent;