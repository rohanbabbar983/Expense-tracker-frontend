import React, { useEffect, useState } from 'react';
import api from '../api/client.js';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import toast from 'react-hot-toast';

export default function Categories() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');

  const load = async () => {
    const { data } = await api.get('/categories');
    setItems(data);
  };

  useEffect(() => { load(); }, []);

  const add = async () => {
    try {
      if (!name.trim()) return;
      await api.post('/categories', { name });
      setName('');
      toast.success('Category added');
      load();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed');
    }
  };
  const save = async (id, newName) => {
    try {
      await api.put(`/categories/${id}`, { name: newName });
      toast.success('Updated');
      load();
    } catch {
      toast.error('Update failed');
    }
  };
  const remove = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Categories</h1>
      <div className="bg-white rounded-xl p-4 shadow-sm flex gap-3">
        <Input label="New Category" value={name} onChange={e => setName(e.target.value)} />
        <div className="flex items-end pb-1"><Button onClick={add}>Add</Button></div>
      </div>

      <div className="bg-white rounded-xl p-2 shadow-sm divide-y">
        {items.map((c) => (
          <Row key={c.id} item={c} onSave={save} onDelete={remove} />
        ))}
        {items.length === 0 && <div className="p-4 text-center text-gray-500">No categories</div>}
      </div>
    </div>
  );
}

function Row({ item, onSave, onDelete }) {
  const [val, setVal] = useState(item.name);
  const dirty = val.trim() !== item.name;
  return (
    <div className="p-3 flex items-center gap-3">
      <input value={val} onChange={e => setVal(e.target.value)} className="flex-1 px-3 py-2 rounded-md border" />
      <Button onClick={() => onSave(item.id, val)} disabled={!dirty}>Save</Button>
      <Button className="bg-rose-600 hover:bg-rose-700" onClick={() => onDelete(item.id)}>Delete</Button>
    </div>
  );
}
