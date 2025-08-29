import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Legend } from 'recharts';
import dayjs from 'dayjs';

export default function LineChartCard({ title, data }) {
  // data format: [{ month, income, expense }]
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm">
      <h3 className="font-semibold mb-3">{title}</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" tickFormatter={v => dayjs(v).format('MMM')} />
            <YAxis />
            <Tooltip labelFormatter={v => dayjs(v).format('MMM YYYY')} />
            <Legend />
            <Line type="monotone" dataKey="income" stroke="#22c55e" dot={false} />
            <Line type="monotone" dataKey="expense" stroke="#ef4444" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
