import React, { useEffect } from 'react';
import { useToast } from '../hooks/useToast';
import { Button } from './ui/button';
import { Card } from './ui/card';

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  const getToastIcon = (type: string) => {
    switch (type) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
      default:
        return 'ℹ️';
    }
  };

  const getToastColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'border-green-200 bg-green-50 text-green-800';
      case 'error':
        return 'border-red-200 bg-red-50 text-red-800';
      case 'warning':
        return 'border-yellow-200 bg-yellow-50 text-yellow-800';
      case 'info':
      default:
        return 'border-blue-200 bg-blue-50 text-blue-800';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {toasts.map((toast) => (
        <Card
          key={toast.id}
          className={`p-4 shadow-lg border ${getToastColor(toast.type)}`}
        >
          <div className="flex items-start space-x-3">
            <div className="text-lg flex-shrink-0">
              {getToastIcon(toast.type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm">{toast.title}</div>
              {toast.message && (
                <div className="text-sm mt-1 opacity-90">{toast.message}</div>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeToast(toast.id)}
              className="h-6 w-6 p-0 flex-shrink-0"
            >
              ×
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}