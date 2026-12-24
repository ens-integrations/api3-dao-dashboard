import { type Address, createClient, http } from 'viem-v2';
import { mainnet } from 'viem-v2/chains';
import { getEnsAddress, getEnsName, normalize } from 'viem-v2/ens';

// The "viem" version required by wagmi v1 and ethers v5 do not support ENSv2, so we use the newer viem for ENS lookups.
// It goes through the ENS Universal Resolver. See: https://docs.ens.domains/web/ensv2-readiness
const ensClient = createClient({
  // Group the lookups with Multicall3, same as the wagmi client does by default
  batch: { multicall: true },
  chain: mainnet,
  transport: http(import.meta.env.VITE_MAINNET_PROVIDER_URL),
});

/** Returns the address the ENS name resolves to, or null if there is none. */
export const resolveEnsName = async (name: string) => getEnsAddress(ensClient, { name: normalize(name) });

/** Returns the primary ENS name of the address, or null if there is none. */
export const lookupEnsAddress = async (address: string) => getEnsName(ensClient, { address: address as Address });
