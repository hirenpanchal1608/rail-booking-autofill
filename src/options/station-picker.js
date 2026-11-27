class StationPicker {
  static ACTIVE_CLASS = 'station-option--active';

  constructor(input, list, optionTemplate, stations) {
    this.input = input;
    this.list = list;
    this.optionTemplate = optionTemplate;
    this.matches = [];
    this.activeIndex = -1;
    this.selectedCode = '';
    this.setStations(stations);
    this.input.addEventListener('input', () => {
      this.selectedCode = '';
      this.refreshMatches();
    });
    this.input.addEventListener('focus', () => this.refreshMatches());
    this.input.addEventListener('keydown', event => this.onKeydown(event));
    this.input.addEventListener('blur', () => this.close());
  }

  setStations(stations) {
    this.stations = stations;
    this.stationsByCode = new Map(stations.map(station => [station.code, station]));
    const code = this.code();
    if (code) {
      this.setCode(code);
    }
  }

  setCode(code) {
    const station = this.stationsByCode.get(code);
    this.selectedCode = code;
    this.input.value = station ? StationStore.label(station) : code;
  }

  code() {
    if (this.selectedCode) {
      return this.selectedCode;
    }
    const typed = this.input.value.trim().toUpperCase();
    return !this.stations.length || this.stationsByCode.has(typed) ? typed : '';
  }

  swapWith(other) {
    [this.input.value, other.input.value] = [other.input.value, this.input.value];
    [this.selectedCode, other.selectedCode] = [other.selectedCode, this.selectedCode];
    this.input.classList.remove('invalid');
    other.input.classList.remove('invalid');
  }

  hasTypedText() {
    return this.input.value.trim().length > 0;
  }

  refreshMatches() {
    this.matches = this.selectedCode ? [] : this.search(this.input.value.trim().toUpperCase());
    this.activeIndex = this.matches.length ? 0 : -1;
    this.render();
  }

  search(query) {
    if (!query) {
      return [];
    }
    const ranked = this.stations
      .map(station => ({ station, rank: this.rank(station, query) }))
      .filter(result => result.rank >= 0);
    ranked.sort((a, b) => a.rank - b.rank || a.station.name.localeCompare(b.station.name));
    return ranked.slice(0, AUTOFILL_CONFIG.STATIONS.MAX_SUGGESTIONS).map(result => result.station);
  }

  rank(station, query) {
    const name = station.name.toUpperCase();
    const city = station.city.toUpperCase();
    const checks = [station.code === query, station.code.startsWith(query), name.startsWith(query), city.startsWith(query), name.includes(query) || city.includes(query)];
    return checks.findIndex(Boolean);
  }

  render() {
    this.list.replaceChildren(...this.matches.map((station, index) => this.option(station, index)));
    this.list.hidden = !this.matches.length;
    this.input.setAttribute('aria-expanded', String(!this.list.hidden));
  }

  option(station, index) {
    const option = this.optionTemplate.content.firstElementChild.cloneNode(true);
    option.querySelector('.station-option-name').textContent = StationStore.label(station);
    option.querySelector('.station-option-city').textContent = station.city;
    option.classList.toggle(StationPicker.ACTIVE_CLASS, index === this.activeIndex);
    option.setAttribute('aria-selected', String(index === this.activeIndex));
    option.addEventListener('mousedown', event => {
      event.preventDefault();
      this.select(station);
    });
    return option;
  }

  onKeydown(event) {
    if (this.list.hidden) {
      return;
    }
    const moves = { ArrowDown: 1, ArrowUp: -1 };
    if (event.key in moves) {
      event.preventDefault();
      this.activeIndex = (this.activeIndex + moves[event.key] + this.matches.length) % this.matches.length;
      this.render();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.select(this.matches[this.activeIndex]);
    } else if (event.key === 'Escape') {
      this.close();
    }
  }

  select(station) {
    this.setCode(station.code);
    this.input.classList.remove('invalid');
    this.close();
  }

  close() {
    this.matches = [];
    this.render();
  }
}
