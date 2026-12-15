const { read, open, toast } = require('../../lib/session');
const { places, guide } = require('../../lib/data');

Page({
  data: { playing: false, progress: 0, duration: 42 },
  onLoad() {
    const state = read(); const id = places[state.current] ? state.current : 'museum';
    this.setData({ id, place: places[id], text: id === 'museum' ? guide : '沿着当前景区慢慢走，留意草原生活与自然环境留下的印记。景区的开放安排请以现场公告为准。' });
  },
  toggle() {
    if (this.timer) { clearInterval(this.timer); this.timer = null; this.setData({ playing: false }); return; }
    this.setData({ playing: true });
    this.timer = setInterval(() => {
      const progress = Math.min(100, this.data.progress + 2.4);
      this.setData({ progress });
      if (progress >= 100) { this.stop(); }
    }, 1000);
  },
  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; this.setData({ playing: false }); },
  onHide() { this.stop(); }, onUnload() { this.stop(); },
  ask() { open('ask'); },
  source() { toast('讲解依据本地文旅公开资料样板'); },
});
