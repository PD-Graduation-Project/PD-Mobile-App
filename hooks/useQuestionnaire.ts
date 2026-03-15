import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/services/apiClient';
import type { QuestionnaireUpdateRequest } from '@/types/api';

export function useQuestionnaire() {
  return useQuery({
    queryKey: ['questionnaire'] as const,
    queryFn: () => apiClient.questionnaire.get(),
  });
}

export function useUpdateQuestionnaire() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: QuestionnaireUpdateRequest) => apiClient.questionnaire.update(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['questionnaire'] });
    },
  });
}
