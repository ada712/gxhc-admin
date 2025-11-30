// +---------------------------------------------------------------------
// | CRMEB [ CRMEB赋能开发者，助力企业发展 ]
// +---------------------------------------------------------------------
// | Copyright (c) 2016~2023 https://www.crmeb.com All rights reserved.
// +---------------------------------------------------------------------
// | Licensed CRMEB并不是自由软件，未经许可不能去掉CRMEB相关版权
// +---------------------------------------------------------------------
// | Author: CRMEB Team <admin@crmeb.com>
// +---------------------------------------------------------------------

import LayoutMain from '@/layout';
import setting from '@/setting';
let routePre = setting.routePre;

const pre = 'bp_';

export default {
  path: routePre + '/bp',
  name: 'bp',
  header: 'bp',
  redirect: {
    name: `${pre}list`,
  },
  component: LayoutMain,
  children: [
    {
      path: 'apply/live',
      name: `${pre}invoice`,
      meta: {
        auth: ['admin-bp-apply-live'],
        title: '直播申请',
      },
      component: () => import('@/pages/bp/apply/index'),
    },
  ],
};
