import { useFetch, useRuntimeConfig } from '#imports'

// Single entry point for all API calls. Point NUXT_PUBLIC_API_BASE at Laravel later.
export function useApiBase() {
  return useRuntimeConfig().public.apiBase as string
}

export function useApi<T>(path: string | (() => string), opts: Parameters<typeof useFetch<T>>[1] = {}) {
  return useFetch<T>(path, { baseURL: useApiBase(), ...opts } as any)
}

export function apiFetch<T>(path: string, opts: Parameters<typeof $fetch>[1] = {}) {
  return $fetch<T>(path, { baseURL: useRuntimeConfig().public.apiBase as string, headers: { Accept: 'application/json' }, ...opts })
}
