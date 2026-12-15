import startPages from './content/start.mjs';
import howtoPages from './content/howto.mjs';
import mainPages from './content/main.mjs';
import planningPage from './content/planning.mjs';
import otherPages from './content/other.mjs';
import miniPages from './content/mini.mjs';
import extraPages from './content/extra.mjs';

export const site = {
  name: '双兴供应链 · 管理后台操作手册',
  company: '双兴供应链（SUMSIG）',
  updatedAt: '2026 年 12 月',
  repoUrl: 'https://github.com/QfangY/sumsig-admin-guide',
  pagesUrl: 'https://qfangy.github.io/sumsig-admin-guide/'
};

export const nav = [
  { title: '开始使用', items: ['index', 'start', 'login', 'interface'] },
  { title: '日常操作', items: ['howto-products', 'howto-orders', 'howto-payout', 'howto-partners', 'howto-staff'] },
  { title: '主站模块', items: ['overview', 'partners', 'workers', 'users', 'groups', 'goods', 'orders', 'oplogs', 'settings', 'planning'] },
  { title: '其他站点', items: ['keeper', 'partner'] },
  { title: '其他', items: ['faq'] },
  { title: '小程序 · 员工端', items: ['mini-overview', 'mini-profile', 'mini-plan', 'mini-general', 'mini-workbench', 'mini-orders', 'mini-order-detail', 'mini-messages', 'mini-chat', 'mini-groups', 'mini-review', 'mini-works', 'mini-worksheet'] },
  { title: '额外内容', items: ['extra-maintenance', 'logic-map'] }
];

export const pages = [...startPages, ...howtoPages, ...mainPages, planningPage, ...otherPages, ...miniPages, ...extraPages];
