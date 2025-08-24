import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  useTheme,
  Grid,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";
import Swal from "sweetalert2";

const STATUS_OPTIONS = [
  "scheduled",
  "boarding",
  "departed",
  "arrived",
  "delayed",
  "cancelled",
];

export default function FlightManager() {
  const theme = useTheme();
  const [flights, setFlights] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    id: null,
    flightNo: "",
    origin: "",
    destination: "",
    airlineCode: "",
    gate: "",
    status: "scheduled",
    scheduledDep: "",
    scheduledArr: "",
  });

  const [err, setErr] = useState("");
  const [showForm, setShowForm] = useState(false);

  const authHeaders = {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  };

  // Fetch flights function (reusable)
  const fetchFlights = async () => {
    try {
      const res = await axios.get("http://localhost:4000/api/flights", authHeaders);
      setFlights(res.data);
    } catch (error) {
      console.error("Failed to fetch flights:", error);
      setErr("Failed to load flights.");
      Swal.fire("Error!", "Failed to load flights.", "error");
    }
  };

  // Fetch flights on mount
  useEffect(() => {
    fetchFlights();
  }, []);

  const validateForm = () => {
    return (
      form &&
      form.flightNo?.trim() &&
      form.origin?.trim() &&
      form.destination?.trim() &&
      form.airlineCode?.trim() &&
      form.status?.trim() &&
      form.scheduledDep &&
      form.scheduledArr
    );
  };

  const resetForm = () => {
    setForm({
      id: null,
      flightNo: "",
      origin: "",
      destination: "",
      airlineCode: "",
      gate: "",
      status: "scheduled",
      scheduledDep: "",
      scheduledArr: "",
    });
    setErr("");
    setShowForm(false);
  };

  const handleSubmit = async () => {
    setErr("");
    setSubmitting(true);

    if (!validateForm()) {
      setErr("Please fill in all required fields.");
      Swal.fire("Error", "Please fill in all required fields.", "error");
      setSubmitting(false);
      return;
    }

    try {
      const dataToSend = {
        flightNo: form.flightNo,
        origin: form.origin,
        destination: form.destination,
        airlineCode: form.airlineCode,
        gate: form.gate,
        status: form.status,
        scheduledDep: form.scheduledDep,
        scheduledArr: form.scheduledArr,
      };

      if (form.id === null) {
        await axios.post("http://localhost:4000/api/flights", dataToSend, authHeaders);
        Swal.fire("Success!", "Flight created successfully.", "success");
      } else {
        await axios.patch(
          `http://localhost:4000/api/flights/${form.id}`,
          dataToSend,
          authHeaders
        );
        Swal.fire("Success!", "Flight updated successfully.", "success");
      }

      await fetchFlights(); // Refresh flights list from server
      resetForm();
    } catch (error) {
      console.error("Error submitting flight:", error);
      const errorMsg = error.response?.data?.error || "Failed to submit flight.";
      setErr(errorMsg);
      Swal.fire("Error!", errorMsg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (flight) => {
    setForm({
      id: flight._id,
      flightNo: flight.flightNo,
      origin: flight.origin,
      destination: flight.destination,
      airlineCode: flight.airlineCode,
      gate: flight.gate || "",
      status: flight.status || "scheduled",
      scheduledDep: flight.scheduledDep ? flight.scheduledDep.slice(0, 16) : "",
      scheduledArr: flight.scheduledArr ? flight.scheduledArr.slice(0, 16) : "",
    });
    setErr("");
    setShowForm(true);
  };

  const handleDelete = async (id, flightNo) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete flight ${flightNo}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await axios.delete(`http://localhost:4000/api/flights/${id}`, authHeaders);
        await fetchFlights(); // Refresh flights list after deletion
        if (form.id === id) resetForm();

        Swal.fire("Deleted!", `Flight ${flightNo} has been deleted.`, "success");
      } catch (error) {
        console.error("Delete failed:", error);
        Swal.fire("Error!", "Failed to delete flight.", "error");
      }
    }
  };

  return (
    <Box sx={{ width: '91vw', px: 3, py: 2 }}>
      {!showForm && (
        <Box sx={{ mb: 3, display: "flex", justifyContent: "flex-start" }}>
          <Button variant="contained" onClick={() => setShowForm(true)}>
            Add Flight
          </Button>
        </Box>
      )}

      {showForm && (
        <Paper sx={{ p: 3, mb: 4, borderRadius: 3, boxShadow: theme.shadows[4] }} elevation={3}>
          <Typography variant="h5" sx={{ mb: 2, fontWeight: "bold" }}>
            {form.id ? "Edit Flight" : "Add Flight"}
          </Typography>

          {err && (
            <Box sx={{ mb: 2, color: theme.palette.error.main, fontWeight: "bold" }}>
              {err}
            </Box>
          )}

          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={4}>
  <TextField
    label="Flight Number *"
    fullWidth
    value={form.flightNo}
    onChange={(e) => setForm((f) => ({ ...f, flightNo: e.target.value }))}
    disabled={!!form.id} // Disable field if editing
  />
</Grid>

            <Grid item xs={12} sm={6} md={4}>
              <TextField
                label="Airline Code *"
                fullWidth
                value={form.airlineCode}
                onChange={(e) => setForm((f) => ({ ...f, airlineCode: e.target.value }))}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <TextField
                label="Origin *"
                fullWidth
                value={form.origin}
                onChange={(e) => setForm((f) => ({ ...f, origin: e.target.value }))}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <TextField
                label="Destination *"
                fullWidth
                value={form.destination}
                onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <TextField
                label="Gate"
                fullWidth
                value={form.gate}
                onChange={(e) => setForm((f) => ({ ...f, gate: e.target.value }))}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <FormControl fullWidth>
                <InputLabel id="status-label">Status *</InputLabel>
                <Select
                  labelId="status-label"
                  label="Status *"
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <TextField
                label="Scheduled Departure *"
                type="datetime-local"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={form.scheduledDep}
                onChange={(e) => setForm((f) => ({ ...f, scheduledDep: e.target.value }))}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <TextField
                label="Scheduled Arrival *"
                type="datetime-local"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={form.scheduledArr}
                onChange={(e) => setForm((f) => ({ ...f, scheduledArr: e.target.value }))}
              />
            </Grid>
          </Grid>

          <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSubmit}
              disabled={!validateForm() || submitting}
            >
              {form.id ? "Update Flight" : "Add Flight"}
            </Button>

            <Button variant="outlined" color="secondary" onClick={resetForm}>
              Cancel
            </Button>
          </Stack>
        </Paper>
      )}

      <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
        Flights List
      </Typography>

      {flights.length === 0 ? (
        <Typography>No flights added yet.</Typography>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: theme.shadows[3] }}>
          <Table
            sx={{
              minWidth: 650,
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
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell>Flight Number</TableCell>
                <TableCell>Airline Code</TableCell>
                <TableCell>Origin</TableCell>
                <TableCell>Destination</TableCell>
                <TableCell>Gate</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Scheduled Departure</TableCell>
                <TableCell>Scheduled Arrival</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {flights.map((flight) => (
                <TableRow key={flight._id}>
                  <TableCell>{flight.flightNo}</TableCell>
                  <TableCell>{flight.airlineCode}</TableCell>
                  <TableCell>{flight.origin}</TableCell>
                  <TableCell>{flight.destination}</TableCell>
                  <TableCell>{flight.gate || "N/A"}</TableCell>
                  <TableCell>
                    <Box
                      component="span"
                      sx={{
                        color:
                          flight?.status?.toLowerCase() === "delayed"
                            ? theme.palette.error.main
                            : ["on-time", "scheduled"].includes(flight?.status?.toLowerCase())
                            ? theme.palette.success.main
                            : theme.palette.text.primary,
                        fontWeight: "bold",
                      }}
                    >
                      {flight?.status
                        ? flight.status.charAt(0).toUpperCase() + flight.status.slice(1)
                        : "Unknown"}
                    </Box>
                  </TableCell>
                  <TableCell>
                    {flight.scheduledDep ? new Date(flight.scheduledDep).toLocaleString() : "N/A"}
                  </TableCell>
                  <TableCell>
                    {flight.scheduledArr ? new Date(flight.scheduledArr).toLocaleString() : "N/A"}
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Edit">
                      <IconButton onClick={() => handleEdit(flight)} color="primary" size="small">
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        onClick={() => handleDelete(flight._id, flight.flightNo)}
                        color="error"
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
