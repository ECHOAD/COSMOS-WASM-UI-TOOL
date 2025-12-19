import React, { useState } from 'react';
import type { NavigationTab } from '../types';
import { useChainProfile } from '../hooks/useChainProfile';
import { useWallet } from '../hooks/useWallet.tsx';
import { useExtensionWallet } from '../hooks/useExtensionWallet.tsx';
import { ChainSelector } from './ChainSelector';
import { ConnectionStatus } from './ConnectionStatus';
import { WalletScreen } from './WalletScreen';
import { ArtifactsScreen } from './ArtifactsScreen';
import { ContractsScreen } from './ContractsScreen';
import { SettingsScreen } from './SettingsScreen';
import { ToastContainer } from './ToastContainer';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export function AppContent() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('wallet');
  const { activeChain } = useChainProfile();
  const { wallet } = useWallet();
  const { isConnected: isExtensionConnected, address: extensionAddress } = useExtensionWallet();

  const activeWalletAddress = isExtensionConnected ? extensionAddress : wallet?.address;

  const navigationItems: { id: NavigationTab; label: string; icon: string }[] = [
    { id: 'wallet', label: 'Wallet', icon: '👛' },
    { id: 'artifacts', label: 'Artifacts', icon: '📦' },
    { id: 'contracts', label: 'Contracts', icon: '📄' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'wallet':
        return <WalletScreen />;
      case 'artifacts':
        return <ArtifactsScreen />;
      case 'contracts':
        return <ContractsScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <WalletScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo and Chain Info */}
            <div className="flex items-center space-x-4">
              {activeChain.logoUrl && (
                <img 
                  src={activeChain.logoUrl} 
                  alt={activeChain.displayName}
                  className="h-8 w-8 rounded"
                />
              )}
              <div>
                <h1 className="text-xl font-bold">{activeChain.displayName}</h1>
                <p className="text-sm text-muted-foreground">WASM Control Panel</p>
              </div>
            </div>

            {/* Chain Selector and Connection Status */}
            <div className="flex items-center space-x-4">
              <ChainSelector />
              <ConnectionStatus />
              {activeWalletAddress && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Wallet:</span>{' '}
                  <span className="font-mono">
                    {activeWalletAddress.substring(0, 10)}...{activeWalletAddress.substring(activeWalletAddress.length - 6)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Sidebar Navigation */}
          <aside className="w-64">
            <Card>
              <CardHeader>
                <CardTitle>Navigation</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <nav className="space-y-1">
                  {navigationItems.map((item) => (
                    <Button
                      key={item.id}
                      variant={activeTab === item.id ? 'default' : 'ghost'}
                      className="w-full justify-start"
                      onClick={() => setActiveTab(item.id)}
                    >
                      <span className="mr-2">{item.icon}</span>
                      {item.label}
                    </Button>
                  ))}
                </nav>
              </CardContent>
            </Card>

            {/* Chain Info Card */}
            <Card className="mt-4">
              <CardHeader>
                <CardTitle>Chain Info</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Chain ID:</span>
                    <div className="font-mono text-muted-foreground">{activeChain.id}</div>
                  </div>
                  <div>
                    <span className="font-medium">Prefix:</span>
                    <div className="font-mono text-muted-foreground">{activeChain.bech32Prefix}</div>
                  </div>
                  <div>
                    <span className="font-medium">Denom:</span>
                    <div className="font-mono text-muted-foreground">{activeChain.coinDenom}</div>
                  </div>
                  <div>
                    <span className="font-medium">Signing:</span>
                    <div className="font-mono text-muted-foreground">{activeChain.signingScheme}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {renderActiveTab()}
          </main>
        </div>
      </div>

      {/* Toast Container */}
      <ToastContainer />
    </div>
  );
}
