import { Navigate, Outlet } from 'react-router-dom';
import { getDefaultRouteForUser } from '../context/auth.context';
import { useAuth } from '../hooks/useAuth';

function FullPageLoader() {
  return (
    <div className="min-h-screen bg-light-surface flex items-center justify-center">
      <div className="flex items-center gap-3 text-light-on-surface-variant text-[14px] font-medium">
        <span className="w-5 h-5 rounded-full border-2 border-light-outline-variant border-t-light-primary animate-spin" />
        <span>Loading session...</span>
      </div>
    </div>
  );
}

export function GuestRoute() {
  const { user, organization, isLoading } = useAuth();

  if (isLoading) return <FullPageLoader />;
  if (user) {
    return <Navigate to={getDefaultRouteForUser(user, organization)} replace />;
  }
  return <Outlet />;
}

interface ProtectedRouteProps {
  allowedRole: 'ADMIN' | 'APPROVED_RETAILER' | 'UNAPPROVED_RETAILER';
}

export function ProtectedRoute({ allowedRole }: ProtectedRouteProps) {
  const { user, organization, isLoading } = useAuth();

  if (isLoading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace />;

  if (allowedRole === 'ADMIN') {
    if (user.platformRole !== 'ADMIN') {
      return (
        <Navigate to={getDefaultRouteForUser(user, organization)} replace />
      );
    }
    return <Outlet />;
  }

  if (allowedRole === 'APPROVED_RETAILER') {
    if (user.platformRole === 'ADMIN') {
      return <Navigate to="/admin" replace />;
    }
    if (organization?.status !== 'APPROVED') {
      return <Navigate to="/registration-status" replace />;
    }
    return <Outlet />;
  }

  // UNAPPROVED_RETAILER
  if (user.platformRole === 'ADMIN') {
    return <Navigate to="/admin" replace />;
  }
  if (organization?.status === 'APPROVED') {
    return <Navigate to="/retailer" replace />;
  }
  return <Outlet />;
}
