'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type Lead = {
  _id: string;
  name: string;
  email?: string;
  company?: string;
  status: string;
  value?: number;
  notes?: string;
};

type Comment = { _id: string; text: string; createdAt: string };

export default function LeadDetailPage({ params }: { params: { id: string } }) {
  const [lead, setLead] = useState<Lead | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', company: '', status: '', value: '', notes: '' });
  const router = useRouter();

  const fetchLead = async () => {
    try {
      const res = await fetch(`/api/leads/${params.id}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setLead(data);
      setForm({ name: data.name, email: data.email || '', company: data.company || '', status: data.status, value: data.value || '', notes: data.notes || '' });
    } catch {
      setError('Lead not found');
    }
  };

  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/leads/${params.id}/comments`);
      if (res.ok) setComments(await res.json());
    } catch {}
  };

  useEffect(() => {
    Promise.all([fetchLead(), fetchComments()]).finally(() => setLoading(false));
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/leads/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, value: form.value ? Number(form.value) : undefined }),
      });
      if (!res.ok) throw new Error();
      setEditMode(false);
      fetchLead();
    } catch {
      alert('Update error');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete lead?')) return;
    await fetch(`/api/leads/${params.id}`, { method: 'DELETE' });
    router.push('/leads');
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const res = await fetch(`/api/leads/${params.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: commentText }),
      });
      if (res.ok) {
        setCommentText('');
        fetchComments();
      }
    } catch {}
  };

  if (loading) return <div className="p-4">Loading...</div>;
  if (error) return <div className="p-4 text-red-500">{error}</div>;
  if (!lead) return null;

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="bg-white p-4 rounded shadow mb-4">
        {!editMode ? (
          <>
            <h1 className="text-2xl font-bold">{lead.name}</h1>
            <p>Email: {lead.email || '-'}</p><p>Company: {lead.company || '-'}</p><p>Status: {lead.status}</p><p>Value: {lead.value || '-'}</p><p>Notes: {lead.notes || '-'}</p>
            <div className="flex gap-2 mt-2">
              <button onClick={() => setEditMode(true)} className="bg-yellow-500 text-white px-3 py-1 rounded">Edit</button>
              <button onClick={handleDelete} className="bg-red-600 text-white px-3 py-1 rounded">Delete</button>
              <button onClick={() => router.push('/leads')} className="bg-gray-500 text-white px-3 py-1 rounded">Back</button>
            </div>
          </>
        ) : (
          <form onSubmit={handleUpdate} className="space-y-2">
            <input className="border p-2 w-full" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Name *" required />
            <input className="border p-2 w-full" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Email" />
            <input className="border p-2 w-full" value={form.company} onChange={e => setForm({...form, company: e.target.value})} placeholder="Company" />
            <select className="border p-2 w-full" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
              <option value="NEW">NEW</option><option value="CONTACTED">CONTACTED</option><option value="IN_PROGRESS">IN_PROGRESS</option><option value="WON">WON</option><option value="LOST">LOST</option>
            </select>
            <input className="border p-2 w-full" type="number" value={form.value} onChange={e => setForm({...form, value: e.target.value})} placeholder="Value" />
            <textarea className="border p-2 w-full" rows={3} value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} placeholder="Notes"></textarea>
            <div className="flex gap-2"><button type="submit" className="bg-green-600 text-white px-3 py-1 rounded">Save</button><button type="button" onClick={() => setEditMode(false)} className="bg-gray-500 text-white px-3 py-1 rounded">Cancel</button></div>
          </form>
        )}
      </div>

      {/* Comments */}
      <div className="bg-white p-4 rounded shadow">
        <h2 className="text-xl font-semibold mb-2">Comments</h2>
        <form onSubmit={handleAddComment} className="flex gap-2 mb-4">
          <input className="border p-2 flex-1" placeholder="New comment..." value={commentText} onChange={e => setCommentText(e.target.value)} />
          <button type="submit" className="bg-blue-600 text-white px-3 rounded">Add</button>
        </form>
        {comments.length === 0 && <p className="text-gray-500">No comments</p>}
        <ul className="space-y-2">
          {comments.map(c => <li key={c._id} className="border-l-4 border-blue-400 pl-2"><p>{c.text}</p><p className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleString()}</p></li>)}
        </ul>
      </div>
    </div>
  );
}