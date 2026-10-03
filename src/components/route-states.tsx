import React from 'react';
import { Link } from '@tanstack/react-router';

// Ported from app/not-found.tsx and app/error.tsx. Both render inside the root
// layout, so the header and footer stay put.

export function NotFound() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex items-center gap-6">
        <div className="text-lg font-medium text-black font-sans whitespace-nowrap">
          404
        </div>
        <div className="border-l border-gray-300 h-6"></div>
        <div className="text-sm text-gray-700 font-sans max-w-lg">
          This page could not be found.{' '}
          <Link to="/" className="underline underline-offset-2">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ErrorMessage({ error }: { error: unknown }) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex items-center gap-6">
        <div className="text-lg font-medium text-black font-sans whitespace-nowrap">
          Something went wrong
        </div>
        <div className="border-l border-gray-300 h-6"></div>
        <div className="text-sm text-gray-700 font-sans max-w-lg">
          {error instanceof Error ? error.message : String(error)}
        </div>
      </div>
    </div>
  );
}
