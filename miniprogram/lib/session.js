const { initial } = require('./data');
const key = 'yuncheng-native-v1';
const tabPages = ['home', 'trip', 'tour', 'me'];
function read() { return { ...initial, ...(wx.getStorageSync(key) || {}) }; }
function save(values) {
  const next = { ...read(), ...values };
  wx.setStorageSync(key, next);
  return next;
}
function open(page, params = {}) {
  const base = '/pages/' + page + '/index';
  if (tabPages.includes(page)) return wx.switchTab({ url: base });
  const query = Object.keys(params).map(key => key + '=' + encodeURIComponent(params[key])).join('&');
  return wx.navigateTo({ url: base + (query ? '?' + query : '') });
}
function pending(name) { return open('pending', { name }); }
function toast(title) { wx.showToast({ title, icon: 'none' }); }
function openFromEvent(event) {
  const { page, name } = event.currentTarget.dataset;
  if (page) open(page);
  else if (name) pending(name);
}
module.exports = { read, save, open, pending, toast, openFromEvent };
