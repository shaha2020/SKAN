import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

import { selectIsAuthenticated } from '../../features/auth/authSlice';


const ProtectedRoute = ({ children, redirectTo = '/' }) => {
  const isAuth = useSelector(selectIsAuthenticated);
  if (!isAuth) return <Navigate to={redirectTo} replace />;
  return children;
};

export default ProtectedRoute;
