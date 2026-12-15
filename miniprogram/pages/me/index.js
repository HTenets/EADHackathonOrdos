const { read, openFromEvent } = require('../../lib/session');
Page({ onShow() { const state = read(); const recent = state.visits[state.visits.length - 1]; this.setData({ count: state.visits.length, favorite: state.favorite, recent }); }, go: openFromEvent });
