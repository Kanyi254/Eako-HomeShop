'use client'

import { useQuery } from '@tanstack/react-query'
import * as api from './api'

// React Query hooks for the storefront. Each hook returns the raw API payload
// ({ success, data }); consumers read `data.data`.

export const useProducts = (filters = {}, options = {}) =>
  useQuery({
    queryKey: ['products', filters],
    queryFn: () => api.getProducts(filters),
    staleTime: 5 * 60 * 1000,
    ...options
  })

export const useProduct = (slug) =>
  useQuery({
    queryKey: ['product', slug],
    queryFn: () => api.getProduct(slug),
    enabled: Boolean(slug),
    staleTime: 30 * 60 * 1000
  })

export const useRelatedProducts = (slug) =>
  useQuery({
    queryKey: ['products', 'related', slug],
    queryFn: () => api.getRelatedProducts(slug),
    enabled: Boolean(slug)
  })

export const useCategories = (options = {}) =>
  useQuery({
    queryKey: ['categories'],
    queryFn: () => api.getCategories({ include_children: true }),
    // Categories are edited from the admin; keep them fresh so image / name
    // changes show on the very next visit instead of waiting for a stale window.
    staleTime: 0,
    refetchOnMount: 'always',
    ...options
  })

export const useCategory = (slug) =>
  useQuery({
    queryKey: ['category', slug],
    queryFn: () => api.getCategory(slug),
    enabled: Boolean(slug)
  })

export const useProjects = (filters = {}, options = {}) =>
  useQuery({
    queryKey: ['projects', filters],
    queryFn: () => api.getProjects(filters),
    staleTime: 5 * 60 * 1000,
    ...options
  })

export const useProject = (slug) =>
  useQuery({
    queryKey: ['project', slug],
    queryFn: () => api.getProject(slug),
    enabled: Boolean(slug)
  })

export const useHero = () =>
  useQuery({
    queryKey: ['homepage', 'hero'],
    queryFn: () => api.getHero(),
    staleTime: 0,
    refetchOnMount: 'always'
  })

export const usePromotions = () =>
  useQuery({
    queryKey: ['promotions'],
    queryFn: () => api.getPromotions(),
    staleTime: 0,
    refetchOnMount: 'always'
  })
