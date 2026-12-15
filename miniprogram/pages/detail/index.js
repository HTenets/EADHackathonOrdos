const { places, categories } = require('../../lib/data');
const { read, save, toast, openFromEvent } = require('../../lib/session');
Page({
  onLoad(options) {
    const id = places[options.id] ? options.id : 'museum';
    this.setData({ id, place: places[id], categories: id === 'museum' ? categories : [], favorite: id === 'museum' && read().favorite });
  },
  favorite() {
    save({ favorite: !this.data.favorite }); this.setData({ favorite: !this.data.favorite });
    toast(this.data.favorite ? '已收藏' : '已取消收藏');
  },
  go: openFromEvent,
});
