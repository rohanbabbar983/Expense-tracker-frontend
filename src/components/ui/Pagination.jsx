import React from 'react';
import Button from './Button.jsx';

export default function Pagination({ page, limit, total, onPage }) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return (
    <div className="flex items-center justify-between text-sm">
      <div>Page {page} of {totalPages} • {total} items</div>
      <div className="space-x-2">
        <Button disabled={page <= 1} onClick={() => onPage(page - 1)}>Prev</Button>
        <Button disabled={page >= totalPages} onClick={() => onPage(page + 1)}>Next</Button>
      </div>
    </div>
  );
}
