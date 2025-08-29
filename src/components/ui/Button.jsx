import React from 'react';
import clsx from 'clsx';

export default function Button({ children, className, disabled, ...props }) {
  return (
    <button
      {...props}
      disabled={disabled}
      className={clsx(
        'px-4 py-2 rounded-md bg-brand-600 text-black border hover:bg-brand-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm',
        className
      )}
    >
      {children}
    </button>
  );
}
