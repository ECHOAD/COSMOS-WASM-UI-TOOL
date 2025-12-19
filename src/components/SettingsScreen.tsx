import React, { useState } from 'react';
import { useChainProfile } from '../hooks/useChainProfile';
import { useToast } from '../hooks/useToast';
import { validateUrl } from '../utils/validation';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';

export function SettingsScreen() {
  const { activeChain, overrides, setOverrides, effectiveRpcUrl, effectiveRestUrl } = useChainProfile();
  const { addToast } = useToast();
  
  const [rpcOverride, setRpcOverride] = useState(overrides.rpcUrl || '');
  const [restOverride, setRestOverride] = useState(overrides.restUrl || '');

  const handleSaveOverrides = () => {
    const newOverrides: any = {};
    
    if (rpcOverride.trim()) {
      const rpcValidation = validateUrl(rpcOverride);
      if (!rpcValidation.isValid) {
        addToast('error', 'Invalid RPC URL', rpcValidation.error);
        return;
      }
      newOverrides.rpcUrl = rpcOverride.trim();
    }
    
    if (restOverride.trim()) {
      const restValidation = validateUrl(restOverride);
      if (!restValidation.isValid) {
        addToast('error', 'Invalid REST URL', restValidation.error);
        return;
      }
      newOverrides.restUrl = restOverride.trim();
    }

    setOverrides(newOverrides);
    addToast('success', 'Settings saved', 'Node URL overrides have been updated');
  };

  const handleClearOverrides = () => {
    setOverrides({});
    setRpcOverride('');
    setRestOverride('');
    addToast('info', 'Overrides cleared', 'Using default chain URLs');
  };

  return (
    <div className="space-y-6">
      {/* Chain Information */}
      <Card>
        <CardHeader>
          <CardTitle>Current Chain Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Chain Name</label>
              <div className="text-sm">{activeChain.displayName}</div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Chain ID</label>
              <div className="text-sm font-mono">{activeChain.id}</div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Address Prefix</label>
              <div className="text-sm font-mono">{activeChain.bech32Prefix}</div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Coin Denom</label>
              <div className="text-sm">{activeChain.coinDenom}</div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Signing Scheme</label>
              <div className="text-sm">{activeChain.signingScheme}</div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Primary Color</label>
              <div className="flex items-center space-x-2">
                <div 
                  className="w-6 h-6 rounded border"
                  style={{ backgroundColor: activeChain.primaryColor }}
                />
                <span className="text-sm font-mono">{activeChain.primaryColor}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Default URLs */}
      <Card>
        <CardHeader>
          <CardTitle>Default Node URLs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Default RPC URL</label>
            <div className="text-sm font-mono bg-muted p-2 rounded break-all">
              {activeChain.rpcUrl}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Default REST URL</label>
            <div className="text-sm font-mono bg-muted p-2 rounded break-all">
              {activeChain.restUrl}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* URL Overrides */}
      <Card>
        <CardHeader>
          <CardTitle>Node URL Overrides (In-Memory Only)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 p-3 rounded">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> These overrides are stored in memory only and will be reset when you refresh the page.
              Use these to point the application to a different node temporarily.
            </p>
          </div>

          <div>
            <label className="text-sm font-medium">RPC URL Override</label>
            <Input
              placeholder={activeChain.rpcUrl}
              value={rpcOverride}
              onChange={(e) => setRpcOverride(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-medium">REST URL Override</label>
            <Input
              placeholder={activeChain.restUrl}
              value={restOverride}
              onChange={(e) => setRestOverride(e.target.value)}
            />
          </div>

          <div className="flex space-x-2">
            <Button onClick={handleSaveOverrides}>
              Save Overrides
            </Button>
            <Button variant="outline" onClick={handleClearOverrides}>
              Clear Overrides
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Effective URLs */}
      <Card>
        <CardHeader>
          <CardTitle>Currently Effective URLs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Effective RPC URL</label>
            <div className="text-sm font-mono bg-green-50 p-2 rounded break-all">
              {effectiveRpcUrl}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Effective REST URL</label>
            <div className="text-sm font-mono bg-green-50 p-2 rounded break-all">
              {effectiveRestUrl}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* WASM Endpoints */}
      <Card>
        <CardHeader>
          <CardTitle>WASM API Endpoints</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Upload Code</label>
            <div className="text-sm font-mono bg-muted p-2 rounded">
              {activeChain.wasmEndpoints.uploadCode}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Instantiate</label>
            <div className="text-sm font-mono bg-muted p-2 rounded">
              {activeChain.wasmEndpoints.instantiate}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Execute</label>
            <div className="text-sm font-mono bg-muted p-2 rounded">
              {activeChain.wasmEndpoints.execute}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}