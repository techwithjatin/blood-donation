import React from 'react';
import { AlertCircle, CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const Alert = ({ type = 'error', message, onClose }) => {
  if (!message) return null;

  const variants = {
    error: {
      container: 'bg-red-50/90 border-red-200 text-red-900',
      iconWrap: 'bg-red-100 text-brand-500',
      Icon: AlertCircle,
    },
    success: {
      container: 'bg-emerald-50/90 border-emerald-200 text-emerald-900',
      iconWrap: 'bg-emerald-100 text-emerald-600',
      Icon: CheckCircle2,
    },
    warning: {
      container: 'bg-amber-50/90 border-amber-200 text-amber-900',
      iconWrap: 'bg-amber-100 text-amber-600',
      Icon: AlertTriangle,
    },
    info: {
      container: 'bg-sky-50/90 border-sky-200 text-sky-900',
      iconWrap: 'bg-sky-100 text-sky-600',
      Icon: Info,
    },
  };

  const { container, iconWrap, Icon } = variants[type] || variants.error;

  return (
    <div
      role="alert"
      className={`p-3.5 rounded-xl border text-sm flex items-start justify-between gap-3 mb-5 shadow-soft animate-fade-in-up ${container}`}
    >
      <div className="flex items-start gap-3">
        <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${iconWrap}`}>
          <Icon className="w-4 h-4" />
        </span>
        <span className="font-medium leading-relaxed pt-0.5">{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-black/5 transition shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default Alert;
