const { answer } = require('../../lib/data');
Page({
  data: { draft: '', quick: ['无障碍入口', '卫生间位置', '场馆开放'], messages: [] },
  onLoad(options) {
    if (!options.q) return;
    this.send({ currentTarget: { dataset: { question: options.q } } });
  },
  input(event) { this.setData({ draft: event.detail.value }); },
  send(event) {
    const value = event.currentTarget.dataset.question || this.data.draft.trim();
    if (!value) return;
    const index = this.data.messages.length + 1;
    this.setData({ draft: '', messages: [...this.data.messages, { index, question: value, reply: answer(value) }], scrollInto: 'answer-' + index });
  },
  source() { wx.showModal({ title: '资料来源', content: '康巴什区政府文旅资料和景区现场信息。当前使用本地样板问答。', showCancel: false }); },
});
