import { Navigate } from 'react-router-dom';
import type { PropsWithChildren } from 'react';
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

export default function RequireAuth({ children }: PropsWithChildren) {
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }: { data: { user: any } }) => {
      setAuthed(!!data.user);
      setLoading(false);
    });
  }, []);

  if (loading) return null;
  if (!authed) {
    return <Navigate to="/auth/login" replace />;
  }
  return <>{children}</>;
}
