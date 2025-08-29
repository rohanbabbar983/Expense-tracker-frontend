import React, { useCallback, useEffect, useRef, useState } from 'react';
import api from '../api/client.js';
import Select from '../components/ui/Select.jsx';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import Pagination from '../components/ui/Pagination.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useVirtualizer } from '@tanstack/react-virtual';
import { currency } from '../utils/format.js';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';
import Modal from '../components/ui/Modal.jsx';

export default function Transactions() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const readOnly = user?.role === 'read_only';

  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]); // for admin filter/target
  const [qs, setQs] = useState({ page: 1, limit: 20, type: '', categoryId: '', search: '', userId: '' });
  const [result, setResult] = useState({ items: [], page: 1, limit: 20, total: 0 });
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ amount: '', type: 'expense', categoryId: '', note: '', occurredAt: '', userId: '' });
  const [editId, setEditId] = useState(null);

  const fetchCategories = async () => {
    const { data } = await api.get('/categories');
    setCategories(data);
  };

  // Admin: load first page of users (increase limit if needed)
  const fetchUsers = async () => {
    if (!isAdmin) return;
    const { data } = await api.get('/users', { params: { page: 1, limit: 100 } });
    setUsers(data.items || []);
  };

  const buildParams = (q) => {
    const p = { page: q.page, limit: q.limit };
    if (q.type) p.type = q.type;
    if (q.categoryId) p.categoryId = q.categoryId;
    if (q.search && q.search.trim()) p.search = q.search.trim();
    if (isAdmin && q.userId) p.userId = q.userId;
    return p;
  };

  const fetchTxns = useCallback(async () => {
    setLoading(true);
    try {
      const params = buildParams(qs);
      const { data } = await api.get('/transactions', { params });
      setResult(data);
    } finally { setLoading(false); }
  }, [qs, isAdmin]);

  useEffect(() => { fetchCategories(); fetchUsers(); }, []); // load once
  useEffect(() => { fetchTxns(); }, [fetchTxns]);

  // Virtual list
  const parentRef = useRef(null);
  const rowVirtualizer = useVirtualizer({
    count: result.items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 64,
    overscan: 6
  });

  const onPage = (p) => setQs(s => ({ ...s, page: p }));

  const openCreate = () => {
    setEditId(null);
    setForm({
      amount: '',
      type: 'expense',
      categoryId: '',
      note: '',
      occurredAt: '',
      userId: isAdmin ? (qs.userId || '') : '' // default to selected user filter if any
    });
    setModalOpen(true);
  };

  const openEdit = (txn) => {
    setEditId(txn.id);
    setForm({
      amount: txn.amount,
      type: txn.type,
      categoryId: txn.categoryId || '',
      note: txn.note || '',
      occurredAt: dayjs(txn.occurredAt).format('YYYY-MM-DD'),
      userId: isAdmin ? (txn.user?.id || '') : '' // show who owns (admin only)
    });
    setModalOpen(true);
  };

  const saveTxn = async () => {
    try {
      const payload = {
        amount: Number(form.amount),
        type: form.type,
        note: form.note || undefined,
        occurredAt: form.occurredAt ? new Date(form.occurredAt).toISOString() : undefined,
        categoryId: form.categoryId || undefined
      };
      // Admin can target a user explicitly on CREATE
      if (!editId && isAdmin && form.userId) payload.userId = form.userId;

      if (editId) {
        // For update we don't change owner; backend enforces ownership/admin
        await api.put(`/transactions/${editId}`, payload);
        toast.success('Transaction updated');
      } else {
        await api.post('/transactions', payload);
        toast.success('Transaction created');
      }
      setModalOpen(false);
      fetchTxns();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Operation failed');
    }
  };

  const deleteTxn = async (id) => {
    if (!confirm('Delete this transaction?')) return;
    try {
      await api.delete(`/transactions/${id}`);
      toast.success('Deleted');
      fetchTxns();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Delete failed');
    }
  };

  const writeDisabled = readOnly; // admin & user can write; read_only cannot

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Transactions</h1>
          <p className="text-gray-600">
            {isAdmin ? 'View & manage transactions for any user' : 'Search and manage your transactions'}
          </p>
        </div>
        <Button onClick={openCreate} disabled={writeDisabled}>+ Add Transaction</Button>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm grid sm:grid-cols-2 md:grid-cols-7 gap-3">
        <Select label="Type" value={qs.type} onChange={e => setQs(s => ({ ...s, page: 1, type: e.target.value }))}>
          <option value="">All</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </Select>
        <Select label="Category" value={qs.categoryId} onChange={e => setQs(s => ({ ...s, page: 1, categoryId: e.target.value }))}>
          <option value="">All</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        {isAdmin && (
          <Select label="User" value={qs.userId} onChange={e => setQs(s => ({ ...s, page: 1, userId: e.target.value }))}>
            <option value="">All users</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name} — {u.email}</option>)}
          </Select>
        )}
        <Input label="Search" value={qs.search} onChange={e => setQs(s => ({ ...s, page: 1, search: e.target.value }))} placeholder="Note contains…" />
        <Input label="Limit" type="number" min={5} max={100} value={qs.limit} onChange={e => setQs(s => ({ ...s, page: 1, limit: Number(e.target.value) }))} />
      </div>

      <div ref={parentRef} className="bg-white rounded-xl shadow-sm overflow-auto" style={{ height: 520 }}>
        <div className="min-w-[880px]">
          <div className="grid grid-cols-7 gap-2 px-4 py-3 border-b text-sm font-semibold bg-gray-50">
            <div>Date</div>
            <div>Type</div>
            <div>Category</div>
            <div>Amount</div>
            <div>Note</div>
            {isAdmin && <div>User</div>}
            <div className="text-right">Actions</div>
          </div>

          <div style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative' }}>
            {rowVirtualizer.getVirtualItems().map(virtualRow => {
              const txn = result.items[virtualRow.index];
              return (
                <div
                  key={txn.id}
                  className="grid grid-cols-7 gap-2 px-4 py-3 border-b text-sm items-center"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${virtualRow.start}px)`
                  }}
                >
                  <div>{dayjs(txn.occurredAt).format('DD MMM YYYY')}</div>
                  <div className={txn.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}>{txn.type}</div>
                  <div>{txn.category?.name || '—'}</div>
                  <div className="font-medium">{currency(txn.amount)}</div>
                  <div className="truncate">{txn.note || '—'}</div>
                  {isAdmin && <div className="truncate">{txn.user?.name || '—'} <span className="text-gray-500">({txn.user?.email})</span></div>}
                  <div className="text-right space-x-2">
                    <Button className="!px-2 !py-1" disabled={writeDisabled} onClick={() => openEdit(txn)}>Edit</Button>
                    <Button className="!px-2 !py-1 bg-rose-600 hover:bg-rose-700" disabled={writeDisabled} onClick={() => deleteTxn(txn.id)}>Delete</Button>
                  </div>
                </div>
              );
            })}
          </div>

          {loading && <div className="p-4 text-center text-gray-500">Loading…</div>}
          {!loading && result.items.length === 0 && <div className="p-4 text-center text-gray-500">No transactions</div>}
        </div>
      </div>

      <Pagination page={result.page} limit={result.limit} total={result.total} onPage={(p) => setQs(s => ({ ...s, page: p }))} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Transaction' : 'Add Transaction'}>
        <div className="grid sm:grid-cols-2 gap-3">
          <Input label="Amount" type="number" value={form.amount} onChange={e => setForm(s => ({ ...s, amount: e.target.value }))} />
          <Select label="Type" value={form.type} onChange={e => setForm(s => ({ ...s, type: e.target.value }))}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </Select>
          <Select label="Category" value={form.categoryId} onChange={e => setForm(s => ({ ...s, categoryId: e.target.value }))}>
            <option value="">Uncategorized</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input label="Date" type="date" value={form.occurredAt} onChange={e => setForm(s => ({ ...s, occurredAt: e.target.value }))} />
          <div className="sm:col-span-2">
            <Input label="Note" value={form.note} onChange={e => setForm(s => ({ ...s, note: e.target.value }))} />
          </div>
          {isAdmin && (
            <Select label="User (owner)" value={form.userId} onChange={e => setForm(s => ({ ...s, userId: e.target.value }))}>
              <option value="">(me) — create under your own account</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name} — {u.email}</option>)}
            </Select>
          )}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button className="bg-gray-200 text-gray-800 hover:bg-gray-300" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={saveTxn} disabled={readOnly}>{editId ? 'Update' : 'Create'}</Button>
        </div>
      </Modal>
    </div>
  );
}
