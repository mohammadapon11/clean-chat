import { useQuery } from '@tanstack/react-query';
import { userService } from '@/services/api/user.service';
import { useDebounce } from './useDebounce';
import { QUERY_KEYS } from '@/lib/constants';
import { User } from '@/types/auth.types';

export function useUserSearch(searchTerm: string) {
  const debouncedSearchTerm = useDebounce(searchTerm, 350);
  const isSearchActive = debouncedSearchTerm.trim().length > 0;

  const query = useQuery<User[]>({
    queryKey: QUERY_KEYS.USERS.SEARCH(debouncedSearchTerm.trim()),
    queryFn: () => userService.searchUsers(debouncedSearchTerm.trim()),
    enabled: isSearchActive,
    staleTime: 1000 * 60, // 1 minute
  });

  return {
    ...query,
    debouncedSearchTerm,
    isSearchActive,
    users: query.data || [],
  };
}
