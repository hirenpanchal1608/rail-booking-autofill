class TatkalCountdown {
  static TICK_MS = 1000;
  static SECONDS_PER_MINUTE = 60;

  constructor() {
    this.widget = document.createElement('div');
    this.widget.className = 'irctc-autofill-countdown';
    this.widget.hidden = true;
  }

  start() {
    if (this.timer) {
      return;
    }
    document.body.appendChild(this.widget);
    this.render();
    this.timer = setInterval(() => this.render(), TatkalCountdown.TICK_MS);
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
    this.widget.remove();
  }

  render() {
    const { SHOW_FROM_MINUTES, HIDE_AFTER_MINUTES, WINDOWS } = AUTOFILL_CONFIG.TATKAL;
    const nowSeconds = IstClock.secondsOfDay();
    const nowMinutes = nowSeconds / TatkalCountdown.SECONDS_PER_MINUTE;
    this.widget.hidden = nowMinutes < SHOW_FROM_MINUTES || nowMinutes > HIDE_AFTER_MINUTES;
    if (!this.widget.hidden) {
      this.widget.replaceChildren(...WINDOWS.map(tatkalWindow => this.line(tatkalWindow, nowSeconds)));
    }
  }

  line(tatkalWindow, nowSeconds) {
    const remaining = tatkalWindow.openMinutes * TatkalCountdown.SECONDS_PER_MINUTE - nowSeconds;
    const line = document.createElement('div');
    line.className = remaining > 0 ? 'irctc-autofill-countdown__line' : 'irctc-autofill-countdown__line irctc-autofill-countdown__line--open';
    line.textContent = remaining > 0 ? `${tatkalWindow.label} opens in ${this.format(remaining)}` : `${tatkalWindow.label} is open`;
    return line;
  }

  format(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return [hours, minutes, seconds].map(part => String(part).padStart(2, '0')).join(':');
  }
}
