import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  ApiError,
  createApplication,
  getApplication,
  listApplications,
  updateApplication,
  deleteApplication,
} from "@/lib/api";
import type { ListApplicationsParams, JobApplicationUpdate } from "@/types";

// One source of truth for cache keys. Everything lives under `all`, so
// invalidating `all` refreshes every list page AND any open detail view.
export const applicationKeys = {
  all: ["applications"] as const,
  list: (params: ListApplicationsParams) =>
    [...applicationKeys.all, "list", params] as const,
  detail: (id: string) => [...applicationKeys.all, "detail", id] as const,
};

export function useApplicationsQuery(params: ListApplicationsParams) {
  return useQuery({
    queryKey: applicationKeys.list(params),
    queryFn: () => listApplications(params),
    placeholderData: keepPreviousData,
  });
}

export function useApplicationQuery(id: string) {
  return useQuery({
    queryKey: applicationKeys.detail(id),
    queryFn: () => getApplication(id),
    // A 404 won't become a 200 on retry — don't waste a request on it.
    retry: (count, err) =>
      !(err instanceof ApiError && err.status === 404) && count < 1,
  });
}

export function useCreateApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createApplication,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.all });
    },
  });
}

export function useUpdateApplication(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: JobApplicationUpdate) =>
      updateApplication(id, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.all });
      // Seed the detail cache so the detail page shows fresh data immediately.
      queryClient.setQueryData(applicationKeys.detail(id), updated);
    },
  });
}

export function useDeleteApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteApplication(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.all });
    },
  });
}
