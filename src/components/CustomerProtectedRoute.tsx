import { Navigate } from 'react-router-dom';
import { useCustomerAuth } from '@/context/CustomerAuthContext';

interface CustomerProtectedRouteProps {
  children: React.ReactNode;
}

export function CustomerProtectedRoute({ children }: CustomerProtectedRouteProps) {
  const { isAuthenticated } = useCustomerAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
