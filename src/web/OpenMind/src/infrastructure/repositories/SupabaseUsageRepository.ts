import type { UsageBalance } from '@domain/entities/UsagePlan'
import type { UsageRepository } from '@domain/repositories/UsageRepository'
import { supabase } from '@infrastructure/supabase/supabaseClient'

interface MiUso {
  horasGratis: number
  horasCompradas: number
  segundosUsados: number
  segundosDisponibles: number
  segundosRestantes: number
  ultimoUso: string | null
}

export class SupabaseUsageRepository implements UsageRepository {
  async getUsageBalance(): Promise<UsageBalance | null> {
    const { data, error } = await supabase.rpc('mi_uso')
    if (error) throw new Error(error.message)
    if (!data) return null

    const uso = data as MiUso
    return {
      freeHours: uso.horasGratis,
      purchasedHours: uso.horasCompradas,
      usedSeconds: uso.segundosUsados,
      availableSeconds: uso.segundosDisponibles,
      remainingSeconds: uso.segundosRestantes,
      lastUsedAt: uso.ultimoUso,
    }
  }
}
