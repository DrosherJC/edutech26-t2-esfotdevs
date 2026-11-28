import type { ContentFileNode, ContentFolderNode, ContentTreeNode } from '@domain/entities/ContentTree'
import type { MemoryNote } from '@domain/entities/MemoryNote'

interface MutableFolder {
  kind: 'folder'
  name: string
  path: string
  folders: Map<string, MutableFolder>
  files: ContentFileNode[]
}

function createFolder(name: string, path: string): MutableFolder {
  return {
    kind: 'folder',
    name,
    path,
    folders: new Map(),
    files: [],
  }
}

function finalizeFolder(folder: MutableFolder): ContentFolderNode {
  const childFolders = Array.from(folder.folders.values())
    .map(finalizeFolder)
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))

  const childFiles = [...folder.files].sort((a, b) => a.name.localeCompare(b.name, 'es'))

  const children: ContentTreeNode[] = [...childFolders, ...childFiles]
  const count =
    childFiles.length + childFolders.reduce((sum, sub) => sum + sub.count, 0)

  return {
    kind: 'folder',
    name: folder.name,
    path: folder.path,
    count,
    children,
  }
}

export class BuildContentTreeUseCase {
  execute(notes: readonly MemoryNote[]): readonly ContentTreeNode[] {
    const root = createFolder('', '')

    for (const note of notes) {
      const segments = note.rutaVault
        .split('/')
        .map((segment) => segment.trim())
        .filter(Boolean)

      if (segments.length === 0) continue

      const fileName = segments[segments.length - 1]
      const folderSegments = segments.slice(0, -1)

      let current = root
      let currentPath = ''

      for (const segment of folderSegments) {
        currentPath = currentPath ? `${currentPath}/${segment}` : segment
        let next = current.folders.get(segment)
        if (!next) {
          next = createFolder(segment, currentPath)
          current.folders.set(segment, next)
        }
        current = next
      }

      current.files.push({
        kind: 'file',
        name: fileName,
        path: note.rutaVault,
        noteId: note.id,
        title: note.title,
      })
    }

    return finalizeFolder(root).children
  }
}
