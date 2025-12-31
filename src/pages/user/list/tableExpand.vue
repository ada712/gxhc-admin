<template>
  <div>
    <el-row class="expand-row">
      <el-col :span="6">
        <span class="expand-key">首次访问：</span>
        <span class="expand-value"> {{ row.add_time | formatDate }}</span>
      </el-col>
      <el-col :span="6">
        <span class="expand-key">近次访问：</span>
        <span class="expand-value">{{ row.last_time | formatDate }}</span>
      </el-col>
      <el-col :span="6">
        <span class="expand-key">身份证号：</span>
        <span class="expand-value">{{ row.card_id }}</span>
      </el-col>
      <el-col :span="6">
        <span class="expand-key">真实姓名：</span>
        <span class="expand-value">{{ row.real_name }}</span>
      </el-col>
    </el-row>
    <el-row class="expand-row">
      <el-col :span="6">
        <span class="expand-key">标签：</span>
        <span class="expand-value">{{ row.labels }}</span>
      </el-col>
      <el-col :span="6">
        <span class="expand-key">生日：</span>
        <span class="expand-value">{{ row.birthday }}</span>
      </el-col>
      <el-col :span="6">
        <span class="expand-key">推荐人：</span>
        <span class="expand-value">{{ row.spread_uid_nickname }}</span>
      </el-col>
      <el-col :span="6">
        <span class="expand-key">地址：</span>
        <span class="expand-value">{{ row.addres }}</span>
      </el-col>
    </el-row>
    <el-row class="expand-row">
      <el-col :span="6">
        <span class="expand-key">分组：</span>
        <span class="expand-value">{{ row.group_id }}</span>
      </el-col>
      <el-col :span="6">
        <span class="expand-key">用户等级：</span>
        <span class="expand-value">{{ row.level }}</span>
      </el-col>
      <el-col :span="6">
        <span class="expand-key">备注：</span>
        <span class="expand-value">{{ row.mark }}</span>
      </el-col>
    </el-row>
    
    <!-- 用户认证信息 -->
    <div v-if="row.authInfo">
      <el-row class="expand-row">
        <el-col :span="24">
          <h4 style="margin: 10px 0; color: #1890ff;">认证信息</h4>
        </el-col>
      </el-row>
      <el-row class="expand-row">
        <el-col :span="6">
          <span class="expand-key">身份类型：</span>
          <span class="expand-value">
            {{
              row.authInfo.identity_type == 'finance' 
                ? '金融行业从业者' 
                : row.authInfo.identity_type == 'entreprene' 
                  ? '创业者' 
                  : row.authInfo.identity_type
            }}
          </span>
        </el-col>
        <el-col :span="6">
          <span class="expand-key">机构名称：</span>
          <span class="expand-value">{{ row.authInfo.institution }}</span>
        </el-col>
        <el-col :span="6">
          <span class="expand-key">机构类型：</span>
          <span class="expand-value">{{ row.authInfo.institution_type }}</span>
        </el-col>
        <el-col :span="6">
          <span class="expand-key">公司名称：</span>
          <span class="expand-value">{{ row.authInfo.company_name }}</span>
        </el-col>
      </el-row>
      <el-row class="expand-row">
        <el-col :span="6">
          <span class="expand-key">岗位：</span>
          <span class="expand-value">{{ row.authInfo.business_position }}</span>
        </el-col>
        <el-col :span="12">
          <span class="expand-key">投资领域：</span>
          <span class="expand-value">{{ row.authInfo.industry }}</span>
        </el-col>
      </el-row>
      <el-row class="expand-row" v-if="row.authInfo.business_card || row.authInfo.business_card2">
        <el-col :span="12">
          <span class="expand-key">名片1：</span>
          <span class="expand-value" v-if="row.authInfo.business_card">
            <el-image 
              :src="row.authInfo.business_card" 
              style="width: 100px; height: 100px"
              :preview-src-list="[row.authInfo.business_card]"
              fit="cover"
            ></el-image>
          </span>
        </el-col>
        <el-col :span="12">
          <span class="expand-key">名片2：</span>
          <span class="expand-value" v-if="row.authInfo.business_card2">
            <el-image 
              :src="row.authInfo.business_card2" 
              style="width: 100px; height: 100px"
              :preview-src-list="[row.authInfo.business_card2]"
              fit="cover"
            ></el-image>
          </span>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script>
import { formatDate } from '@/utils/validate';
export default {
  name: 'table-expand',
  filters: {
    formatDate(time) {
      if (time !== 0) {
        let date = new Date(time * 1000);
        return formatDate(date, 'yyyy-MM-dd hh:mm');
      }
    },
  },
  props: {
    row: Object,
  },
};
</script>

<style scoped>
.expand-row {
  margin-bottom: 16px;
  /* margin-left: 20px; */
}

.expand-key {
  font-weight: bold;
  color: #606266;
}

.expand-value {
  color: #909399;
}
</style>