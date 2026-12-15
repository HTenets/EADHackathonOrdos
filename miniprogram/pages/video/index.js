const { read, save, toast } = require('../../lib/session');
const { places } = require('../../lib/data');

Page({
  data: { selected: 0, clips: [] },
  onLoad() {
    const state = read(); const visit = state.lastVisit || {};
    const clips = (state.clips || []).map((item, index) => ({ ...item, src: item.custom || (item.image && (item.image.startsWith('/') || item.image.startsWith('wxfile://'))) ? item.image : '/assets/' + item.image + '.webp', active: index === 0 }));
    this.setData({ clips, caption: visit.caption || '', id: visit.id || 'museum', place: places[visit.id] || places.museum, current: clips[0], videoSrc: '/assets/story-sample.mp4', durationText: '00:15', elapsedText: '00:00', elapsed: 0 });
  },
  onReady() { this.video = wx.createVideoContext('story-video', this); },
  pick(event) {
    const selected = Number(event.currentTarget.dataset.index);
    this.setData({ selected, current: { ...this.data.clips[selected] }, clips: this.data.clips.map((item, index) => ({ ...item, active: index === selected })) });
  },
  replace(event) {
    const selected = Number(event.currentTarget.dataset.index);
    wx.chooseMedia({ count: 1, mediaType: ['image'], sourceType: ['album'], success: result => {
      const tempFilePath = result.tempFiles[0].tempFilePath;
      wx.saveFile({ tempFilePath, success: saved => {
        const clips = this.data.clips.map((item, index) => index === selected ? { ...item, image: saved.savedFilePath, src: saved.savedFilePath, custom: true } : item);
        this.setData({ clips, selected, current: clips[selected] });
      }, fail: () => toast('素材保存失败，请重试') });
    } });
  },
  edit(event) { this.setData({ caption: event.detail.value }); },
  timeUpdate(event) {
    const elapsed = Math.floor(event.detail.currentTime || 0);
    const selected = Math.min(2, Math.floor(elapsed / 5));
    this.setData({ elapsed, elapsedText: '00:' + String(elapsed).padStart(2, '0'), selected, current: this.data.clips[selected], clips: this.data.clips.map((item, index) => ({ ...item, active: index === selected })) });
  },
  ended() { this.setData({ elapsed: 0, elapsedText: '00:00' }); },
  failed() { toast('视频样片暂时无法播放'); },
  saveScript() {
    save({ lastVisit: { ...read().lastVisit, caption: this.data.caption }, clips: this.data.clips.map(({ active, src, ...item }) => item) });
    toast('分镜脚本与素材已保存');
  },
});
