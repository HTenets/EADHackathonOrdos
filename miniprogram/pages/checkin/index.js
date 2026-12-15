const { places, sampleCaption } = require('../../lib/data');
const { read, save, open, toast } = require('../../lib/session');

const spots = [
  { name: '暖光侧影', location: '主入口广场左侧台阶', light: '14:00–16:00 午后侧光', angle: '低机位仰拍，人物靠左', image: '/assets/photo.webp' },
  { name: '草原色廊', location: '展厅长廊', light: '上午光线柔和', angle: '平视取景', image: '/assets/museum.webp' },
  { name: '铜墙留影', location: '南侧外墙', light: '日落前暖光', angle: '斜侧取景，人物靠左', image: '/assets/detail-museum.webp' },
];

Page({
  data: { spots, selected: 0, photo: '', place: places.museum },
  onLoad(options) {
    const id = places[options.id] ? options.id : (read().current || 'museum');
    this.setData({ id, place: places[id], spots: spots.map(item => ({ ...item, image: id === 'museum' ? item.image : '/assets/' + places[id].image + '.webp' })) });
  },
  chooseSpot(event) { this.setData({ selected: Number(event.currentTarget.dataset.index) }); },
  changeSpot() { const selected = (this.data.selected + 1) % this.data.spots.length; this.setData({ selected }); },
  choosePhoto(event) {
    const sourceType = event.currentTarget.dataset.source || 'album';
    wx.chooseMedia({ count: 1, mediaType: ['image'], sourceType: [sourceType], success: result => this.setData({ photo: result.tempFiles[0].tempFilePath }) });
  },
  skipPhoto() { this.saveVisit(''); },
  savePhoto() { if (!this.data.photo) return toast('先选一张照片，或直接跳过'); this.saveVisit(this.data.photo); },
  saveVisit(photo) {
    if (photo) {
      return wx.saveFile({ tempFilePath: photo, success: result => this.recordVisit(result.savedFilePath), fail: () => toast('照片保存失败，可以跳过照片打卡') });
    }
    this.recordVisit('');
  },
  recordVisit(photo) {
    const state = read();
    const tripTitle = state.districts.includes('达拉特旗') ? '鄂尔多斯两日游' : this.data.place.district + '一日游';
    const record = { id: this.data.id, name: this.data.place.name, time: new Date().toISOString(), tripTitle, route: state.districts.join(' · '), spot: this.data.spots[this.data.selected].name, photo, caption: sampleCaption };
    save({ visits: [...state.visits, record], lastVisit: record });
    open('share', { id: this.data.id });
  },
});
