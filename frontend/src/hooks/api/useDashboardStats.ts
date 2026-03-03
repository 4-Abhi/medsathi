import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../../services/dashboardService';
import { queryKeys } from '../../api/queryKeys';

export const useDashboardStats = () => {
    return useQuery({
        queryKey: queryKeys.dashboard.stats,
        queryFn: dashboardService.getStats,
        staleTime: 5 * 60 * 1000, // 5 minutes
        refetchInterval: 60000, // Refresh every 60 seconds
    });
};
