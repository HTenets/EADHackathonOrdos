const { places, sampleCaption } = require('../../lib/data');
const { read, save, open, toast } = require('../../lib/session');

Page({
  data: { caption: sampleCaption, created: false },
  onLoad(options) {
    const state = read();
    const record = state.lastVisit || {};
    const id = places[options.id] ? options.id : (record.id || 'museum');
    const photo = record.photo || '';
    this.setData({ id, place: places[id], photo, previewImage: photo || '/assets/' + places[id].image + '.webp', caption: record.caption || sampleCaption, spot: record.spot || '暖光侧影' });
  },
  edit(event) { this.setData({ caption: event.detail.value }); },
  copy() { wx.setClipboardData({ data: this.data.caption, success: () => toast('文案已复制') }); },
  createPoster() {
    const ctx = wx.createCanvasContext('poster', this);
    const path = this.data.photo || '/assets/' + this.data.place.image + '.webp';
    ctx.setFillStyle('#fff9ef'); ctx.fillRect(0, 0, 700, 850);
    ctx.drawImage(path, 42, 42, 616, 430);
    ctx.setFillStyle('#492718'); ctx.setFontSize(30); ctx.fillText('蕴城知暖 · 鄂尔多斯', 48, 530);
    ctx.setFontSize(36); ctx.fillText(this.data.place.name, 48, 594);
    ctx.setFontSize(25); ctx.setFillStyle('#765b4a');
    const caption = this.data.caption.slice(0, 26);
    ctx.fillText(caption, 48, 652);
    ctx.setFontSize(22); ctx.fillText(this.data.spot + ' · 机位记录', 48, 712);
    ctx.draw(false, () => wx.canvasToTempFilePath({ canvasId: 'poster', width: 700, height: 850, destWidth: 1400, destHeight: 1700,
      success: result => this.setData({ poster: result.tempFilePath, created: true }), fail: () => toast('海报生成失败，请稍后再试') }, this));
  },
  savePoster() {
    if (!this.data.poster) return this.createPoster();
    wx.saveImageToPhotosAlbum({ filePath: this.data.poster, success: () => toast('海报已保存'), fail: err => { if (err.errMsg && err.errMsg.includes('auth')) wx.openSetting({}); else toast('保存失败，请检查相册权限'); } });
  },
  toVideo() { save({ lastVisit: { ...read().lastVisit, caption: this.data.caption } }); open('video'); },
  onShareAppMessage() { return { title: this.data.place.name + ' · 蕴城知暖', path: '/pages/tour/index' }; },
});
