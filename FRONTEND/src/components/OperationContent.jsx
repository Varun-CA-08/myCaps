import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  useTheme,
  IconButton,
} from "@mui/material";
import axios from "axios";
import Swal from "sweetalert2";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

const OperationContent = () => {
  const theme = useTheme(); // Access MUI theme

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [flights, setFlights] = useState([]);
  const [sentNotifications, setSentNotifications] = useState([]);
  const [sending, setSending] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [reason, setReason] = useState("");
  const [newTime, setNewTime] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const authHeaders = {
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, flightsRes, notifiedRes] = await Promise.all([
        axios.get("http://localhost:4000/api/analytics", authHeaders),
        axios.get("http://localhost:4000/api/flights", authHeaders),
        axios.get("http://localhost:4000/api/flights/del/notified", authHeaders),
      ]);
      setAnalytics(analyticsRes.data);
      setFlights(flightsRes.data);
      setSentNotifications(notifiedRes.data);
      setError("");
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Failed to load data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openDialog = (flight, edit = false) => {
    setSelectedFlight(flight);
    setReason(edit ? flight.reason : "");
    setNewTime(edit ? flight.newTime || "" : "");
    setIsEditing(edit);
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setReason("");
    setNewTime("");
    setSelectedFlight(null);
    setIsEditing(false);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (!reason.trim()) {
      alert("Please enter a reason for the delay.");
      return;
    }

    setSending(true);
    try {
      await axios.post(
        `http://localhost:4000/api/flights/${selectedFlight._id}/del`,
        { reason, newTime },
        authHeaders
      );

      await fetchData();
      closeDialog();

      Swal.fire({
        icon: "success",
        title: isEditing ? "Notification Updated" : "Notification Sent",
        showConfirmButton: true,
        timer: 1500,
      });
    } catch (err) {
      console.error("Error sending delay notification:", err);
      Swal.fire({
        icon: "error",
        title: "Failed to send delay notification.",
      });
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (flightId) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to delete this notification?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (!result.isConfirmed) return;

    try {
      await axios.delete(
        `http://localhost:4000/api/flights/${flightId}/del`,
        authHeaders
      );
      await fetchData();

      Swal.fire({
        icon: "success",
        title: "Notification deleted",
        showConfirmButton: true,
        timer: 1500,
      });
    } catch (err) {
      console.error("Failed to delete delay notification:", err);
      Swal.fire({
        icon: "error",
        title: "Failed to delete delay notification.",
      });
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  const delayedWithoutNotification = flights.filter((f) => {
    const notif = sentNotifications.find((sn) => sn._id === f._id);
    return (
      f.status === "delayed" &&
      (!notif || !notif.reason || notif.reason === "N/A")
    );
  });

  const sentNotificationsWithReason = sentNotifications.filter(
    (sn) => sn.reason && sn.reason !== "N/A"
  );

  const tableStyles = {
    minWidth: 450,
    "& thead th": {
      fontWeight: "bold",
      backgroundColor: theme.palette.primary.light,
      color: theme.palette.common.white,
    },
    "& tbody tr:hover": {
      backgroundColor: theme.palette.action.hover,
    },
    "& tbody tr:nth-of-type(odd)": {
      backgroundColor: theme.palette.action.selected,
    },
  };

  return (
    <Box sx={{ bgcolor: "#F3E5F5", width: "90vw", minHeight: "100vh", p: 3 }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        Operations Dashboard
      </Typography>

      {analytics && (
        <TableContainer component={Paper} sx={{ mb: 4 }}>
          <Table sx={tableStyles}>
            <TableHead>
              <TableRow>
                <TableCell>Metric</TableCell>
                <TableCell>Value</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>Flights Today</TableCell>
                <TableCell>{analytics.totalFlightsToday}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Baggage Processed Today</TableCell>
                <TableCell>{analytics.totalBaggageProcessed}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        Flights Needing Delay Notification
      </Typography>
      {delayedWithoutNotification.length > 0 ? (
        <TableContainer component={Paper} sx={{ mb: 4 }}>
          <Table sx={tableStyles}>
            <TableHead>
              <TableRow>
                <TableCell>Flight No</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {delayedWithoutNotification.map((flight) => (
                <TableRow key={flight._id}>
                  <TableCell>{flight.flightNo}</TableCell>
                  <TableCell sx={{ color: "red" }}>Delayed</TableCell>
                  <TableCell>
                    <Button
                      variant="contained"
                      size="small"
                      disabled={sending}
                      onClick={() => openDialog(flight)}
                    >
                      Notify
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          No delayed flights pending notification.
        </Typography>
      )}

      {sentNotificationsWithReason.length > 0 && (
        <>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Sent Delay Notifications
          </Typography>
          <TableContainer component={Paper} sx={{ mb: 4 }}>
            <Table sx={tableStyles}>
              <TableHead>
                <TableRow>
                  <TableCell>Flight No</TableCell>
                  <TableCell>Reason</TableCell>
                  <TableCell>New Departure Time</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sentNotificationsWithReason.map((f) => (
                  <TableRow key={f._id}>
                    <TableCell>{f.flightNo}</TableCell>
                    <TableCell>{f.reason}</TableCell>
                    <TableCell>{f.newTime || "N/A"}</TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => openDialog(f, true)}
                        aria-label="edit"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(f._id)}
                        aria-label="delete"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}

      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="sm">
        <form onSubmit={handleFormSubmit}>
          <DialogTitle>
            {isEditing ? "Edit Delay Notification" : "Send Delay Notification"}
          </DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Reason for Delay"
              type="text"
              fullWidth
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <TextField
              margin="dense"
              label="New Scheduled Departure Time"
              type="datetime-local"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={closeDialog} disabled={sending}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={sending}>
              {sending
                ? "Sending..."
                : isEditing
                ? "Update"
                : "Send Notification"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default OperationContent;
