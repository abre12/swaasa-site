import { vi } from 'vitest'

// Unit tests never talk to the live database. Anything that asks for the public Supabase client gets an error straight away,
// which is what every page loader already handles by falling back to its built-in content (FAQ, tiles, journal and so on).
// A test that needs data mocks its own client; a test file's own vi.mock for this module takes priority over this one.
vi.mock('@/lib/supabase/public-server', () => ({
  supaPublicServer: () => { throw new Error('Supabase is switched off in unit tests') },
}))
