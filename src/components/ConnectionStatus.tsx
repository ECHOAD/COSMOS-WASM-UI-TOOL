import React, { useEffect, useState } from 'react';
import { useNodeClient } from '../hooks/useNodeClient';
import type { ConnectionStatus } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export function ConnectionStatus() {
  const { checkConnection, connectionStatus } = useNodeClient();
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');

  useEffect(() => {
    // Check connection on mount and when connection status changes
    const checkStatus = async () => {
      const newStatus = await checkConnection();
      setStatus(newStatus);
    };

    checkStatus();
    
    // Set up periodic connection checks
    const interval = setInterval(checkStatus, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [checkConnection]);

  const getStatusColor = () => {
    switch (status) {
      case 'connected':
        return 'bg-green-500';
      case 'connecting':
        return 'bg-yellow-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'connected':
        return 'Connected';
      case 'connecting':
        return 'Connecting...';
      case 'error':
        return 'Error';
      default:
        return 'Disconnected';
    }
  };

  return (
    <Card className={'flex justify-center items-center gap-2'}>
      <CardHeader >
        <CardTitle className="text-sm">Node Status</CardTitle>
      </CardHeader>
      <CardContent className="p-2">
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${getStatusColor()}`} />
          <span className="text-sm">{getStatusText()}</span>
        </div>
      </CardContent>
    </Card>
  );
}