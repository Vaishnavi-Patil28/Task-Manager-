import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE_URL = 'http://localhost:8000';

function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'pending', 'in_progress', 'done'
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [stats, setStats] = useState({ total: 0, pending: 0, in_progress: 0, done: 0 });
  const [loading, setLoading] = useState(false);

  // Fetch tasks with filter
  const fetchTasks = async (statusFilter) => {
    setLoading(true);
    setError(null);
    let url = `${API_BASE_URL}/api/tasks/`;
    if (statusFilter && statusFilter !== 'all') {
      url += `?status=${statusFilter}`;
    }

    try {
      const response = await fetch(url);
      if (!response.ok) {
        const errorData = await response.json();
        // If it's a validation error list or object, extract a clear message
        let errorMsg = 'Failed to fetch tasks.';
        if (Array.isArray(errorData)) {
          errorMsg = errorData.join(' ');
        } else if (typeof errorData === 'object') {
          errorMsg = Object.entries(errorData)
            .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`)
            .join(' | ');
        }
        throw new Error(errorMsg);
      }
      const data = await response.json();
      setTasks(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error connecting to the backend.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch overall statistics
  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/tasks/`);
      if (response.ok) {
        const data = await response.json();
        const counts = { total: data.length, pending: 0, in_progress: 0, done: 0 };
        data.forEach((t) => {
          if (t.status === 'pending') counts.pending++;
          else if (t.status === 'in_progress') counts.in_progress++;
          else if (t.status === 'done') counts.done++;
        });
        setStats(counts);
      }
    } catch (err) {
      console.error('Error fetching statistics:', err);
    }
  };

  useEffect(() => {
    fetchTasks(filter);
    fetchStats();
  }, [filter]);

  // Handle task creation
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim()) {
      setError('Title must not be empty.');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/tasks/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        let errorMsg = 'Failed to create task.';
        if (errorData.title) {
          errorMsg = `Title error: ${errorData.title.join(', ')}`;
        } else if (errorData.status) {
          errorMsg = `Status error: ${errorData.status.join(', ')}`;
        } else if (errorData.detail) {
          errorMsg = errorData.detail;
        } else if (typeof errorData === 'object') {
          errorMsg = Object.entries(errorData)
            .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`)
            .join(' | ');
        }
        throw new Error(errorMsg);
      }

      setTitle('');
      setDescription('');
      setSuccess('Task created successfully!');
      setTimeout(() => setSuccess(null), 3000);

      // Refresh list and statistics
      fetchTasks(filter);
      fetchStats();
    } catch (err) {
      setError(err.message);
    }
  };

  // Handle status update immediately on change
  const handleStatusChange = async (taskId, newStatus) => {
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/tasks/${taskId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        let errorMsg = 'Failed to update status.';
        if (errorData.status) {
          errorMsg = `Status error: ${errorData.status.join(', ')}`;
        } else if (errorData.detail) {
          errorMsg = errorData.detail;
        }
        throw new Error(errorMsg);
      }

      // Refresh list and statistics
      fetchTasks(filter);
      fetchStats();
    } catch (err) {
      setError(err.message);
    }
  };

  // Helper to format date
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="app-container">
      {/* Background glow effects */}
      <div className="glow-sphere main-glow"></div>
      <div className="glow-sphere secondary-glow"></div>

      <header className="app-header">
        <div className="header-logo">
          <div className="logo-icon">✓</div>
          <h1>TaskFlow</h1>
        </div>
        <p className="header-subtitle">Manage your daily tasks with a beautiful, high-performance workspace.</p>
      </header>

      {/* Dashboard Stats */}
      <section className="stats-grid">
        <div className="stat-card total">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card pending">
          <div className="stat-value">{stats.pending}</div>
          <div className="stat-label">Pending</div>
          <div className="status-indicator pending-dot"></div>
        </div>
        <div className="stat-card progress">
          <div className="stat-value">{stats.in_progress}</div>
          <div className="stat-label">In Progress</div>
          <div className="status-indicator progress-dot"></div>
        </div>
        <div className="stat-card done">
          <div className="stat-value">{stats.done}</div>
          <div className="stat-label">Completed</div>
          <div className="status-indicator done-dot"></div>
        </div>
      </section>

      <main className="main-content">
        {/* Create Task Section */}
        <section className="task-form-panel">
          <h2 className="section-title">Create a New Task</h2>
          
          <form onSubmit={handleSubmit} className="task-form">
            <div className="form-group">
              <label htmlFor="task-title">Task Title <span className="required">*</span></label>
              <input
                id="task-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a descriptive task title..."
                className={error && !title ? 'input-error' : ''}
              />
            </div>

            <div className="form-group">
              <label htmlFor="task-desc">Description</label>
              <textarea
                id="task-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add optional task details or notes..."
                rows="4"
              ></textarea>
            </div>

            <button type="submit" className="submit-btn">
              Create Task
            </button>
          </form>

          {/* Feedback Banners */}
          {error && (
            <div className="banner error-banner">
              <span className="banner-icon">⚠</span>
              <div className="banner-text">{error}</div>
            </div>
          )}

          {success && (
            <div className="banner success-banner">
              <span className="banner-icon">✓</span>
              <div className="banner-text">{success}</div>
            </div>
          )}
        </section>

        {/* Task View / Filter / List Section */}
        <section className="task-list-panel">
          <div className="list-header">
            <h2 className="section-title">Tasks Workspace</h2>
            
            {/* Filter Dropdown */}
            <div className="filter-container">
              <label htmlFor="status-filter" className="filter-label">Filter:</label>
              <select
                id="status-filter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Tasks</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Completed</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="loader-container">
              <div className="spinner"></div>
              <p>Loading tasks...</p>
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📂</div>
              <h3>No tasks found</h3>
              <p>{filter === 'all' ? 'Get started by creating your very first task above!' : `No tasks match the "${filter.replace('_', ' ')}" status filter.`}</p>
            </div>
          ) : (
            <div className="tasks-grid">
              {tasks.map((task) => (
                <div key={task.id} className={`task-card ${task.status}`}>
                  <div className="task-card-header">
                    <span className={`status-badge ${task.status}`}>
                      {task.status === 'in_progress' ? 'In Progress' : task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                    </span>
                    <span className="task-date">{formatDate(task.created_at)}</span>
                  </div>

                  <h3 className="task-title">{task.title}</h3>
                  
                  {task.description ? (
                    <p className="task-description">{task.description}</p>
                  ) : (
                    <p className="task-description empty-desc">No description provided.</p>
                  )}

                  <div className="task-card-footer">
                    <label htmlFor={`status-select-${task.id}`} className="dropdown-label">Update Status:</label>
                    <select
                      id={`status-select-${task.id}`}
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value)}
                      className="status-dropdown"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="done">Completed</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="app-footer">
        <p>© 2026 TaskFlow Manager | Built using Django, Django REST Framework, and React.</p>
      </footer>
    </div>
  );
}

export default App;
