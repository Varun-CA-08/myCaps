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
  Select,
  MenuItem,
  InputLabel,
  FormControl,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";
import Swal from "sweetalert2";

// ✅ These match your Mongoose schema exactly (case-sensitive)
// Removed "inTransit" and "atBelt"
const STATUS_OPTIONS = [
  "checkin",
  "loaded",
  "unloaded",
  "lost",
];

export default function BaggageManager() {
  const theme = useTheme();

  const [baggageList, setBaggageList] = useState([]);
  const [flights, setFlights] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [form, setForm] = useState({
    idOrTag: null,
    tagId: "",
    flightId: "",
    flightNo: "",
    weight: "",
    status: "checkin",
    lastLocation: "",
  });

  const authHeaders = {
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  };

  const fetchBaggage = async () => {
    try {
      const res = await axios.get("http://localhost:4000/api/baggage", authHeaders);
      setBaggageList(res.data);
    } catch (error) {
      console.error("Failed to fetch baggage:", error);
      Swal.fire("Error", "Failed to fetch baggage list", "error");
    }
  };

  const fetchFlights = async () => {
    try {
      const res = await axios.get("http://localhost:4000/api/flights", authHeaders);
      setFlights(res.data);
    } catch (err) {
      console.error("Failed to fetch flights", err);
    }
  };

  useEffect(() => {
    fetchBaggage();
    fetchFlights();
  }, []);

  const validateForm = () => {
    if (!form.tagId.trim()) {
      setErr("Tag ID is required");
      return false;
    }
    if (!form.flightId) {
      setErr("Flight is required");
      return false;
    }
    if (
      form.weight &&
      (isNaN(parseFloat(form.weight)) || parseFloat(form.weight) < 0.1 || parseFloat(form.weight) > 100)
    ) {
      setErr("Weight must be between 0.1 and 100 kg");
      return false;
    }
    if (form.status && !STATUS_OPTIONS.includes(form.status)) {
      setErr("Invalid status");
      return false;
    }
    setErr("");
    return true;
  };

  const resetForm = () => {
    setForm({
      idOrTag: null,
      tagId: "",
      flightId: "",
      flightNo: "",
      weight: "",
      status: "checkin",
      lastLocation: "",
    });
    setErr("");
    setShowForm(false);
  };

  const handleAdd = () => {
    resetForm();
    setShowForm(true);
  };

  const handleEdit = (baggage) => {
    setForm({
      idOrTag: baggage._id || baggage.tagId,
      tagId: baggage.tagId || "",
      flightId: baggage.flightId?._id || "",
      flightNo: baggage.flightId?.flightNo || "",
      weight: baggage.weight || "",
      status: baggage.status || "checkin", // ✅ Keep the exact case from DB
      lastLocation: baggage.lastLocation || "",
    });
    setErr("");
    setShowForm(true);
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Swal.fire("Error", err, "error");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        tagId: form.tagId.trim(),
        flightId: form.flightId,
        weight: form.weight ? parseFloat(form.weight) : undefined,
        status: form.status, // ✅ Send as-is (already matches model)
        lastLocation: form.lastLocation.trim() || undefined,
      };

      if (!form.idOrTag) {
        await axios.post("http://localhost:4000/api/baggage", payload, authHeaders);
        Swal.fire("Success", "Baggage created successfully", "success");
      } else {
        await axios.patch(
          `http://localhost:4000/api/baggage/${form.idOrTag}`,
          payload,
          authHeaders
        );
        Swal.fire("Success", "Baggage updated successfully", "success");
      }

      await fetchBaggage();
      resetForm();
    } catch (error) {
      console.error("Submit error:", error);
      const msg =
        error.response?.data?.error ||
        error.response?.data?.errors?.[0]?.msg ||
        error.message ||
        "Failed to submit baggage";
      setErr(msg);
      Swal.fire("Error", msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, tagId) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete baggage with tag ID: ${tagId}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await axios.delete(`http://localhost:4000/api/baggage/${id}`, authHeaders);
        Swal.fire("Deleted!", "Baggage deleted successfully", "success");
        await fetchBaggage();
        if (form.idOrTag === id) resetForm();
      } catch (error) {
        console.error("Delete error:", error);
        Swal.fire("Error", "Failed to delete baggage", "error");
      }
    }
  };

  const filteredBaggage = baggageList.filter(
    (b) =>
      b.tagId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.flightId?.flightNo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box sx={{ width: "91vw", px: 3, py: 2 }}>
      {!showForm && (
        <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <TextField
            label="Search by Tag ID or Flight No"
            variant="outlined"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ width: 300 }}
          />
          <Button variant="contained" onClick={handleAdd}>
            Add Baggage
          </Button>
        </Box>
      )}

      {showForm && (
        <Paper sx={{ p: 3, mb: 4, borderRadius: 3, boxShadow: theme.shadows[4] }}>
          <Typography variant="h5" sx={{ mb: 2 }}>
            {form.idOrTag ? "Edit Baggage" : "Add Baggage"}
          </Typography>

          {err && (
            <Typography color="error" sx={{ mb: 2 }}>
              {err}
            </Typography>
          )}

          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                label="Tag ID *"
                fullWidth
                value={form.tagId}
                onChange={(e) => setForm({ ...form, tagId: e.target.value })}
                disabled={!!form.idOrTag}
              />
            </Grid>
            <Grid container spacing={6}>
  <Grid item xs={12} sm={6} md={4}>
    <FormControl fullWidth>
      <InputLabel>Flight Number</InputLabel>
      <Select
        label="Flight Number"
        value={form.flightId}
        disabled={!!form.idOrTag}
        onChange={(e) => {
          const selectedFlight = flights.find((f) => f._id === e.target.value);
          setForm({
            ...form,
            flightId: selectedFlight?._id || "",
            flightNo: selectedFlight?.flightNo || "",
          });
        }}
        sx={{ minWidth: 220 }}  // Add minWidth to make dropdown wider
      >
        {flights.map((flight) => (
          <MenuItem key={flight._id} value={flight._id}>
            {flight.flightNo}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  </Grid>
</Grid>


            <Grid item xs={12} sm={6} md={4}>
              <TextField
                label="Weight (kg)"
                type="number"
                inputProps={{ step: "0.01", min: 0.1, max: 100 }}
                fullWidth
                value={form.weight}
                onChange={(e) => setForm({ ...form, weight: e.target.value })}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  label="Status"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  {STATUS_OPTIONS.map((status) => (
                    <MenuItem key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={8}>
              <TextField
                label="Last Location"
                fullWidth
                value={form.lastLocation}
                onChange={(e) => setForm({ ...form, lastLocation: e.target.value })}
              />
            </Grid>
          </Grid>

          <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
            <Button variant="contained" onClick={handleSubmit} disabled={submitting}>
              {form.idOrTag ? "Update Baggage" : "Add Baggage"}
            </Button>
            <Button variant="outlined" color="secondary" onClick={resetForm}>
              Cancel
            </Button>
          </Stack>
        </Paper>
      )}

      <Typography variant="h6" sx={{ mb: 2 }}>
        Baggage List
      </Typography>

      {filteredBaggage.length === 0 ? (
        <Typography>No baggage found.</Typography>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: theme.shadows[3] }}>
          <Table
            sx={{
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
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: "20%" }}>Tag ID</TableCell>
                <TableCell sx={{ width: "20%" }}>Flight Number</TableCell>
                <TableCell>Weight (kg)</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Last Location</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredBaggage.map((bag) => (
                <TableRow key={bag._id || bag.tagId}>
                  <TableCell>{bag.tagId}</TableCell>
                  <TableCell>{bag.flightId?.flightNo || "N/A"}</TableCell>
                  <TableCell>{bag.weight ? bag.weight.toFixed(2) : "N/A"}</TableCell>
                  <TableCell>
                    {bag.status.charAt(0).toUpperCase() + bag.status.slice(1)}
                  </TableCell>
                  <TableCell>{bag.lastLocation || "N/A"}</TableCell>
                  <TableCell align="center">
                    <Tooltip title="Edit">
                      <IconButton onClick={() => handleEdit(bag)} size="small" color="primary">
                        <EditIcon />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Delete">
                      <IconButton
                        onClick={() => handleDelete(bag._id, bag.tagId)}
                        size="small"
                        color="error"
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
