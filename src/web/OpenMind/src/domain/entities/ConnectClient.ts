export interface ConnectClientNote {
  text: string
  href?: string
  linkLabel?: string
}

export interface ConnectClient {
  id: string
  name: string
  steps: readonly string[]
  snippet?: string
  note?: ConnectClientNote
}
