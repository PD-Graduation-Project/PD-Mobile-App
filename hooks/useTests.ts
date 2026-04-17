import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/services/apiClient';
import type {
  CreateTestRequest,
  GroupListParams,
  TestListParams,
  TremorUploadRequest,
} from '@/types/api';

export function useTests(params?: TestListParams) {
  return useQuery({
    queryKey: ['tests', params] as const,
    queryFn: () => apiClient.tests.list(params),
  });
}

export function useTest(testId: number | string) {
  return useQuery({
    queryKey: ['tests', testId] as const,
    queryFn: () => apiClient.tests.get(testId),
    enabled: Boolean(testId),
  });
}

export function useGroups(params?: GroupListParams, refetchInterval?: number) {
  return useQuery({
    queryKey: ['groups', params] as const,
    queryFn: () => apiClient.groups.list(params),
    refetchInterval,
  });
}

export function useGroup(groupId: number | string | null | undefined, refetchInterval?: number) {
  return useQuery({
    queryKey: ['groups', groupId] as const,
    queryFn: () => apiClient.groups.get(groupId!),
    enabled: groupId != null,
    refetchInterval,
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

export function useUploadTremorData() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ testId, data }: { testId: number | string; data: TremorUploadRequest }) =>
      apiClient.tests.uploadTremorData(testId, data),
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['tests', variables.testId] });
    },
  });
}

export function useUploadTremorFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ testId, file }: { testId: number | string; file: FormData }) =>
      apiClient.tests.uploadTremorFile(testId, file),
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['tests', variables.testId] });
    },
  });
}

export function useUploadDrawings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ testId, form }: { testId: number | string; form: FormData }) =>
      apiClient.tests.uploadDrawings(testId, form),
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['tests', variables.testId] });
    },
  });
}

export function useUploadVoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ testId, form }: { testId: number | string; form: FormData }) =>
      apiClient.tests.uploadVoice(testId, form),
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: ['tests', variables.testId] });
    },
  });
}

export function useCompleteTest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (testId: number | string) => apiClient.tests.complete(testId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tests'] }),
        queryClient.invalidateQueries({ queryKey: ['groups'] }),
      ]);
    },
  });
}

export function useResetTest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      testId: number | string;
      config?: { subtest?: Record<number, boolean> };
    }) => apiClient.tests.reset(data.testId, data.config),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tests'] }),
        queryClient.invalidateQueries({ queryKey: ['groups'] }),
      ]);
    },
  });
}
