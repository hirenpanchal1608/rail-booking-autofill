class IstClock {
  static MS_PER_MINUTE = 60 * 1000;
  static SECONDS_PER_DAY = 24 * 60 * 60;

  static now() {
    return new Date(Date.now() + AUTOFILL_CONFIG.IST_OFFSET_MINUTES * IstClock.MS_PER_MINUTE);
  }

  static secondsOfDay() {
    return Math.floor(IstClock.now().getTime() / 1000) % IstClock.SECONDS_PER_DAY;
  }

  static todayIso() {
    return IstClock.now().toISOString().slice(0, 10);
  }

  static addDaysIso(isoDate, days) {
    const date = new Date(`${isoDate}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  }
}
