const { places, categories, localCategories } = require('../../lib/data');
const { read, save, toast, openFromEvent } = require('../../lib/session');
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
  go: openFromEvent,
});
