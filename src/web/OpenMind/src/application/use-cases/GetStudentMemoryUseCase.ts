import type { StudentMemory } from '@domain/entities/StudentMemory'
import type { MemoryRepository } from '@domain/repositories/MemoryRepository'

export class GetStudentMemoryUseCase {
  private readonly memoryRepository: MemoryRepository

  constructor(memoryRepository: MemoryRepository) {
    this.memoryRepository = memoryRepository
  }

  execute(): Promise<StudentMemory | null> {
    return this.memoryRepository.getStudentMemory()
  }
}
