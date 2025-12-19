import React from 'react';
import type { ExtensionWallet } from '../types/extension';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';

interface WalletCardProps {
  wallet: ExtensionWallet;
  isConnected: boolean;
  isConnecting: boolean;
  onConnect: () => void;
  isDisabled?: boolean;
}

export function WalletCard({ wallet, isConnected, isConnecting, onConnect, isDisabled }: WalletCardProps) {
  return (
    <Card className={`cursor-pointer transition-all hover:shadow-md ${isConnected ? 'ring-2 ring-green-500' : ''}`}>
      <CardContent className="p-6 text-center">
        <div className="text-4xl mb-4">{wallet.icon}</div>
        <h3 className="text-lg font-semibold mb-2">{wallet.name}</h3>
        <Button
          onClick={onConnect}
          disabled={isDisabled || isConnecting}
          className="w-full"
          variant={isConnected ? 'outline' : 'default'}
        >
          {isConnecting ? 'Connecting...' : isConnected ? 'Connected' : 'Connect'}
        </Button>
        {wallet.isInstalled() ? (
          <div className="text-xs text-green-600 mt-2">
            ✓ Extension detected
          </div>
        ) : (
          <div className="text-xs text-red-600 mt-2">
            ✗ Extension not installed
          </div>
        )}
      </CardContent>
    </Card>
  );
}