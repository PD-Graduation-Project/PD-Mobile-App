import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/services/apiClient';
import type { UpdateUserRequest } from '@/types/api';

export function useUser() {
  return useQuery({
    queryKey: ['user'] as const,
    queryFn: () => apiClient.user.getProfile(),
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateUserRequest) => apiClient.user.updateProfile(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
}

export function useResetUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => apiClient.user.reset(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: () => apiClient.user.deleteAccount(),
  });
}
