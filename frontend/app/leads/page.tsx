'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

type Lead = {
  _id: string;
  name: string;
  email?: string;
  company?: string;
  status: string;
  value?: number;
};

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', email: '', company: '', status: 'NEW', value: '' });
  const [formError, setFormError] = useState('');

  const limit = 5;

  const fetchLeads = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(statusFilter && { status: statusFilter }),
        ...(search && { q: search }),
      });
      const res = await fetch(`/api/leads?${params}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setLeads(data.data);
      setTotal(data.total);
    } catch (err) {
      setError('Error loading leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [page, statusFilter, search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError('Name is required');
      return;
    }
    setFormError('');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, value: form.value ? Number(form.value) : undefined }),
      });
      if (!res.ok) throw new Error();
      setForm({ name: '', email: '', company: '', status: 'NEW', value: '' });
      fetchLeads();
    } catch {
      setFormError('Create error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete?')) return;
    try {
      await fetch(`/api/leads/${id}`, { method: 'DELETE' });
      fetchLeads();
    } catch {
      alert('Delete error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Lead Tracker</h1>

      {/* Create form */}
      <div className="bg-white p-4 rounded shadow mb-6">
        <h2 className="text-lg font-semibold mb-2">New Lead</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <input placeholder="Name *" className="border p-2 rounded" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
          <input placeholder="Email" className="border p-2 rounded" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          <input placeholder="Company" className="border p-2 rounded" value={form.company} onChange={e => setForm({...form, company: e.target.value})} />
          <select className="border p-2 rounded" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
            <option value="NEW">NEW</option><option value="CONTACTED">CONTACTED</option><option value="IN_PROGRESS">IN_PROGRESS</option><option value="WON">WON</option><option value="LOST">LOST</option>
          </select>
          <input placeholder="Value" type="number" className="border p-2 rounded" value={form.value} onChange={e => setForm({...form, value: e.target.value})} />
          <button type="submit" className="bg-blue-600 text-white p-2 rounded">Create</button>
        </form>
        {formError && <p className="text-red-500 mt-1">{formError}</p>}
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4">
        <input placeholder="Search (name/email/company)" className="border p-2 rounded flex-1" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        <select className="border p-2 rounded" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="NEW">NEW</option><option value="CONTACTED">CONTACTED</option><option value="IN_PROGRESS">IN_PROGRESS</option><option value="WON">WON</option><option value="LOST">LOST</option>
        </select>
      </div>

      {/* Leads table */}
      {loading && <p>Loading...</p>}
      {error && <p className="text-red-500">{error}</p>}
      {!loading && !error && leads.length === 0 && <p>No leads</p>}
      {!loading && !error && leads.length > 0 && (
        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-200">
              <tr><th className="p-2 text-left">Name</th><th>Email</th><th>Company</th><th>Status</th><th>Value</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {leads.map(lead => (
                <tr key={lead._id} className="border-t">
                  <td className="p-2"><Link href={`/leads/${lead._id}`} className="text-blue-600 underline">{lead.name}</Link></td>
                  <td>{lead.email || '-'}</td>
                  <td>{lead.company || '-'}</td>
                  <td>{lead.status}</td>
                  <td>{lead.value || '-'}</td>
                  <td><button onClick={() => handleDelete(lead._id)} className="text-red-600">Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {total > limit && (
        <div className="flex justify-center gap-2 mt-4">
          {Array.from({ length: Math.ceil(total / limit) }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)} className={`px-3 py-1 border rounded ${p === page ? 'bg-blue-600 text-white' : ''}`}>{p}</button>
          ))}
        </div>
      )}
    </div>
  );
}