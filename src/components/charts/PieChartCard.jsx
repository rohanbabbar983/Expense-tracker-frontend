import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = ['#2563eb','#fb7185','#22c55e','#f59e0b','#8b5cf6','#14b8a6','#ef4444','#0ea5e9'];

export default function PieChartCard({ title, data = [], nameKey = 'name', dataKey = 'total' }) {
  // Ensure numeric values
  const safeData = (Array.isArray(data) ? data : []).map(d => ({
    ...d,
    [dataKey]: Number(d?.[dataKey] ?? 0)
  }));

  const totalSum = safeData.reduce((s, d) => s + (d[dataKey] || 0), 0);

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm">
      <h3 className="font-semibold text-black mb-3">{title}</h3>
      <div className="h-72">
        {totalSum <= 0 ? (
          <div className="h-full grid place-items-center text-gray-500">No data</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={safeData}
                nameKey={nameKey}
                dataKey={dataKey}
                innerRadius={50}
                outerRadius={100}
                label
              >
                {safeData.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
