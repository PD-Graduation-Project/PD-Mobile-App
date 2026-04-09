import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/services/apiClient';
import type { PairDeviceRequest } from '@/types/api';

export function useDevices(refetchInterval?: number) {
  return useQuery({
    queryKey: ['devices'] as const,
    queryFn: () => apiClient.devices.list(),
    refetchInterval,
    refetchOnMount: true,
  });
}

export function usePairDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: PairDeviceRequest) => apiClient.devices.pair(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['devices'] });
    },
  });
}

export function useUnpairDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (deviceId: string) => apiClient.devices.unpair(deviceId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['devices'] });
    },
  });
}
