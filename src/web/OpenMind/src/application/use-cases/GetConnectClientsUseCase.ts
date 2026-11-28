import type { ConnectClient } from '@domain/entities/ConnectClient'
import type { ConnectClientRepository } from '@domain/repositories/ConnectClientRepository'

export class GetConnectClientsUseCase {
  private readonly connectClientRepository: ConnectClientRepository

  constructor(connectClientRepository: ConnectClientRepository) {
    this.connectClientRepository = connectClientRepository
  }

  execute(): readonly ConnectClient[] {
    return this.connectClientRepository.getAll()
  }
}
