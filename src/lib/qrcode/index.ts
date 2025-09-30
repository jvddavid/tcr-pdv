import {
  createStaticPix,
  hasError,
  parsePix,
  type PixError,
  type PixObjects
} from 'pix-utils'
import type { CreateStaticPixParams } from 'pix-utils/dist/main/types/pixCreate'

export type PixBRCodeCreate = CreateStaticPixParams

export const PixBRCode = {
  async generate(data: PixBRCodeCreate): Promise<string | null> {
    const pix = createStaticPix(data)

    if (!hasError(pix)) {
      const brCode = pix.toBRCode()
      return brCode
    }
    return null
  },
  async parse(pixCode: string): Promise<PixObjects | PixError> {
    const data = parsePix(pixCode)
    return data
  }
}
export type { PixError, PixObjects }

