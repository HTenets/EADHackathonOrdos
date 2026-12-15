const { places, timeline, spent } = require('../../lib/data');
const { read, save, open, openFromEvent, toast } = require('../../lib/session');
Page({
  data: { day: 0 },
  onShow() { this.display(this.data.day); },
  display(day) {
    const state = read();
    const city = state.stops.filter(id => id !== 'desert');
    const desert = state.stops.filter(id => id === 'desert');
    const days = [city, desert].filter(ids => ids.length);
    const active = Math.min(day, Math.max(0, days.length - 1));
    this.setData({ day: active, days: days.map(ids => places[ids[0]].district.replace('什区', '什')), rows: timeline(days[active] || []),
      budget: state.budget, difference: state.budget - spent(state), note: state.note,
      title: days.length > 1 ? '鄂尔多斯两日游' : desert.length ? '达拉特旗一日游' : '康巴什行程' });
  },
  pickDay(event) { this.display(Number(event.currentTarget.dataset.index)); },
  map() { open('route', { stops: this.data.rows.map(row => row.id).join(',') }); },
  detail(event) { open('detail', { id: event.currentTarget.dataset.id }); },
  go: openFromEvent,
  start() {
    if (!this.data.rows.length) return toast('请先生成有景点的行程');
    const stop = this.data.rows[0].id;
    save({ current: stop, arrived: false });
    open('arrival', { id: stop });
  },
});
