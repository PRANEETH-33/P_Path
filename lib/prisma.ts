import { PrismaClient } from '@prisma/client'

// Reuse client in development to avoid exhausting connections during HMR
declare global {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  // allow attaching prisma to globalThis in dev to avoid multiple clients
  var __prisma: PrismaClient | undefined
}

export const prisma: PrismaClient = (globalThis as any).__prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  ;(globalThis as any).__prisma = prisma
}
