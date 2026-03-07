import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/services/apiClient';
import type { CreateTestRequest, TestListParams, TremorUploadRequest } from '@/types/api';

export function useTests(params?: TestListParams) {
  return useQuery({
    queryKey: ['tests', params] as const,
    queryFn: () => apiClient.tests.list(params),
  });
}

export function useTest(testId: string) {
  return useQuery({
    queryKey: ['tests', testId] as const,
    queryFn: () => apiClient.tests.get(testId),
    enabled: Boolean(testId),
  });
}

export function useCreateTest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTestRequest) => apiClient.tests.create(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tests'] });
    },
  });
}

export function useUploadFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ testId, file }: { testId: string; file: FormData }) =>
      apiClient.tests.uploadFile(testId, file),
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['tests', variables.testId] });
    },
  });
}

export function useUploadTremorData() {
  return useMutation({
    mutationFn: ({ testId, data }: { testId: string; data: TremorUploadRequest }) =>
      apiClient.tests.uploadTremorData(testId, data),
  });
}

export function useCompleteTest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (testId: string) => apiClient.tests.complete(testId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tests'] });
    },
  });
}

export function useDeleteTest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (testId: string) => apiClient.tests.delete(testId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tests'] });
    },
  });
}
