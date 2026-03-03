import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService, SettingsResponse } from '../../services/settingsService';
import { queryKeys } from '../../api/queryKeys';

export const useSettings = () => {
    return useQuery({
        queryKey: queryKeys.settings.all,
        queryFn: settingsService.getSettings,
        staleTime: 10 * 60 * 1000, // 10 minutes
    });
};

export const useUpdateSettings = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: settingsService.updateSettings,
        onMutate: async (newSettings) => {
            await queryClient.cancelQueries({ queryKey: queryKeys.settings.all });
            const previousSettings = queryClient.getQueryData<SettingsResponse>(queryKeys.settings.all);

            if (previousSettings) {
                queryClient.setQueryData<SettingsResponse>(queryKeys.settings.all, {
                    ...previousSettings,
                    profile: { ...previousSettings.profile, ...newSettings.profile },
                    settings: { ...previousSettings.settings, ...newSettings.settings }
                });
            }

            return { previousSettings };
        },
        onError: (err, newSettings, context) => {
            if (context?.previousSettings) {
                queryClient.setQueryData(queryKeys.settings.all, context.previousSettings);
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.settings.all });
        },
    });
};
