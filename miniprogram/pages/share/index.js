const { places, sampleCaption } = require('../../lib/data');
const { read, save, open, toast } = require('../../lib/session');

Page({
  data: { caption: sampleCaption, created: false },
  onLoad(options) {
    const state = read();
    const record = state.lastVisit || {};
    const id = places[options.id] ? options.id : (record.id || 'museum');
    const photo = record.photo || '';
    const date = new Date(record.time || Date.now());
    const dateText = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('.') + ' ' + String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0');
    this.setData({ id, place: places[id], photo, previewImage: photo || '/assets/' + places[id].image + '.webp', caption: record.caption || sampleCaption, spot: record.spot || '暖光侧影', dateText, tripTitle: record.tripTitle || '鄂尔多斯旅行' });
  },
  edit(event) { this.setData({ caption: event.detail.value }); },
  copy() { wx.setClipboardData({ data: this.data.caption, success: () => toast('文案已复制') }); },
  createPoster() {
    const ctx = wx.createCanvasContext('poster', this);
    const path = this.data.photo || '/assets/' + this.data.place.image + '.webp';
    ctx.setFillStyle('#fff9ef'); ctx.fillRect(0, 0, 700, 850);
    ctx.drawImage(path, 42, 42, 616, 430);
    ctx.setFillStyle('#492718'); ctx.setFontSize(30); ctx.fillText('蕴城知暖 · 鄂尔多斯', 48, 522);
    ctx.setFontSize(36); ctx.fillText(this.data.place.name, 48, 575);
    ctx.setFontSize(21); ctx.setFillStyle('#765b4a'); ctx.fillText(this.data.dateText + ' · ' + this.data.tripTitle, 48, 616);
    ctx.setFontSize(24);
    const caption = this.data.caption;
    ctx.fillText(caption.slice(0, 20), 48, 664);
    if (caption.length > 20) ctx.fillText(caption.slice(20, 40), 48, 700);
    ctx.setFontSize(22); ctx.fillText(this.data.spot + ' · 机位记录', 48, 748);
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
