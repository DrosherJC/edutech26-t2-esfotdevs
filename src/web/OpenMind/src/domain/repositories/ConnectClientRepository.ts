import type { ConnectClient } from '@domain/entities/ConnectClient'

export interface ConnectClientRepository {
  getAll(): readonly ConnectClient[]
}
