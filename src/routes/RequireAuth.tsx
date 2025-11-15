import { Navigate } from 'react-router-dom';
import type { PropsWithChildren } from 'react';

export default function RequireAuth({ children }: PropsWithChildren) {
  const user = localStorage.getItem('currentUser');
  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }
  return <>{children}</>;
}
