import React, { useEffect, useState } from 'react';
import api from '../api/client.js';
import Pagination from '../components/ui/Pagination.jsx';

export default function Users() {
  const [data, setData] = useState({ items: [], page: 1, limit: 20, total: 0 });
  const [qs, setQs] = useState({ page: 1, limit: 20 });

  const load = async () => {
    const { data } = await api.get('/users', { params: qs });
    setData(data);
  };

  useEffect(() => { load(); }, [qs]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Users</h1>
      <div className="bg-white rounded-xl shadow-sm overflow-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-gray-50">
            <tr>
              <Th>Email</Th><Th>Name</Th><Th>Role</Th><Th>Created</Th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {data.items.map(u => (
              <tr key={u.id} className="hover:bg-gray-50">
                <Td>{u.email}</Td>
                <Td>{u.name}</Td>
                <Td><span className="px-2 py-1 rounded bg-gray-100">{u.role}</span></Td>
                <Td>{new Date(u.createdAt).toLocaleString()}</Td>
              </tr>
            ))}
            {data.items.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-gray-500">No users</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={data.page} limit={data.limit} total={data.total} onPage={(p) => setQs(s => ({ ...s, page: p }))} />
    </div>
  );
}

const Th = (p) => <th {...p} className="text-left p-3 font-semibold" />;
const Td = (p) => <td {...p} className="p-3" />;
