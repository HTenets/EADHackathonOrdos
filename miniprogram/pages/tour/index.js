const { places, guide } = require('../../lib/data');
const { read, save, open, openFromEvent, pending } = require('../../lib/session');
Page({
  onShow() {
    const state = read();
    const ordered = state.stops;
    const index = Math.max(0, ordered.indexOf(state.current));
    const id = ordered[index] || 'museum';
    const next = ordered[index + 1];
    this.setData({ id, place: places[id], index, total: ordered.length, next, nextName: next && places[next].name,
      arrived: state.arrived, summary: id === 'museum' ? guide : '看看当前站点的景区资料，再继续你的行程。' });
  },
  detail() { open('detail', { id: this.data.id }); },
  arrive() { open('arrival', { id: this.data.id }); },
  next() { const id = this.data.next; if (id) { save({ current: id, arrived: false }); open('arrival', { id }); } },
  listen() { open('guide'); },
  checkin() { open('checkin', { id: this.data.id }); },
  go: openFromEvent,
});
