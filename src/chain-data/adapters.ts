/**
 * Source: https://wagmi.sh/react/ethers-adapters
 */
import { type PublicClient, usePublicClient, type WalletClient, useWalletClient } from 'wagmi';
import { providers, utils } from 'ethers';
import { type HttpTransport } from 'viem';
import { mainnet } from 'wagmi/chains';
import { useMemo } from 'react';
import { lookupEnsAddress, resolveEnsName } from './ens';

/**
 * Makes the ENS methods of the ethers provider go through the ENS Universal Resolver. Ethers also calls "resolveName"
 * internally with plain addresses (e.g. for every contract call), so those are left to the original implementation.
 */
export function withUniversalResolver<T extends providers.BaseProvider>(provider: T): T {
  const resolveName = provider.resolveName.bind(provider);

  provider.resolveName = async (nameOrPromise) => {
    const name = await nameOrPromise;
    if (typeof name !== 'string' || utils.isAddress(name) || utils.isHexString(name)) return resolveName(name);
    return resolveEnsName(name);
  };
  provider.lookupAddress = async (address) => lookupEnsAddress(await address);

  return provider;
}

export function publicClientToProvider(publicClient: PublicClient) {
  const { chain, transport } = publicClient;
  const network = {
    chainId: chain.id,
    name: chain.name,
    ensAddress: chain.contracts?.ensRegistry?.address,
  };
  if (transport.type === 'fallback')
    return new providers.FallbackProvider(
      (transport.transports as ReturnType<HttpTransport>[]).map(
        ({ value }) => new providers.JsonRpcProvider(value?.url, network)
      )
    );
  return new providers.JsonRpcProvider(transport.url, network);
}

/**
 * Hook to convert a viem Public Client to an ethers.js Provider.
 */
export function useEthersProvider({ chainId }: { chainId?: number } = {}) {
  const publicClient = usePublicClient({ chainId });
  return useMemo(() => {
    const provider = publicClientToProvider(publicClient);
    return publicClient.chain.id === mainnet.id ? withUniversalResolver(provider) : provider;
  }, [publicClient]);
}

export function walletClientToSigner(walletClient: WalletClient) {
  const { account, chain, transport } = walletClient;
  const network = {
    chainId: chain.id,
    name: chain.name,
    ensAddress: chain.contracts?.ensRegistry?.address,
  };
  const provider = new providers.Web3Provider(transport, network);
  const signer = provider.getSigner(account.address);
  return signer;
}

/**
 * Hook to convert a viem Wallet Client to an ethers.js Signer.
 */
export function useEthersSigner({ chainId }: { chainId?: number } = {}) {
  const { data: walletClient } = useWalletClient({ chainId });
  return useMemo(() => (walletClient ? walletClientToSigner(walletClient) : undefined), [walletClient]);
}
