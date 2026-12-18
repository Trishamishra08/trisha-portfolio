import { ExnshopMock, JaipurioMock, SadaMock } from './Mockups'

/** Built-in mock-ups an admin can pick for a project (`mockup` field). "image" uses the uploaded cover instead. */
export const mockups = {
  exnshop: ExnshopMock,
  jaipurio: JaipurioMock,
  sada: SadaMock,
} as const
