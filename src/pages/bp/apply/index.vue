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
          <el-form-item label="申请时间：">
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
              <el-select v-model="searchForm.field_key" slot="prepend" style="width: 100px">
                <el-option value="all" label="全部"></el-option>
                <el-option value="name" label="申请人"></el-option>
                <el-option value="project_name" label="项目名称"></el-option>
                <el-option value="contact" label="联系方式"></el-option>
              </el-select>
            </el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" v-db-click @click="handleSearch">查询</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>
    <el-card :bordered="false" shadow="never" :body-style="{ padding: '20px 20px' }">
      <el-table
        :data="applyList"
        ref="table"
        v-loading="loading"
        highlight-current-row
        no-userFrom-text="暂无数据"
        no-filtered-userFrom-text="暂无筛选结果"
      >
        <el-table-column label="申请编号" min-width="120">
          <template slot-scope="scope">
            <span>{{ scope.row.id }}</span>
          </template>
        </el-table-column>
        <el-table-column label="用户" min-width="100">
          <template slot-scope="scope">
            <span>{{ scope.row.nickname }}</span>
          </template>
        </el-table-column>
        <el-table-column label="用户电话" min-width="100">
          <template slot-scope="scope">
            <span>{{ scope.row.phone }}</span>
          </template>
        </el-table-column>
        <el-table-column label="申请人" min-width="100">
          <template slot-scope="scope">
            <span>{{ scope.row.name }}</span>
          </template>
        </el-table-column>
        <el-table-column label="项目名称" min-width="150">
          <template slot-scope="scope">
            <span>{{ scope.row.project_name }}</span>
          </template>
        </el-table-column>
        <el-table-column label="是否公开" min-width="100">
          <template slot-scope="scope">
            <span>{{ scope.row.agree_public == '1' ? '是' : '否' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="预计日期" min-width="120">
          <template slot-scope="scope">
            <span>{{ scope.row.expected_date }}</span>
          </template>
        </el-table-column>
        <el-table-column label="预计时间" min-width="120">
          <template slot-scope="scope">
            <span>{{ scope.row.expected_time }}</span>
          </template>
        </el-table-column>
        <el-table-column label="接受调整" min-width="100">
          <template slot-scope="scope">
            <span>{{ scope.row.accept_adjust == '1' ? '是' : '否' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="联系方式" min-width="120">
          <template slot-scope="scope">
            <span>{{ scope.row.contact }}</span>
          </template>
        </el-table-column>
        <el-table-column label="申请时间" min-width="150">
          <template slot-scope="scope">
            <span>{{ scope.row.add_time }}</span>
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
  </div>
</template>

<script>
import { getLiveApplyList, getLiveApplyDetail } from '@/api/gxhc';

export default {
  name: 'liveApply',
  data() {
    return {
      dialogVisible: false,
      dialogTitle: '',
      dialogType: '', // view, edit
      isEdit: false,
      loading: false,
      timeVal: [],
      pickerOptions: this.$timeOptions,
      applyList: [],
      total: 0,
      searchForm: {
        page: 1,
        limit: 15,
        keyword: '',
        field_key: 'all',
        data: '',
      },
      currentRow: {
        id: '',
        name: '',
        project_name: '',
        agree_public: '',
        expected_date: '',
        expected_time: '',
        accept_adjust: '',
        contact: '',
        create_time: '',
      },
      formRules: {
        name: [{ required: true, message: '请输入申请人', trigger: 'blur' }],
        project_name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
        agree_public: [{ required: true, message: '请选择是否公开', trigger: 'change' }],
        expected_date: [{ required: true, message: '请选择预计日期', trigger: 'change' }],
        expected_time: [{ required: true, message: '请选择预计时间', trigger: 'change' }],
        accept_adjust: [{ required: true, message: '请选择是否接受时间调整', trigger: 'change' }],
        contact: [
          { required: true, message: '请输入联系方式', trigger: 'blur' },
          { pattern: /^1[3-9]\d{9}$|^(\d{3,4}-?)?\d{7,8}$/, message: '请输入正确的手机号或电话号码', trigger: 'blur' },
        ],
      },
    };
  },
  created() {
    this.getList();
  },
  methods: {
    getList() {
      this.loading = true;
      const params = {
        page: this.searchForm.page,
        limit: this.searchForm.limit,
        keyword: this.searchForm.keyword,
        field_key: this.searchForm.field_key,
        data: this.searchForm.data,
      };

      getLiveApplyList(params)
        .then((response) => {
          this.applyList = response.data.list || response.data;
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
    handleView(row) {
      this.loading = true;
      getLiveApplyDetail(row.id)
        .then((response) => {
          this.dialogTitle = '查看申请';
          this.dialogType = 'view';
          this.isEdit = false;
          this.currentRow = response.data;
          this.dialogVisible = true;
          this.loading = false;
        })
        .catch((error) => {
          this.$message.error('获取详情失败: ' + (error.msg || error.message || '未知错误'));
          this.loading = false;
        });
    },
    handleEdit(row) {
      this.loading = true;
      getLiveApplyDetail(row.id)
        .then((response) => {
          this.dialogTitle = '编辑申请';
          this.dialogType = 'edit';
          this.isEdit = true;
          this.currentRow = response.data;
          this.dialogVisible = true;
          this.loading = false;
        })
        .catch((error) => {
          this.$message.error('获取详情失败: ' + (error.msg || error.message || '未知错误'));
          this.loading = false;
        });
    },
    handleDelete(row) {
      this.$confirm('确定删除该申请吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        // deleteLiveApply(row.id)
        //   .then(response => {
        //     this.$message.success('删除成功');
        //     this.getList();
        //   })
        //   .catch(error => {
        //     this.$message.error('删除失败: ' + (error.msg || error.message || '未知错误'));
        //   });
      });
    },
    submitForm() {
      this.$refs.applyForm.validate((valid) => {
        if (valid) {
          // 这里应该调用更新接口，但由于没有提供更新接口，暂时使用模拟
          this.$message.success('提交成功');
          this.dialogVisible = false;
          this.getList();
        }
      });
    },
    handleDialogClose() {
      this.$refs.applyForm.resetFields();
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
</style>
