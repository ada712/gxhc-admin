// +----------------------------------------------------------------------
// | CRMEB [ CRMEB赋能开发者，助力企业发展 ]
// +----------------------------------------------------------------------
// | Copyright (c) 2016~2023 https://www.crmeb.com All rights reserved.
// +----------------------------------------------------------------------
// | Licensed CRMEB并不是自由软件，未经许可不能去掉CRMEB相关版权
// +----------------------------------------------------------------------
// | Author: CRMEB Team <admin@crmeb.com>
// +----------------------------------------------------------------------

import request from '@/libs/request';

// 直播申请列表
export function getLiveApplyList(params) {
  return request({
    url: '/apply_live/list',
    method: 'get',
    params
  });
}

// 直播申请详情
export function getLiveApplyDetail(id) {
  return request({
    url: `/apply_live/detail/${id}`,
    method: 'get'
  });
}

/**
 * 积分统计列表
 * @param {com} data
 */
export function pointRecordList(data) {
  return request({
    url: 'marketing/energy_record',
    method: 'get',
    params: data,
  });
}

/**
 * @description 积分备注
 * @param {Number} param data.id {Number} 订单id
 * @param {String} param data.remark {String} 备注信息
 */
export function setPointRecordMark(id, data) {
  return request({
    url: `marketing/energy_record/remark/${id}`,
    method: 'post',
    data,
  });
}

export function getBpRecordList(data) {
  return request({
    url: 'bp/get_list',
    method: 'get',
    params: data,
  });
}

export function getBpOrderList(data) {
  return request({
    url: 'bp/get_order_list',
    method: 'get',
    params: data,
  });
}

export function getFeedBackList(data) {
  return request({
    url: 'bp/get_feedback_list',
    method: 'get',
    params: data,
  });
}

export function getShareList(data) {
  return request({
    url: 'bp/get_share_list',
    method: 'get',
    params: data,
  });
}

