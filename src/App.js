import React, { useEffect, useState } from "react";
import "./App.css";

// backend API URL
const API_BASE = "http://localhost:5000/api/jobs";

function App() {
  const [jobs, setJobs] = useState([]);
  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [status, setStatus] = useState("Applied");
  const [dateApplied, setDateApplied] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  // for edit mode
  const [editingId, setEditingId] = useState(null);
  const isEditing = editingId !== null;

  // NEW: filter state
  const [filterStatus, setFilterStatus] = useState("All");

  // GET jobs
  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await fetch(API_BASE);
      const data = await res.json();
      setJobs(data);
    } catch (err) {
      console.error("Error fetching jobs:", err);
      alert("Failed to load jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // ADD or UPDATE job
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!company.trim() || !position.trim()) {
      alert("Company and Position are required");
      return;
    }

    const payload = {
      company,
      position,
      status,
      dateApplied: dateApplied || null,
      notes,
    };

    try {
      let res;
      if (isEditing) {
        res = await fetch(`${API_BASE}/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(API_BASE, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        throw new Error("Failed to save job");
      }

      const jobFromServer = await res.json();

      if (isEditing) {
        setJobs((prev) =>
          prev.map((j) => (j._id === editingId ? jobFromServer : j))
        );
      } else {
        setJobs((prev) => [jobFromServer, ...prev]);
      }

      resetForm();
    } catch (err) {
      console.error(err);
      alert("Error saving job");
    }
  };

  const resetForm = () => {
    setCompany("");
    setPosition("");
    setStatus("Applied");
    setDateApplied("");
    setNotes("");
    setEditingId(null);
  };

  // DELETE job
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Delete this job?");
    if (!confirmDelete) return;

    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete job");
      }

      setJobs((prev) => prev.filter((job) => job._id !== id));

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting job");
    }
  };

  // when user clicks Edit
  const handleEdit = (job) => {
    setEditingId(job._id);
    setCompany(job.company);
    setPosition(job.position);
    setStatus(job.status);
    setDateApplied(
      job.dateApplied ? job.dateApplied.substring(0, 10) : ""
    );
    setNotes(job.notes || "");
  };

  // NEW: filter logic
  const filteredJobs = jobs.filter((job) =>
    filterStatus === "All" ? true : job.status === filterStatus
  );

  return (
    <div className="app">
      <h1>Job Application Tracker</h1>

      <form className="job-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Company"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
        <input
          type="text"
          placeholder="Position"
          value={position}
          onChange={(e) => setPosition(e.target.value)}
        />

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>Applied</option>
          <option>Interview</option>
          <option>Rejected</option>
          <option>Selected</option>
        </select>

        <input
          type="date"
          value={dateApplied}
          onChange={(e) => setDateApplied(e.target.value)}
        />
        <input
          type="text"
          placeholder="Notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <button type="submit">{isEditing ? "Update Job" : "Add Job"}</button>
        {isEditing && (
          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      <div className="jobs-header">
        <h2>My Applications</h2>

        {/* NEW: filter dropdown */}
        <div className="filter-wrapper">
          <span>Filter:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">All</option>
            <option value="Applied">Applied</option>
            <option value="Interview">Interview</option>
            <option value="Rejected">Rejected</option>
            <option value="Selected">Selected</option>
          </select>
          <button type="button" onClick={fetchJobs}>
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <p>Loading jobs...</p>
      ) : filteredJobs.length === 0 ? (
        <p>No jobs found for this filter.</p>
      ) : (
        <table className="jobs-table">
          <thead>
            <tr>
              <th>Company</th>
              <th>Position</th>
              <th>Status</th>
              <th>Date Applied</th>
              <th>Notes</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredJobs.map((job) => (
              <tr key={job._id}>
                <td>{job.company}</td>
                <td>{job.position}</td>
                <td>{job.status}</td>
                <td>
                  {job.dateApplied
                    ? new Date(job.dateApplied).toLocaleDateString()
                    : "-"}
                </td>
                <td>
  <span className={`status-pill status-${job.status.toLowerCase()}`}>
    {job.status}
  </span>
</td>

                <td>
                  <button
                    type="button"
                    className="edit-btn"
                    onClick={() => handleEdit(job)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => handleDelete(job._id)}
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;
