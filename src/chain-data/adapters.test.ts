import { providers } from 'ethers';
import { withUniversalResolver } from './adapters';
import { lookupEnsAddress, resolveEnsName } from './ens';

vi.mock('./ens', () => ({ lookupEnsAddress: vi.fn(), resolveEnsName: vi.fn() }));

const ADDRESS = '0xe97D5D255Dc4458477f7E435c3aF0d8bd07231eA';

describe('withUniversalResolver', () => {
  const createProvider = () => withUniversalResolver(new providers.JsonRpcProvider('http://localhost:8545', 1));

  beforeEach(() => {
    vi.mocked(resolveEnsName).mockReset().mockResolvedValue(ADDRESS);
    vi.mocked(lookupEnsAddress).mockReset().mockResolvedValue('api3-mocked.eth');
  });

  it('resolves ENS names in both directions', async () => {
    expect(await createProvider().resolveName('api3-mocked.eth')).toBe(ADDRESS);
    expect(resolveEnsName).toHaveBeenCalledWith('api3-mocked.eth');

    expect(await createProvider().lookupAddress(ADDRESS)).toBe('api3-mocked.eth');
    expect(lookupEnsAddress).toHaveBeenCalledWith(ADDRESS);
  });

  it('does not do an ENS lookup for plain addresses', async () => {
    expect(await createProvider().resolveName(ADDRESS.toLowerCase())).toBe(ADDRESS);
    await expect(createProvider().resolveName('0x1234')).rejects.toThrow('invalid address');
    expect(resolveEnsName).not.toHaveBeenCalled();
  });
});
