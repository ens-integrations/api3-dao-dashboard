import { Address } from 'wagmi';
import { useEnsName } from '../../../hooks/use-ens-name';

export function EnsName(props: { address: Address }) {
  const { address } = props;
  const { data } = useEnsName({ address });

  return <>{data || address}</>;
}
