const { read, openFromEvent } = require('../../lib/session');
Page({ onShow() { const state = read(); const visits = state.visits.slice().reverse().map(item => ({ ...item, date: item.time ? new Date(item.time).toLocaleDateString('zh-CN') : '最近' })); const recent = visits[0]; this.setData({ count: visits.length, favorite: state.favorite, recent, visits }); }, go: openFromEvent });
