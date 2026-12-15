const { places, categories, localCategories } = require('../../lib/data');
const { read, save, toast } = require('../../lib/session');
Page({
  onLoad(options) {
    const id = places[options.id] ? options.id : 'museum';
    const state = read();
    const favoriteIds = state.favoriteIds || (state.favorite ? ['museum'] : []);
    this.setData({ id, place: places[id], categories: (id === 'museum' ? categories : localCategories[id] || []).map((item, index) => ({ ...item, key: item.key || id + '-' + index, source: item.source || '本地样板建议，待以政府或景区公开资料核实' })), favorite: favoriteIds.includes(id) });
  },
  favorite() {
    const ids = read().favoriteIds || (read().favorite ? ['museum'] : []);
    const favoriteIds = this.data.favorite ? ids.filter(id => id !== this.data.id) : [...new Set([...ids, this.data.id])];
    save({ favorite: favoriteIds.includes('museum'), favoriteIds }); this.setData({ favorite: favoriteIds.includes(this.data.id) });
    toast(this.data.favorite ? '已收藏' : '已取消收藏');
  },
  recommendation(event) {
    const item = this.data.categories.find(row => row.key === event.currentTarget.dataset.key);
    if (!item) return;
    wx.showModal({ title: item.type + ' · ' + item.title, content: item.description + '\n\n入选理由：' + item.reason + '\n\n资料来源：' + item.source + '\n\n价格和开放信息请以现场为准。', showCancel: false, confirmText: '知道了' });
  },
});
