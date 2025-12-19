import React from 'react';
import { useChainProfile } from '../hooks/useChainProfile';
import { chainProfiles } from '../config/chains';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export function ChainSelector() {
  const { activeChain, setActiveChain } = useChainProfile();

  return (
    <Card className={'flex justify-center items-center gap-2 items-center'}>
      <CardHeader className="">
        <CardTitle className="text-sm">Chain</CardTitle>
      </CardHeader>
      <CardContent className="p-2">
        <select
          value={activeChain.id}
          onChange={(e) => {
            const selectedChain = chainProfiles.find(chain => chain.id === e.target.value);
            if (selectedChain) {
              setActiveChain(selectedChain);
            }
          }}
          className="w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
        >
          {chainProfiles.map((chain) => (
            <option key={chain.id} value={chain.id}>
              {chain.displayName}
            </option>
          ))}
        </select>
      </CardContent>
    </Card>
  );
}