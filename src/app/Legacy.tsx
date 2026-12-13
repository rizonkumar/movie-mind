import { Navigate, useParams } from 'react-router';

/** Sends a 1.x URL to its new home, keeping the id. */
export function Legacy({ to }: { to: (id: string) => string }) {
  const { id = '' } = useParams();
  return <Navigate to={to(id)} replace />;
}
