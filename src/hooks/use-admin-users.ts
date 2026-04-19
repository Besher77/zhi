import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchAdminUsers,
  updateAdminUserRole,
  deleteAdminUser,
  setAdminUserBlocked,
  updateAdminUserProfile,
} from "@/services/admin-users";
import { createUserAsAdmin } from "@/services/admin-user-create";

export const adminUsersKey = ["admin", "users"] as const;

export function useAdminUsersQuery(enabled: boolean) {
  return useQuery({
    queryKey: adminUsersKey,
    queryFn: fetchAdminUsers,
    enabled,
  });
}

export function useAdminUsersMutations() {
  const qc = useQueryClient();
  const invalidate = () =>
    void qc.invalidateQueries({ queryKey: adminUsersKey });

  const updateRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: "admin" | "user" }) =>
      updateAdminUserRole(id, role),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteAdminUser(id),
    onSuccess: invalidate,
  });

  const setBlocked = useMutation({
    mutationFn: ({ id, blocked }: { id: string; blocked: boolean }) =>
      setAdminUserBlocked(id, blocked),
    onSuccess: invalidate,
  });

  const updateProfile = useMutation({
    mutationFn: ({ id, fullName }: { id: string; fullName: string }) =>
      updateAdminUserProfile(id, fullName),
    onSuccess: invalidate,
  });

  const createUser = useMutation({
    mutationFn: (input: { email: string; password: string; fullName: string }) =>
      createUserAsAdmin(input),
    onSuccess: invalidate,
  });

  return { updateRole, remove, setBlocked, updateProfile, createUser };
}
