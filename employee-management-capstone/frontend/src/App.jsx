import { useEffect, useMemo, useState } from 'react';
import { Users, UserPlus, Search, Pencil, Trash2, X, BriefcaseBusiness, IndianRupee, Activity, RefreshCw } from 'lucide-react';

const emptyForm = { name: '', email: '', department: 'Engineering', role: '', salary: '', joiningDate: '' };
const money = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);

export default function App() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('All departments');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  async function loadEmployees() {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/employees');
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Could not load employees');
      setEmployees(data.data);
    } catch (err) { setError(`${err.message}. Check that the backend and database containers are running.`); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadEmployees(); }, []);

  const departments = useMemo(() => ['All departments', ...new Set(employees.map(e => e.department))], [employees]);
  const filtered = employees.filter(e => {
    const text = `${e.name} ${e.email} ${e.role} ${e.department}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (department === 'All departments' || e.department === department);
  });
  const averageSalary = employees.length ? employees.reduce((sum, e) => sum + Number(e.salary || 0), 0) / employees.length : 0;

  function openAdd() { setEditing(null); setForm(emptyForm); setModalOpen(true); }
  function openEdit(employee) {
    setEditing(employee._id);
    setForm({ name: employee.name, email: employee.email, department: employee.department, role: employee.role, salary: String(employee.salary), joiningDate: employee.joiningDate?.slice(0, 10) || '' });
    setModalOpen(true);
  }
  async function saveEmployee(event) {
    event.preventDefault(); setSaving(true); setError('');
    try {
      const url = editing ? `/api/employees/${editing}` : '/api/employees';
      const response = await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, salary: Number(form.salary) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to save employee');
      setModalOpen(false); await loadEmployees();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  async function deleteEmployee(employee) {
    if (!window.confirm(`Delete ${employee.name}? This cannot be undone.`)) return;
    try {
      const response = await fetch(`/api/employees/${employee._id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to delete employee');
      await loadEmployees();
    } catch (err) { setError(err.message); }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand-mark"><Users size={22}/></div><div className="brand-name">People<span>Desk</span></div>
      <div className="side-label">WORKSPACE</div><div className="nav-item active"><Users size={18}/> Employees</div>
      <div className="sidebar-bottom"><div className="avatar">HR</div><div><strong>HR Admin</strong><small>Administrator</small></div></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div><div className="eyebrow">WORKSPACE / PEOPLE</div><h1>Employees</h1></div><button className="primary-btn" onClick={openAdd}><UserPlus size={17}/> Add employee</button></header>
      <section className="intro"><div><h2>Team overview</h2><p>Manage your people, all in one place.</p></div><button className="icon-btn" title="Refresh employees" onClick={loadEmployees}><RefreshCw size={17}/></button></section>
      <section className="stats-grid">
        <div className="stat-card"><div className="stat-icon purple"><Users size={19}/></div><div className="stat-label">TOTAL EMPLOYEES</div><div className="stat-value">{employees.length}</div><div className="stat-note">People in your workspace</div></div>
        <div className="stat-card"><div className="stat-icon blue"><BriefcaseBusiness size={19}/></div><div className="stat-label">DEPARTMENTS</div><div className="stat-value">{Math.max(0, departments.length - 1)}</div><div className="stat-note">Active departments</div></div>
        <div className="stat-card"><div className="stat-icon green"><IndianRupee size={19}/></div><div className="stat-label">AVERAGE SALARY</div><div className="stat-value salary-value">{money(averageSalary)}</div><div className="stat-note">Average annual salary</div></div>
      </section>
      {error && <div className="error-banner" role="alert">{error}<button onClick={() => setError('')}><X size={16}/></button></div>}
      <section className="directory-card">
        <div className="directory-heading"><div><h2>Employee directory</h2><p>View and manage employee information</p></div><span className="count-pill">{filtered.length} records</span></div>
        <div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search employees..." /></div><select value={department} onChange={e => setDepartment(e.target.value)} aria-label="Filter by department">{departments.map(d => <option key={d}>{d}</option>)}</select></div>
        <div className="table-wrap"><table><thead><tr><th>EMPLOYEE</th><th>DEPARTMENT</th><th>ROLE</th><th>ANNUAL SALARY</th><th>JOINING DATE</th><th>ACTIONS</th></tr></thead><tbody>
          {loading ? <tr><td colSpan="6" className="empty-state">Loading employees...</td></tr> : filtered.length === 0 ? <tr><td colSpan="6" className="empty-state">{employees.length ? 'No employees match your search.' : 'No employees yet. Add your first employee to get started.'}</td></tr> : filtered.map(employee => <tr key={employee._id}><td><div className="person-cell"><div className="person-avatar">{employee.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}</div><div><strong>{employee.name}</strong><small>{employee.email}</small></div></div></td><td><span className="department-tag">{employee.department}</span></td><td>{employee.role}</td><td className="salary-cell">{money(employee.salary)}</td><td>{employee.joiningDate ? new Date(employee.joiningDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—'}</td><td><div className="actions"><button className="icon-btn" title="Edit employee" onClick={() => openEdit(employee)}><Pencil size={16}/></button><button className="icon-btn danger" title="Delete employee" onClick={() => deleteEmployee(employee)}><Trash2 size={16}/></button></div></td></tr>)}
        </tbody></table></div>
        <div className="table-footer"><span>Showing {filtered.length} of {employees.length} employees</span><span className="live-status"><Activity size={14}/> Connected to API</span></div>
      </section>
      <footer>PeopleDesk <span>•</span> Employee Management System <span>•</span> Docker + AWS Capstone</footer>
    </main>
    {modalOpen && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setModalOpen(false)}><div className="modal"><div className="modal-header"><div><h2>{editing ? 'Edit employee' : 'Add employee'}</h2><p>Enter the employee details below.</p></div><button className="icon-btn" onClick={() => setModalOpen(false)}><X size={19}/></button></div><form onSubmit={saveEmployee} className="employee-form">
      <label>Full name<input required minLength="2" maxLength="80" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. Priya Sharma"/></label>
      <label>Email address<input required type="email" maxLength="120" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="priya@company.com"/></label>
      <div className="form-row"><label>Department<select value={form.department} onChange={e => setForm({...form, department: e.target.value})}>{['Engineering', 'Human Resources', 'Finance', 'Marketing', 'Sales', 'Operations', 'Design'].map(d => <option key={d}>{d}</option>)}</select></label><label>Job title<input required maxLength="80" value={form.role} onChange={e => setForm({...form, role: e.target.value})} placeholder="e.g. Software Engineer"/></label></div>
      <div className="form-row"><label>Annual salary (INR)<input required type="number" min="0" max="100000000" value={form.salary} onChange={e => setForm({...form, salary: e.target.value})} placeholder="e.g. 600000"/></label><label>Joining date<input type="date" required value={form.joiningDate} onChange={e => setForm({...form, joiningDate: e.target.value})}/></label></div>
      <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setModalOpen(false)}>Cancel</button><button type="submit" className="primary-btn" disabled={saving}>{saving ? 'Saving...' : editing ? 'Save changes' : 'Add employee'}</button></div>
    </form></div></div>}
  </div>;
}
