const { places, guide } = require('../../lib/data');
const { read, save, open, openFromEvent, toast } = require('../../lib/session');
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
  askService(event) { open('ask', { q: event.currentTarget.dataset.question }); },
  returnTrip() {
    wx.showModal({ title: '结束本次伴游？', content: '返回行程页后仍可继续查看路线和站点。', confirmText: '返回行程', success: result => {
      if (!result.confirm) return;
      save({ arrived: false }); open('trip'); toast('已返回行程');
    } });
  },
  go: openFromEvent,
});
