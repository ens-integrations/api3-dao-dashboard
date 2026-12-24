import { type Address, useChainId, useQuery } from 'wagmi';
import { mainnet } from 'wagmi/chains';
import { lookupEnsAddress } from '../chain-data/ens';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Replacement for the wagmi v1 hook of the same name, which does not support ENSv2.
 */
export const useEnsName = ({ address, enabled = true }: { address: Address; enabled?: boolean }) => {
  const chainId = useChainId();

  return useQuery(['ens-name', address, chainId], () => lookupEnsAddress(address), {
    enabled: Boolean(enabled && address && chainId === mainnet.id),
    staleTime: ONE_DAY_MS,
  });
};
