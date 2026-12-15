const { places, sampleCaption } = require('../../lib/data');
const { read, save, open, toast } = require('../../lib/session');

const spots = [
  { name: '暖光侧影', detail: '入口东侧 · 16:30–17:30 · 侧身取景', angle: '斜侧 30°', image: '/assets/photo.webp' },
  { name: '草原色廊', detail: '展厅长廊 · 上午光线柔和 · 低机位', angle: '平视 0°', image: '/assets/museum.webp' },
  { name: '铜墙留影', detail: '南侧外墙 · 日落前 · 人物靠画面左侧', angle: '仰拍 15°', image: '/assets/detail-museum.webp' },
];

Page({
  data: { spots, selected: 0, photo: '', place: places.museum },
  onLoad(options) {
    const id = places[options.id] ? options.id : (read().current || 'museum');
    this.setData({ id, place: places[id], spots: spots.map(item => ({ ...item, image: id === 'museum' ? item.image : '/assets/' + places[id].image + '.webp' })) });
  },
  chooseSpot(event) { this.setData({ selected: Number(event.currentTarget.dataset.index) }); },
  choosePhoto() {
    wx.chooseMedia({ count: 1, mediaType: ['image'], sourceType: ['album', 'camera'], success: result => this.setData({ photo: result.tempFiles[0].tempFilePath }) });
  },
  skipPhoto() { this.saveVisit(''); },
  savePhoto() { if (!this.data.photo) return toast('先选一张照片，或直接跳过'); this.saveVisit(this.data.photo); },
  saveVisit(photo) {
    const state = read();
    const record = { id: this.data.id, name: this.data.place.name, time: new Date().toISOString(), spot: this.data.spots[this.data.selected].name, photo, caption: sampleCaption };
    save({ visits: [...state.visits.filter(item => item.id !== record.id || item.photo !== photo), record], lastVisit: record });
    open('share', { id: this.data.id });
  },
});
