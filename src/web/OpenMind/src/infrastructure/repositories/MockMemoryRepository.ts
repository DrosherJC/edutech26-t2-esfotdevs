import type { StudentMemory } from '@domain/entities/StudentMemory'
import type { MemoryRepository } from '@domain/repositories/MemoryRepository'
import { mockMemoryNotes } from '@infrastructure/data/mockMemoryData'

export class MockMemoryRepository implements MemoryRepository {
  async getStudentMemory(): Promise<StudentMemory> {
    return {
      profile: {
        email: 'demo@openmind.test',
        estudiante: 'EST-003',
        vault: 'vault-02',
        creadoEn: '2026-11-26T14:00:00Z',
      },
      notes: mockMemoryNotes,
    }
  }
}
