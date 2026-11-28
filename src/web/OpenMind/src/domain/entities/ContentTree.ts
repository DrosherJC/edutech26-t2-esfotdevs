export interface ContentFileNode {
  kind: 'file'
  name: string
  path: string
  noteId: number
  title: string
}

export interface ContentFolderNode {
  kind: 'folder'
  name: string
  path: string
  count: number
  children: readonly ContentTreeNode[]
}

export type ContentTreeNode = ContentFolderNode | ContentFileNode
