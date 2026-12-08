import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function NavBar() {
  const { token, role, logout } = useAuth();
  return <nav><strong>SwiftParcel</strong><div>{token && <><Link to="/book">Book Parcel</Link><Link to="/my-parcels">My Parcels</Link>{role === 'agent' && <Link to="/agent">Agent Panel</Link>}<button onClick={logout}>Logout</button></>}</div></nav>;
}
