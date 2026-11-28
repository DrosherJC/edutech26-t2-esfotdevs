import type { StudentMemory } from '@domain/entities/StudentMemory'

export interface MemoryRepository {
  getStudentMemory(): Promise<StudentMemory | null>
}
