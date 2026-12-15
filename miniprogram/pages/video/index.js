const { read, save, toast } = require('../../lib/session');
const { places } = require('../../lib/data');

Page({
  data: { playing: false, selected: 0, duration: 15, clips: [] },
  onLoad() {
    const state = read(); const visit = state.lastVisit || {};
    const clips = (state.clips || []).map((item, index) => ({ ...item, active: index === 0 }));
    this.setData({ clips, caption: visit.caption || '', id: visit.id || 'museum', place: places[visit.id] || places.museum, current: clips[0] });
  },
  pick(event) {
    const selected = Number(event.currentTarget.dataset.index);
    this.setData({ selected, current: { ...this.data.clips[selected] }, clips: this.data.clips.map((item, index) => ({ ...item, active: index === selected })) });
  },
  edit(event) { this.setData({ caption: event.detail.value }); },
  toggle() {
    if (this.timer) { clearInterval(this.timer); this.timer = null; this.setData({ playing: false }); return; }
    this.setData({ playing: true, elapsed: 0 });
    this.timer = setInterval(() => {
      const elapsed = (this.data.elapsed || 0) + 1;
      if (elapsed >= 15) { clearInterval(this.timer); this.timer = null; this.setData({ elapsed: 15, playing: false }); }
      else this.setData({ elapsed, selected: Math.min(2, Math.floor(elapsed / 5)), current: this.data.clips[Math.min(2, Math.floor(elapsed / 5))] });
    }, 1000);
  },
  onHide() { this.stop(); }, onUnload() { this.stop(); },
  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; if (this.data.playing) this.setData({ playing: false }); },
  saveScript() { save({ lastVisit: { ...read().lastVisit, caption: this.data.caption }, clips: this.data.clips }); toast('脚本已保存'); },
  export() { this.saveScript(); toast('已保存分镜脚本，可按分镜拍摄后剪辑'); },
});
