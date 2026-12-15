const { places, timeline, generate } = require('../../lib/data');
const { read, save, open, toast } = require('../../lib/session');
Page({
  onLoad() { const state = read(); this.setData({ prompt: state.prompt, note: '调整站点后会重新计算样板时间。' }); this.display(state.stops); },
  display(ids) { this.setData({ ids, rows: [...timeline(ids.filter(id => id !== 'desert')), ...timeline(ids.filter(id => id === 'desert'))] }); },
  command() {
    wx.showModal({ title: '补充调整需求', editable: true, placeholderText: '例如，先去湖，预算 600 元', success: reply => {
      if (!reply.confirm || !reply.content.trim()) return;
      const draft = generate(reply.content.trim(), read().districts, read());
      if (!draft.stops.length) return toast('该需求暂无可用路线样板');
      this.setData({ prompt: draft.prompt, note: draft.note, budget: draft.budget });
      this.display(draft.stops);
    } });
  },
  move(event) {
    const { id, offset } = event.currentTarget.dataset;
    const ids = this.data.ids.slice();
    const from = ids.indexOf(id);
    const to = from + Number(offset);
    if (to < 0 || to >= ids.length || places[ids[from]].district !== places[ids[to]].district) return;
    [ids[from], ids[to]] = [ids[to], ids[from]];
    this.display(ids);
  },
  remove(event) {
    if (this.data.ids.length === 1) return toast('至少保留一站');
    this.display(this.data.ids.filter(id => id !== event.currentTarget.dataset.id));
  },
  replace(event) {
    const id = event.currentTarget.dataset.id;
    const choices = Object.keys(places).filter(key => !this.data.ids.includes(key) && places[key].district === places[id].district);
    if (!choices.length) return toast('当前旗区暂无其他样板站点');
    wx.showActionSheet({ itemList: choices.map(key => places[key].name), success: result => {
      this.display(this.data.ids.map(key => key === id ? choices[result.tapIndex] : key));
    } });
  },
  map() { open('route', { stops: this.data.ids.join(',') }); },
  apply() {
    const state = read();
    save({ stops: this.data.ids, prompt: this.data.prompt, budget: this.data.budget || state.budget, note: '已更新停留时间和交通耗时。', arrived: false });
    open('trip');
  },
});
