const { districts, generate } = require('../../lib/data');
const { read, save, open, toast } = require('../../lib/session');
Page({
  data: { prompt: '', flags: [] },
  onLoad() {
    const state = read();
    this.setData({ prompt: state.prompt });
    this.select(state.districts);
  },
  select(selected) { this.setData({ selected, flags: districts.map(name => ({ name, on: selected.includes(name) })) }); },
  toggle(event) {
    const name = event.currentTarget.dataset.name;
    const selected = this.data.selected;
    this.select(selected.includes(name) ? selected.filter(item => item !== name) : [...selected, name]);
  },
  input(event) { this.setData({ prompt: event.detail.value }); },
  voice() {
    wx.showModal({ title: '语音输入示例', content: '下午只玩两小时，预算 300 元，想在湖边走走。', confirmText: '使用示例', success: result => {
      if (result.confirm) {
        this.select(['康巴什区']);
        this.setData({ prompt: '下午只玩两小时，预算 300 元，想在湖边走走。' });
      }
    } });
  },
  submit() {
    const { prompt, selected } = this.data;
    if (!prompt.trim() || !selected.length) return toast('请输入需求并选择旗区');
    save(generate(prompt.trim(), selected, read()));
    open('trip');
  },
});
