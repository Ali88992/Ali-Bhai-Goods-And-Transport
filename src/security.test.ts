import { describe, expect, it } from 'vitest'
import { normalizeDeviceId, verifyLicense } from './security'

// Made with: node scripts/license-keygen.mjs ABCD-EFGH-JKMN
const KEY = 'IWP2aTIpLYm_t6zlmCojxy9vJZOBsXrS2jb2wi4LPeJkk8bcE9l0YdCgviDCIg6Yb6dWODzmnBvsB23FW9DS6w'

describe('device license', () => {
  it('accepts the key only for its own device', async () => {
    expect(await verifyLicense('ABCD-EFGH-JKMN', KEY)).toBe(true)
    expect(await verifyLicense('abcd efgh jkmn', ` ${KEY}\n`)).toBe(true)
    expect(await verifyLicense('ABCD-EFGH-JKMP', KEY)).toBe(false)
    expect(await verifyLicense('ABCD-EFGH-JKMN', KEY.slice(0, -2) + 'AA')).toBe(false)
    expect(await verifyLicense('ABCD-EFGH-JKMN', 'garbage')).toBe(false)
  })
  it('formats device ids', () => {
    expect(normalizeDeviceId('abcdefghjkmn')).toBe('ABCD-EFGH-JKMN')
  })
})
