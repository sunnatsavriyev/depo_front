/** Tovarlar uchun o'lchov birliklari (API value kalitlari) */
export const EHTIYOT_UNIT_GROUPS = [
  {
    id: 'count',
    keys: [
      'dona',
      'para',
      'juft',
      'komplekt',
      'toplam',
      'nabor',
      'boglam',
      'quti',
      'yashik',
      'qadoq',
      'paket',
      'qop',
      'blok',
      'rulon',
      'bobina',
      'varaq',
      'butilka',
      'banka',
      'flakon',
      'bak',
      'bochka',
      'palet',
    ],
  },
  {
    id: 'weight',
    keys: ['mg', 'g', 'kg', 'sentner', 't'],
  },
  {
    id: 'volume',
    keys: ['ml', 'litr'],
  },
  {
    id: 'length',
    keys: ['mm', 'sm', 'dm', 'metr', 'km', 'metrosht'],
  },
  {
    id: 'areaVolume',
    keys: ['kv_m', 'kub_m'],
  },
]

export const EHTIYOT_UNIT_KEYS = EHTIYOT_UNIT_GROUPS.flatMap((g) => g.keys)

/** Ant Design Select uchun guruhlangan options */
export function buildUnitSelectOptions(t) {
  return EHTIYOT_UNIT_GROUPS.map(({ id, keys }) => ({
    label: t(`ehtiyotQismlar.unitGroups.${id}`),
    options: keys.map((key) => ({
      value: key,
      label: t(`ehtiyotQismlar.units.${key}`),
    })),
  }))
}

export const EHTIYOT_UNIT_BADGE_STYLES = {
  dona: { backgroundColor: '#FEE2E2', color: '#B91C1C' },
  para: { backgroundColor: '#DBEAFE', color: '#1D4ED8' },
  litr: { backgroundColor: '#CCFBF1', color: '#0F766E' },
  metr: { backgroundColor: '#FFEDD5', color: '#9A3412' },
  kg: { backgroundColor: '#E0E7FF', color: '#3730A3' },
}

export const EHTIYOT_UNIT_BADGE_DEFAULT = {
  backgroundColor: '#F3F4F6',
  color: '#374151',
}
