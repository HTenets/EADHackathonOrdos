const { places, timeline, time } = require('../../lib/data');
const { read, open } = require('../../lib/session');
const coordinates = { museum: [23, 15], theatre: [75, 44], lake: [26, 70], desert: [50, 50] };
Page({
  data: { cursor: 0, playing: false, duration: 28, displayTime: '00:00' },
  onLoad(options) {
    const ids = options.stops ? options.stops.split(',').filter(id => places[id]) : read().stops;
    const city = ids.filter(id => id !== 'desert');
    const active = city.length ? city : ids;
    this.points = active.map(id => coordinates[id]);
    this.setData({ rows: timeline(active), desert: active[0] === 'desert' });
    this.seekTo(0);
  },
  onHide() { this.stop(); },
  onUnload() { this.stop(); },
  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; if (this.data.playing) this.setData({ playing: false }); },
  seekTo(cursor) {
    const points = this.points;
    if (!points.length) return;
    const t = cursor / this.data.duration * (points.length - 1);
    const start = points[Math.floor(t)];
    const end = points[Math.min(Math.ceil(t), points.length - 1)];
    const ratio = t - Math.floor(t);
    this.setData({ cursor, displayTime: time(Math.floor(cursor)), x: start[0] + (end[0] - start[0]) * ratio, y: start[1] + (end[1] - start[1]) * ratio, activeIndex: Math.floor(t) });
  },
  seek(e) { this.seekTo(Number(e.detail.value)); },
  play() {
    if (this.timer) return this.stop();
    if (!this.points.length) return;
    if (this.data.cursor >= this.data.duration) this.seekTo(0);
    this.setData({ playing: true });
    this.timer = setInterval(() => {
      const cursor = Math.min(this.data.duration, this.data.cursor + 0.2);
      this.seekTo(cursor);
      if (cursor >= this.data.duration) this.stop();
    }, 200);
  },
  detail(event) { open('detail', { id: event.currentTarget.dataset.id }); },
});
