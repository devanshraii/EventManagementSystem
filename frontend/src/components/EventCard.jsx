import React from 'react';
import dayjs from 'dayjs';

export default function EventCard({
  e,
  onView,
  onRegister,
  onCancel,
  isCreator,
  actionLoading = false,
}) {
  const spots = Math.max(0, (e.max_capacity || 0) - (e.registration_count || 0));
  const isFull = spots <= 0;
  const isPast = new Date(e.date_time) < new Date();

  const registerDisabled = Boolean(isCreator || isFull || isPast || actionLoading);

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition transform hover:-translate-y-1 p-5 flex flex-col justify-between">
      {/* Title + creator badge */}
      <div className="flex items-center gap-2 mb-2">
        <h3 className="text-lg font-bold text-slate-800 truncate">{e.title}</h3>
        {isCreator && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
            You created
          </span>
        )}
      </div>

      
      <p className="text-sm text-slate-600 line-clamp-2 mb-3">{e.description}</p>

      {/* Event details */}
      <div className="text-sm text-slate-500 space-y-1 mb-4">
        <div>{dayjs(e.date_time).format('MMM D, YYYY h:mm A')}</div>
        <div>{e.location || 'Online / TBA'}</div>
        <div className="text-xs text-slate-400">Capacity: {e.max_capacity}</div>
      </div>

      {/* Spots left or event status */}
      <div className="mb-3">
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            isPast
              ? 'bg-gray-200 text-gray-600'
              : isFull
              ? 'bg-red-100 text-red-700'
              : 'bg-green-100 text-green-700'
          }`}
        >
          {isPast ? 'Event passed' : isFull ? 'Full' : `${spots} spots left`}
        </span>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 mt-auto">
        <button
          onClick={() => onView && onView(e.id)}
          className="flex-1 px-3 py-2 border rounded-lg text-sm font-medium hover:bg-slate-50 transition"
          aria-label={`View ${e.title}`}
        >
          View
        </button>

        {onRegister && (
          <button
            onClick={() => onRegister && onRegister(e.id)}
            disabled={registerDisabled}
            className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium shadow transition ${
              registerDisabled
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
            aria-disabled={registerDisabled}
          >
            {actionLoading ? (
              <svg
                className="w-4 h-4 animate-spin inline-block mr-1"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 0116 0"
                />
              </svg>
            ) : null}
            {isPast ? 'Past' : isFull ? 'Full' : 'Register'}
          </button>
        )}

        {onCancel && (
          <button
            onClick={() => onCancel && onCancel(e.id)}
            className="flex-1 px-3 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
