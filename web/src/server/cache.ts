export function kunciCache(...bagian: string[]): string[] {
  const versi = process.env.VERCEL_DEPLOYMENT_ID || process.env.VERCEL_GIT_COMMIT_SHA || 'lokal'
  return [...bagian, versi]
}
