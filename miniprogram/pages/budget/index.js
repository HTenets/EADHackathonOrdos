const { expenseRows, spent } = require('../../lib/data');
const { read, save, open, toast } = require('../../lib/session');
Page({
  onShow() {
    const state = read();
    const base = spent({ ...state, discounted: false });
    const adjusted = spent({ ...state, discounted: true });
    this.setData({ budget: state.budget, base, adjusted, balance: state.budget - base, remaining: state.budget - adjusted,
      rows: expenseRows(false, state.stops), savings: base - adjusted, hasHotel: expenseRows(false, state.stops)[1].cost > 0,
      applied: state.discounted });
  },
  change() {
    wx.showModal({ title: '修改预算', editable: true, placeholderText: '请输入金额（元）', success: result => {
      if (!result.confirm) return;
      const budget = Number(result.content);
      if (!Number.isInteger(budget) || budget < 1 || budget > 999999) return toast('请输入有效的预算金额');
      save({ budget });
      this.onShow();
    } });
  },
  apply() { save({ discounted: true }); open('trip'); toast('已应用预算建议'); },
});
