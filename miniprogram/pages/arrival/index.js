const { places } = require('../../lib/data');
const { read, save, open, pending } = require('../../lib/session');
Page({
  onLoad(options) {
    const id = places[options.id] ? options.id : (read().current || 'museum');
    this.setData({ id, place: places[id], index: Math.max(0, read().stops.indexOf(id)) });
    save({ current: id, arrived: true });
  },
  route() { open('route'); },
  next() { open('guide'); },
  tour() { open('tour'); },
});
