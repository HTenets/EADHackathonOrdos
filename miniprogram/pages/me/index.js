const { places } = require('../../lib/data');
const { read, open, openFromEvent } = require('../../lib/session');
Page({
  onShow() {
    const state = read();
    const visits = state.visits.slice().reverse().map(item => ({ ...item, date: item.time ? new Date(item.time).toLocaleDateString('zh-CN') : '最近' }));
    const recent = visits[0];
    const favoriteIds = state.favoriteIds || (state.favorite ? ['museum'] : []);
    const favorites = favoriteIds.filter(id => places[id]).map(id => ({ id, ...places[id] }));
    this.setData({ count: visits.length, favoriteCount: favorites.length, recent, visits, favorites });
  },
  favorite(event) { open('detail', { id: event.currentTarget.dataset.id }); },
  go: openFromEvent,
});
