import React, { useState } from 'react';
import type { ExtensionWallet } from '../types/extension';
import { useWallet } from '../hooks/useWallet.tsx';
import { useExtensionWallet } from '../hooks/useExtensionWallet.tsx';
import { useChainProfile } from '../hooks/useChainProfile';
import { useToast } from '../hooks/useToast';
import { createPublicKeyFingerprint } from '../utils/crypto';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { WalletCard } from './WalletCard';

export function WalletScreen() {
  const { wallet, importWalletFromSeed, importWalletFromPrivateKey, clearWallet } = useWallet();
  const {
    walletState,
    isConnected,
    address,
    publicKey,
    availableWallets,
    connectWallet,
    disconnectWallet,
    selectedWallet,
  } = useExtensionWallet();
  const { activeChain } = useChainProfile();
  const { addToast } = useToast();
  
  const [activeTab, setActiveTab] = useState<'extension' | 'seed' | 'privateKey'>('extension');
  const [seedPhrase, setSeedPhrase] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [connectingWalletId, setConnectingWalletId] = useState<string | null>(null);

  const hasExtensionWallet = isConnected && !!address;
  const hasImportedWallet = !!wallet;
  const activeAddress = hasExtensionWallet ? address : wallet?.address;
  const activePublicKey = hasExtensionWallet ? publicKey : wallet?.publicKey;

  const getPublicKeyFingerprint = (key: unknown) => {
    if (!key) return 'N/A';
    if (typeof key === 'string') {
      return createPublicKeyFingerprint(key);
    }
    if (key instanceof Uint8Array) {
      const hexKey = Array.from(key)
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join('');
      return createPublicKeyFingerprint(hexKey);
    }
    return 'N/A';
  };

  const handleImportFromSeed = async () => {
    if (!seedPhrase.trim()) {
      addToast('error', 'Seed phrase is required');
      return;
    }

    setIsImporting(true);
    try {
      const result = await importWalletFromSeed(seedPhrase);
      if (result.isValid) {
        addToast('success', 'Wallet imported successfully', 'Seed phrase wallet is ready to use');
        setSeedPhrase('');
      } else {
        addToast('error', 'Import failed', result.error);
      }
    } catch (error) {
      addToast('error', 'Import failed', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsImporting(false);
    }
  };

  const handleImportFromPrivateKey = async () => {
    if (!privateKey.trim()) {
      addToast('error', 'Private key is required');
      return;
    }

    setIsImporting(true);
    try {
      const result = await importWalletFromPrivateKey(privateKey);
      if (result.isValid) {
        addToast('success', 'Wallet imported successfully', 'Private key wallet is ready to use');
        setPrivateKey('');
      } else {
        addToast('error', 'Import failed', result.error);
      }
    } catch (error) {
      addToast('error', 'Import failed', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsImporting(false);
    }
  };

  const handleClearWallet = () => {
    clearWallet();
    addToast('info', 'Wallet cleared', 'All wallet data has been removed from memory');
  };

  const handleConnectWallet = async (extensionWallet: ExtensionWallet) => {
    setConnectingWalletId(extensionWallet.id);
    try {
      await connectWallet(extensionWallet);
    } finally {
      setConnectingWalletId(null);
    }
  };

  // Show active wallet (either from extension or manual import)
  if (hasExtensionWallet || hasImportedWallet) {
    const connectionLabel = hasExtensionWallet
      ? selectedWallet
        ? `${selectedWallet.name} Extension`
        : 'Extension Wallet'
      : wallet?.type === 'seed'
        ? 'Seed Phrase Import'
        : 'Private Key Import';

    return (
      <Card>
        <CardHeader>
          <CardTitle>Active Wallet</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Address</label>
              <div className="font-mono text-sm bg-muted p-2 rounded break-all">
                {activeAddress || 'No address available'}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Public Key Fingerprint</label>
              <div className="font-mono text-sm bg-muted p-2 rounded">
                {getPublicKeyFingerprint(activePublicKey)}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Chain</label>
              <div className="text-sm">{activeChain.displayName} ({activeChain.id})</div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Connection Type</label>
              <div className="text-sm capitalize">
                {connectionLabel}
              </div>
            </div>
          </div>
          
          <div className="pt-4">
            <Button
              variant="destructive"
              onClick={hasExtensionWallet ? disconnectWallet : handleClearWallet}
            >
              {hasExtensionWallet ? 'Disconnect Wallet' : 'Clear Wallet'}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Import Wallet</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Tab Navigation */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={activeTab === 'extension' ? 'default' : 'outline'}
              onClick={() => setActiveTab('extension')}
            >
              Connect Wallet Extension
            </Button>
            <Button
              variant={activeTab === 'seed' ? 'default' : 'outline'}
              onClick={() => setActiveTab('seed')}
            >
              Import by Seed Phrase
            </Button>
            <Button
              variant={activeTab === 'privateKey' ? 'default' : 'outline'}
              onClick={() => setActiveTab('privateKey')}
            >
              Import by Private Key
            </Button>
          </div>

          {/* Extension Connection */}
          {activeTab === 'extension' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Available Wallet Extensions</h3>
              
              {availableWallets.length === 0 ? (
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded">
                  <p className="text-sm text-yellow-800">
                    <strong>No wallet extensions detected.</strong> Please install a supported wallet extension like Keplr, Leap, or Cosmostation.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {availableWallets.map((extensionWallet) => (
                    <WalletCard
                      key={extensionWallet.id}
                      wallet={extensionWallet}
                      isConnected={selectedWallet?.id === extensionWallet.id && isConnected}
                      isConnecting={walletState.isConnecting && connectingWalletId === extensionWallet.id}
                      onConnect={() => handleConnectWallet(extensionWallet)}
                    />
                  ))}
                </div>
              )}
            </div>)}

            {isConnected && (
              <div className="bg-green-50 border border-green-200 p-4 rounded">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="font-medium text-green-800">Connected to {selectedWallet?.name}</span>
                  </div>
                  <div className="text-sm text-green-700">
                    <div><strong>Address:</strong> <span className="font-mono">{address}</span></div>
                    <div><strong>Chain:</strong> {activeChain.displayName} ({activeChain.id})</div>
                  </div>
                  <Button variant="outline" onClick={disconnectWallet} className="mt-2">
                    Disconnect Wallet
                  </Button>
                </div>
              </div>
            )}

            {/* Chain Info */}
            <div className="bg-muted p-3 rounded">
              <div className="text-sm">
                <span className="font-medium">Current Chain:</span> {activeChain.displayName} ({activeChain.id})
              </div>
              <div className="text-sm">
                <span className="font-medium">Address Prefix:</span> {activeChain.bech32Prefix}
              </div>
              <div className="text-sm">
                <span className="font-medium">Signing Scheme:</span> {activeChain.signingScheme}
              </div>
            </div>

            {/* Security Notice */}
            <div className="bg-blue-50 border border-blue-200 p-3 rounded">
              <div className="text-sm text-blue-800">
                <strong>Extension Connection:</strong> This connects to browser wallet extensions securely. 
                Your private keys never leave the extension. Make sure you're connecting to the correct chain and verify the address.
              </div>
            </div>


          {!isConnected && (
            <>
              {/* Seed Phrase Import */}
              {activeTab === 'seed' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Seed Phrase (12 or 24 words)</label>
                    <Textarea
                      placeholder="Enter your seed phrase here..."
                      value={seedPhrase}
                      onChange={(e) => setSeedPhrase(e.target.value)}
                      className="min-h-[100px]"
                    />
                  </div>
                  <Button 
                    onClick={handleImportFromSeed} 
                    disabled={isImporting || !seedPhrase.trim()}
                    className="w-full"
                  >
                    {isImporting ? 'Importing...' : 'Import Wallet'}
                  </Button>
                </div>
              )}

              {/* Private Key Import */}
              {activeTab === 'privateKey' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Private Key (64 hex characters)</label>
                    <Input
                      type="password"
                      placeholder="Enter your private key here..."
                      value={privateKey}
                      onChange={(e) => setPrivateKey(e.target.value)}
                    />
                  </div>
                  <Button 
                    onClick={handleImportFromPrivateKey} 
                    disabled={isImporting || !privateKey.trim()}
                    className="w-full"
                  >
                    {isImporting ? 'Importing...' : 'Import Wallet'}
                  </Button>
                </div>
              )}

              {/* Security Notice */}
              <div className="bg-yellow-50 border border-yellow-200 p-3 rounded">
                <div className="text-sm text-yellow-800">
                  <strong>Security Notice:</strong> This tool stores wallet data in memory only. 
                  When you close the browser tab or refresh the page, all wallet data will be permanently lost. 
                  Never share your seed phrase or private key with anyone.
                </div>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
