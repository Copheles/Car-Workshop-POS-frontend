import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";

export function useAuth() {
  const { user, isAuthenticated, loggingOut } = useSelector(
    (state: RootState) => state.auth,
  );

  const role = user?.role?.toLowerCase();

  return {
    user,
    isAuthenticated,
    loggingOut,
    isSuperAdmin: role === "superadmin",
    isAdmin: role === "superadmin" || role === "admin",
    isStaff: role === "staff",
  };
}
