<template>
  <div>
    <el-card :bordered="false" shadow="never" class="ivu-mb-16" :body-style="{ padding: 0 }">
      <div class="padding-add">
        <el-form
          ref="searchForm"
          :model="searchForm"
          label-width="80px"
          label-position="right"
          inline
          @submit.native.prevent
        >
          <el-form-item label="创建时间：">
            <el-date-picker
              clearable
              v-model="timeVal"
              type="daterange"
              :editable="false"
              @change="onchangeTime"
              format="yyyy/MM/dd"
              value-format="yyyy/MM/dd"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :picker-options="pickerOptions"
              style="width: 250px"
              class="mr20"
            ></el-date-picker>
          </el-form-item>
          <el-form-item label="搜索：" prop="keyword" label-for="keyword">
            <el-input clearable v-model="searchForm.keyword" placeholder="请输入" class="form_content_width">
              <el-select v-model="searchForm.field_key" slot="prepend" style="width: 120px">
                <el-option value="all" label="全部"></el-option>
                <el-option value="order_id" label="订单号"></el-option>
                <el-option value="pipeline" label="流水线"></el-option>
                <el-option value="origina_filename" label="原始文件名"></el-option>
              </el-select>
            </el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" v-db-click @click="handleSearch">查询</el-button>
            <el-button class="" @click="exportList">导出</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>
    <el-card :bordered="false" shadow="never" :body-style="{ padding: '20px 20px' }">
      <el-table
        :data="recordList"
        ref="table"
        v-loading="loading"
        highlight-current-row
        no-userFrom-text="暂无数据"
        no-filtered-userFrom-text="暂无筛选结果"
      >
        <el-table-column label="ID" min-width="40">
          <template slot-scope="scope">
            <span>{{ scope.row.id }}</span>
          </template>
        </el-table-column>
        <el-table-column label="用户" min-width="110">
          <template slot-scope="scope">
            <span>{{ scope.row.nickname }} / {{ scope.row.uid }}</span>
          </template>
        </el-table-column>
        <el-table-column label="推荐人" min-width="110">
          <template slot-scope="scope">
            <span>{{ formatSpreadInfo(scope.row) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="流水线编号" min-width="280">
          <template slot-scope="scope">
            <span>{{ scope.row.run_id }}</span>
          </template>
        </el-table-column>
        <el-table-column label="类型" min-width="80">
          <template slot-scope="scope">
            <span
              :class="{
                'type-base': scope.row.target !== 'export_optimization',
                'type-plus': scope.row.target === 'export_optimization',
              }"
            >
              {{ scope.row.target == 'export_optimization' ? 'Plus' : 'Base' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="状态" min-width="80">
          <template slot-scope="scope">
            <span :class="getStatusClass(scope.row.status, scope.row.progress)">
              {{ getStatusText(scope.row.status, scope.row.progress) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="进度" min-width="160">
          <template slot-scope="scope">
            <el-progress
              :percentage="scope.row.progress"
              :status="getProgressStatus(scope.row.status, scope.row.progress)"
            ></el-progress>
          </template>
        </el-table-column>
        <el-table-column label="原始文件名" min-width="200">
          <template slot-scope="scope">
            <span>{{ scope.row.origina_filename }}</span>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" min-width="160">
          <template slot-scope="scope">
            <span>{{ scope.row.add_time }}</span>
          </template>
        </el-table-column>
        <el-table-column label="订单号" min-width="160">
          <template slot-scope="scope">
            <span>{{ scope.row.order_id }}</span>
          </template>
        </el-table-column>
        <el-table-column label="实付金额" min-width="100">
          <template slot-scope="scope">
            <span>{{ scope.row.price }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="100" fixed="right">
          <template slot-scope="scope">
            <el-button
              v-if="scope.row.progress === 100 && scope.row.file_id != ''"
              size="mini"
              type="text"
              @click="handleDownload(scope.row)"
              style="margin-left: 10px"
              >下载</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <div class="acea-row row-right page">
        <pagination
          v-if="total"
          :total="total"
          :page.sync="searchForm.page"
          :limit.sync="searchForm.limit"
          @pagination="getList"
        />
      </div>
    </el-card>

    <!-- 查看详情对话框已移除 -->
  </div>
</template>

<script>
import { getBpRecordList } from '@/api/gxhc';
import { exportBpList } from '@/api/export';

// 定义HTTP请求基础URL
const HTTP_REQUEST_URL = 'https://mini.acture-hub.com';

export default {
  name: 'bpRecord',
  data() {
    return {
      dialogVisible: false,
      dialogTitle: '',
      loading: false,
      timeVal: [],
      pickerOptions: this.$timeOptions,
      recordList: [],
      total: 0,
      searchForm: {
        page: 1,
        limit: 10,
        keyword: '',
        field_key: 'all',
        data: '',
      },
      currentRow: {
        id: '',
        uid: '',
        pipeline: '',
        order_id: '',
        target: '',
        run_id: '',
        origina_filename: '',
        origina_file_path: '',
        file_id: '',
        filename: '',
        file_path: '',
        status: '',
        progress: 0,
        is_create: 1,
        run_response: '',
        info_response: '',
        add_time: '',
        last_time: '',
      },
    };
  },
  created() {
    this.getList();
  },
  methods: {
    // 用户导出
    async exportList() {
      this.searchForm.keyword = this.searchForm.keyword || '';
      this.searchForm.field_key = this.searchForm.field_key || '';
      let [th, filekey, data, fileName] = [[], [], [], ''];
      //   let fileName = "";
      let excelData = JSON.parse(JSON.stringify(this.searchForm));
      excelData.page = 1;
      for (let i = 0; i < excelData.page + 1; i++) {
        let lebData = await this.getExcelData(excelData);
        if (!fileName) fileName = lebData.filename;
        if (!filekey.length) {
          filekey = lebData.fileKey;
        }
        if (!th.length) th = lebData.header;
        if (lebData.export.length) {
          data = data.concat(lebData.export);
          excelData.page++;
        } else {
          this.$exportExcel(th, filekey, fileName, data);
          return;
        }
      }
    },
    getExcelData(excelData) {
      return new Promise((resolve, reject) => {
        exportBpList(excelData).then((res) => {
          resolve(res.data);
        });
      });
    },
    formatSpreadInfo(row) {
      // 处理推荐人信息显示
      const infoParts = [];

      // 添加推荐人昵称
      if (row.spread_nickname) {
        infoParts.push(row.spread_nickname);
      }

      // 添加推荐人ID
      if (row.spread_uid) {
        infoParts.push(row.spread_uid);
      }

      // 处理推荐人标签
      if (row.spread_userTag && Array.isArray(row.spread_userTag)) {
        const tagNames = row.spread_userTag.map((tag) => tag.label_name);
        if (tagNames.length > 0) {
          infoParts.push(tagNames.join(','));
        }
      }

      return infoParts.join(' / ');
    },
    getList() {
      this.loading = true;
      const params = {
        page: this.searchForm.page,
        limit: this.searchForm.limit,
        keyword: this.searchForm.keyword,
        field_key: this.searchForm.field_key,
        data: this.searchForm.data,
      };

      getBpRecordList(params)
        .then((response) => {
          this.recordList = response.data.list || response.data;
          this.total = response.data.count || 0;
          this.loading = false;
        })
        .catch((error) => {
          this.$message.error('获取列表失败: ' + (error.msg || error.message || '未知错误'));
          this.loading = false;
        });
    },
    handleSearch() {
      this.searchForm.page = 1;
      this.getList();
    },
    onchangeTime(e) {
      this.searchForm.page = 1;
      this.timeVal = e || [];
      this.searchForm.data = this.timeVal[0] ? (this.timeVal ? this.timeVal.join('-') : '') : '';
      this.getList();
    },
    handleDownload(row) {
      // 修复下载逻辑，使用完整的API URL下载
      if (!row.file_id) {
        this.$message.warning('文件ID不存在，无法下载');
        return;
      }

      try {
        // 构造完整的下载URL
        const downloadUrl = `${HTTP_REQUEST_URL}/api/downloadBpUrl?file_id=${row.file_id}`;

        // 创建一个隐藏的<a>标签用于下载
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = row.filename || `bp_result_${row.id}.zip`;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (error) {
        console.error('下载失败', error);
        this.$message.error('下载失败: ' + (error.message || '未知错误'));
      }
    },
    canDownload(row) {
      // 只有在完成状态下才能下载
      const upperStatus = row.status ? row.status.toUpperCase() : '';
      return ['SUCCEEDED', 'SUCCESS', 'COMPLETED'].includes(upperStatus) && row.file_id;
    },
    getStatusText(status, progress) {
      // 统一转为大写进行比较
      const upperStatus = status ? status.toUpperCase() : '';

      if (progress < 100 && !['FAILED', 'CANCELED'].includes(upperStatus)) {
        return '诊断中';
      } else if (['FAILED', 'CANCELED'].includes(upperStatus)) {
        return '诊断失败';
      } else if (['SUCCEEDED', 'SUCCESS'].includes(upperStatus)) {
        return '诊断成功';
      } else if (upperStatus === 'PENDING') {
        return '待处理';
      } else {
        return status;
      }
    },
    getStatusClass(status, progress) {
      // 统一转为大写进行比较
      const upperStatus = status ? status.toUpperCase() : '';

      if (progress < 100 && !['FAILED', 'CANCELED'].includes(upperStatus)) {
        return 'more-t2';
      } else if (['FAILED', 'CANCELED'].includes(upperStatus)) {
        return 'more-t3';
      } else if (['SUCCEEDED', 'SUCCESS'].includes(upperStatus)) {
        return 'more-t1';
      } else {
        return 'more-t4';
      }
    },
    getProgressStatus(status, progress) {
      const upperStatus = status ? status.toUpperCase() : '';
      if (progress < 100 && !['FAILED', 'CANCELED'].includes(upperStatus)) {
        return '';
      }
      const statusMap = {
        SUCCEEDED: 'success',
        SUCCESS: 'success',
        COMPLETED: 'success',
        FAILED: 'exception',
        CANCELED: 'exception',
      };
      return statusMap[upperStatus] || '';
    },
    formatTimestamp(timestamp) {
      if (!timestamp) return '';
      const date = new Date(timestamp * 1000);
      return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date
        .getDate()
        .toString()
        .padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date
        .getMinutes()
        .toString()
        .padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`;
    },
    handleDialogClose() {
      this.dialogVisible = false;
    },
  },
};
</script>

<style lang="scss" scoped>
.order_box .list {
  font-size: 12px;
  color: #17233d;
  border-bottom: 1px solid #e7eaec;
  margin: 0 10px;
  padding-bottom: 22px;
}
.ivu-form-item {
  margin-left: 10px;
  margin-right: 10px;
}
::v-deep .el-tabs__item {
  height: 54px !important;
  line-height: 54px !important;
}
::v-deep .ivu-form-item-label {
  text-align: left;
  width: 83px !important;
}
::v-deep .ivu-form-item-content {
  margin-left: 83px !important;
}
.order_box .list .title {
  color: #000000;
  font-weight: bold;
}
.order_box .list .row {
  margin-top: 13px;
}
.order_box .list .info {
  color: #515a6e;
}
.tab_data ::v-deep .ivu-form-item-content {
  margin-left: 0 !important;
}
.table_box ::v-deep .ivu-divider-horizontal {
  margin-top: 0px !important;
}
.table_box ::v-deep .ivu-form-item {
  margin-bottom: 15px !important;
}
.tabform {
  margin-bottom: 10px;
}
.Refresh {
  font-size: 12px;
  color: var(--prev-color-primary);
  cursor: pointer;
}

/* 类型标签样式 */
.type-base {
  padding: 4px 8px;
  border-radius: 4px;
  background-color: #f4f4f5;
  color: #909399;
  font-size: 12px;
}

.type-plus {
  padding: 4px 8px;
  border-radius: 4px;
  background-color: #ecf5ff;
  color: #409eff;
  font-weight: bold;
  font-size: 12px;
  border: 1px solid #ecf5ff;
}

/* 状态文本样式 */
.more-t1 {
  color: #67c23a;
}
.more-t2 {
  color: #409eff;
}
.more-t3 {
  color: #f56c6c;
}
.more-t4 {
  color: #909399;
}
</style>
