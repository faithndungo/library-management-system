import React from 'react';

export default function SkeletonCard() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <div className="book-card-top">
        <div className="skeleton-shimmer skeleton-badge" />
        <div className="skeleton-shimmer skeleton-badge-sm" />
      </div>

      <div className="book-card-body">
        <div className="skeleton-shimmer skeleton-title" />
        <div className="skeleton-shimmer skeleton-subtitle" />
        <div className="skeleton-shimmer skeleton-meta" />
      </div>

      <div className="book-card-footer">
        <div className="skeleton-shimmer skeleton-btn" />
      </div>
    </div>
  );
}
