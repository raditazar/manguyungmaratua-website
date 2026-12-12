import { afterEach, expect, it, vi } from 'vitest'
import { kunciCache } from '@/server/cache'

afterEach(() => vi.unstubAllEnvs())

it('mengutamakan ID deployment meski SHA commit tersedia', () => {
  vi.stubEnv('VERCEL_DEPLOYMENT_ID', 'deploy-1')
  vi.stubEnv('VERCEL_GIT_COMMIT_SHA', 'abc123')
  expect(kunciCache('program-list')).toEqual(['program-list', 'deploy-1'])
})

it('memakai SHA commit saat ID deployment kosong', () => {
  vi.stubEnv('VERCEL_DEPLOYMENT_ID', '')
  vi.stubEnv('VERCEL_GIT_COMMIT_SHA', 'abc123')
  expect(kunciCache('program-list')).toEqual(['program-list', 'abc123'])
})

it('memakai versi lokal saat kedua variabel kosong', () => {
  vi.stubEnv('VERCEL_DEPLOYMENT_ID', '')
  vi.stubEnv('VERCEL_GIT_COMMIT_SHA', '')
  expect(kunciCache('pengaturan')).toEqual(['pengaturan', 'lokal'])
})

it('mempertahankan urutan bagian sebelum versi', () => {
  vi.stubEnv('VERCEL_DEPLOYMENT_ID', 'deploy-2')
  expect(kunciCache('program', 'detail')).toEqual(['program', 'detail', 'deploy-2'])
})
