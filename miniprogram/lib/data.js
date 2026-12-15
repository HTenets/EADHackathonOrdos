const districts = ['康巴什区', '东胜区', '达拉特旗', '准格尔旗', '伊金霍洛旗', '杭锦旗', '鄂托克旗', '鄂托克前旗', '乌审旗'];
const places = {
  museum: { name: '鄂尔多斯市博物院', image: 'museum-thumb', minutes: 90, district: '康巴什区' },
  theatre: { name: '鄂尔多斯大剧院', image: 'theatre', minutes: 30, district: '康巴什区' },
  lake: { name: '乌兰木伦湖', image: 'lake', minutes: 60, district: '康巴什区' },
  desert: { name: '响沙湾', image: 'desert', minutes: 120, district: '达拉特旗' },
};
const samplePrompt = '两天预算800元，想看草原文化，也想去沙漠走走。';
const sampleCaption = '原来光落在古铜色的墙上，也会像水一样流动。今天，在康巴什收集了一整个秋天。';
const guide = '这里的古铜色外墙像草原上的磐石。建筑外观让人联想到大漠中风化的岩石。看完建筑，可以留意展陈中的蒙古族服饰和鄂尔多斯青铜文化。';
const categories = [
  { type: '吃', title: '蒙古奶茶', description: '咸香奶味，逛完展暖暖胃。', image: 'tea', key: 'food' },
  { type: '住', title: '乌兰木伦湖畔住宿', description: '看湖景，傍晚散步就能回去。', image: 'hotel', key: 'hotel' },
  { type: '行', title: '步行去大剧院', description: '沿途看蒙古族头饰造型的建筑。', image: 'theatre', key: 'theatre' },
  { type: '游', title: '蒙古族服饰展陈', description: '从衣襟与刺绣读懂草原生活。', image: 'costume', key: 'culture' },
  { type: '购', title: '康巴什麦秆画', description: '麦秆拼出草原风光，轻巧好带。', image: 'craft', key: 'shop' },
];
const clips = [
  { time: '00:00 – 00:04', text: '远景 · 从树梢摇到博物院', subtitle: '秋天从一片金黄开始。', image: 'clip-1' },
  { time: '00:04 – 00:09', text: '特写 · 沿古铜色外墙平移', subtitle: '光在墙上慢慢流动。', image: 'clip-2' },
  { time: '00:09 – 00:15', text: '背影 · 跟拍走上台阶', subtitle: '走进去，听草原的故事。', image: 'clip-3' },
];
const initial = {
  prompt: samplePrompt, districts: ['康巴什区', '达拉特旗'], stops: ['museum', 'theatre', 'lake', 'desert'],
  budget: 800, discounted: false, note: '', favorite: false, visits: [], clips,
  arrived: false,
};
function expenseRows(discounted, stops = initial.stops) {
  const overnight = stops.includes('desert') && stops.some(id => id !== 'desert');
  return [
    { label: '餐饮', detail: overnight ? '两天用餐' : '当日用餐', cost: overnight ? 160 : 80 },
    { label: '住宿', detail: overnight ? (discounted ? '标准间一晚' : '酒店一晚') : '当日往返', cost: overnight ? (discounted ? 180 : 240) : 0 },
    { label: '交通', detail: '市内及往返', cost: stops.includes('desert') ? 120 : 40 },
    { label: '游览', detail: stops.includes('desert') ? '沙漠体验' : '市区游览', cost: stops.includes('desert') ? 120 : 0 },
    { label: '购物', detail: discounted ? '已取消预留' : '手作纪念品', cost: discounted ? 0 : 40 },
  ];
}
function spent(state) { return expenseRows(state.discounted, state.stops).reduce((sum, row) => sum + row.cost, 0); }
function time(minutes) { return String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0'); }
function timeline(ids) {
  let cursor = ids[0] === 'desert' ? 600 : 840;
  return ids.map((id, index) => {
    const item = places[id];
    const last = ids[index - 1];
    const transfer = index ? (id === 'lake' || last === 'lake' ? 20 : 10) : 0;
    cursor += transfer;
    const start = time(cursor);
    cursor += item.minutes;
    return { id, ...item, start, end: time(cursor), transfer, mode: transfer === 20 ? '打车' : '步行' };
  });
}
function generate(prompt, selected, state) {
  const short = /半天|当日|一天|两小时|三小时|[23]\s*小时/.test(prompt);
  const compact = /两小时|2\s*小时|轻松|少走/.test(prompt);
  const explicit = districts.filter(name => prompt.includes(name.replace(/[区旗]$/, '')));
  const requested = explicit.length ? explicit : selected;
  const hasSample = requested.some(name => name === '康巴什区' || name === '达拉特旗');
  let stops = requested.includes('康巴什区') ? ['museum', 'theatre', 'lake'] : [];
  if (compact || /不去大剧院/.test(prompt)) stops = stops.filter(id => id !== 'theatre');
  if (compact && stops.length > 1) stops = /湖|自然/.test(prompt) ? ['lake'] : ['museum'];
  if (/先去湖|湖边优先|先去乌兰木伦湖/.test(prompt) && stops.includes('lake')) stops = ['lake', ...stops.filter(id => id !== 'lake')];
  if (requested.includes('达拉特旗') && (!short || !stops.length) && !/不去沙漠|不去达拉特/.test(prompt)) stops.push('desert');
  const result = prompt.match(/(?:预算\s*(?:压到|改为|不超过)?\s*|[￥¥]\s*)(\d+)|(\d+)\s*(?:元|块)/);
  const amount = result ? Number(result[1] || result[2]) : state.budget;
  const missing = requested.filter(name => !['康巴什区', '达拉特旗'].includes(name));
  return {
    prompt, districts: requested, stops, budget: amount > 0 ? Math.min(999999, amount) : state.budget, arrived: false, discounted: false,
    note: !hasSample ? '所选旗区的路线样板待补充。' : (short ? '已按短程需求安排。' : '已按需求生成样板路线。') + (missing.length ? '待补充：' + missing.join('、') + '。' : ''),
  };
}
const answers = [
  [/厕所|卫生间|洗手间|无障碍|老人|入口/, '离入口的步行距离因所在位置而异。到入口服务台后，可问最近的卫生间和无障碍通道。开放情况请以现场指引为准。'],
  [/开放|几点|闭馆|预约|票/, '请以博物院当天公告为准，出发前确认开放、预约与入馆安排。'],
  [/等|堵|人多|排队/, '暂无实时排队数据。入口排队较久时，可以先在广场看建筑外观，再向工作人员确认。'],
  [/馆藏|历史|服饰|青铜|建筑/, guide],
  [/吃|奶茶|美食/, '可在周边体验蒙古奶茶。店铺营业时间与价格请以现场为准。'],
  [/路线|湖|下站|下一站|怎么走/, '样板行程包含博物院、大剧院与乌兰木伦湖。可从行程页进入动线预览。'],
];
function answer(question) {
  const match = answers.find(([pattern]) => pattern.test(question));
  return match ? match[1] : '本地资料暂时没有这条信息。可以问我如何入馆、有没有无障碍通道，或下一站怎么走。';
}
module.exports = { districts, places, samplePrompt, sampleCaption, guide, categories, initial, expenseRows, spent, timeline, generate, answer, time };
