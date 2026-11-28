import type { ConnectClient } from '@domain/entities/ConnectClient'
import type { ConnectClientRepository } from '@domain/repositories/ConnectClientRepository'
import { connectClients } from '@infrastructure/data/projectData'

export class StaticConnectClientRepository implements ConnectClientRepository {
  getAll(): readonly ConnectClient[] {
    return connectClients
  }
}
