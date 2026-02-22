import { useSession, signIn, signOut } from "next-auth/react";

export const useAuth = () => {
  const { data: session = null, status = "loading" } = useSession();

  return {
    session,
    status,
    signIn,
    signOut,
    isLoading: status === "loading",
    isAuthenticated: status === "authenticated",
    isGuest: status === "unauthenticated",
  };
};
