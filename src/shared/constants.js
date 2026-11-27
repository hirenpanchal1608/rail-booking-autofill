const AUTOFILL_CONFIG = Object.freeze({
  APP_NAME: 'Rail Booking Autofill',
  STORAGE_KEY: 'irctcAutofillSettings',
  REFILL_MESSAGE: 'irctcAutofill:refill',
  IRCTC_ORIGIN: 'https://www.irctc.co.in/',
  MAX_SAVED_PASSENGERS: 12,
  MAX_SELECTED_PASSENGERS: 6,
  NAME_LENGTH: Object.freeze({ min: 3, max: 16 }),
  AGE: Object.freeze({ min: 1, max: 125 }),
  MOBILE_PATTERN: /^[6-9]\d{9}$/,
  GENDERS: Object.freeze([
    Object.freeze({ value: 'M', label: 'Male' }),
    Object.freeze({ value: 'F', label: 'Female' }),
    Object.freeze({ value: 'T', label: 'Transgender' })
  ]),
  PAYMENT_TYPES: Object.freeze([
    Object.freeze({ value: '', label: 'Leave as IRCTC default' }),
    Object.freeze({ value: '2', label: 'BHIM / UPI' }),
    Object.freeze({ value: '3', label: 'Cards / Net Banking / Wallets' })
  ]),
  TOGGLE_CHOICES: Object.freeze([
    Object.freeze({ value: '', label: 'Leave as IRCTC default' }),
    Object.freeze({ value: 'yes', label: 'Yes' }),
    Object.freeze({ value: 'no', label: 'No' })
  ]),
  IST_OFFSET_MINUTES: 330,
  STATION_CODE_PATTERN: /^[A-Z]{2,5}$/,
  STATIONS: Object.freeze({
    STORAGE_KEY: 'irctcAutofillStations',
    IRCTC_CACHE_KEY: 'nget-spa.station-list-new',
    SYNC_INTERVAL_MS: 24 * 60 * 60 * 1000,
    CACHE_WAIT_MS: 20000,
    MAX_SUGGESTIONS: 10
  }),
  DATE_MODES: Object.freeze([
    Object.freeze({ value: 'tomorrow', label: 'Tomorrow (Tatkal)' }),
    Object.freeze({ value: 'specific', label: 'Specific date' })
  ]),
  QUOTAS: Object.freeze([
    Object.freeze({ value: '', label: 'Leave as IRCTC default', pageLabels: [] }),
    Object.freeze({ value: 'GN', label: 'General', pageLabels: ['GENERAL'] }),
    Object.freeze({ value: 'TQ', label: 'Tatkal', pageLabels: ['TATKAL'] }),
    Object.freeze({ value: 'PT', label: 'Premium Tatkal', pageLabels: ['PREMIUM TATKAL'] }),
    Object.freeze({ value: 'LD', label: 'Ladies', pageLabels: ['LADIES'] }),
    Object.freeze({ value: 'SS', label: 'Lower Berth / Sr. Citizen', pageLabels: ['LOWER BERTH/SR. CITIZEN', 'LOWER BERTH/SR.CITIZEN', 'SENIOR CITIZEN'] }),
    Object.freeze({ value: 'HP', label: 'Divyaang', pageLabels: ['DIVYAANG', 'DIVYANGJAN', 'PERSON WITH DISABILITY'] })
  ]),
  CONCESSIONS: Object.freeze([
    Object.freeze({ value: '', label: 'Leave as IRCTC default', pageLabels: [] }),
    Object.freeze({ value: 'NONE', label: 'None', pageLabels: ['NONE'] })
  ]),
  LANGUAGE: Object.freeze({ PROMPT_TEXT: 'Please select your preferred language', CHOICE: 'English' }),
  TATKAL: Object.freeze({
    SHOW_FROM_MINUTES: 9 * 60,
    HIDE_AFTER_MINUTES: 11 * 60 + 10,
    WINDOWS: Object.freeze([
      Object.freeze({ label: 'AC Tatkal', openMinutes: 10 * 60 }),
      Object.freeze({ label: 'Non-AC Tatkal', openMinutes: 11 * 60 })
    ])
  }),
  DEFAULT_SETTINGS: Object.freeze({
    autofillEnabled: true,
    passengers: [],
    mobileNumber: '',
    paymentType: '',
    travelInsurance: '',
    autoUpgradation: '',
    journey: Object.freeze({ fromCode: '', toCode: '', dateMode: 'tomorrow', date: '', quota: 'TQ', concession: '' })
  })
});
