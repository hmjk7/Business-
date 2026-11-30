import { useStore } from '../context/storeContext';
import AccountAuth from './AccountAuth';
import AccountDashboard from './AccountDashboard';

export default function Account() {
  const { user } = useStore();
  return user ? <AccountDashboard /> : <AccountAuth />;
}
