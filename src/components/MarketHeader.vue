<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  stats: {
    type: Object,
    required: true,
  },
  recentStats: {
    type: Object,
    required: true,
  },
});

defineEmits(['reset-data']);

const activeTooltip = ref(null);

function showTooltip(key) {
  activeTooltip.value = key;
}

function hideTooltip() {
  activeTooltip.value = null;
}

const metricConfig = computed(() => [
  {
    key: 'newSkillsThisWeek',
    label: '本周新增技能',
    tooltip: `统计本周一（${props.recentStats.weekStartLabel}）起新发布的技能数量。`,
  },
  {
    key: 'completedThisWeek',
    label: '本周完成交换',
    tooltip: `统计本周一（${props.recentStats.weekStartLabel}）起标记为「已完成」的交换次数。`,
  },
  {
    key: 'activeMatched',
    label: '活跃匹配中',
    tooltip: '当前状态为「已匹配」、正在进行中的交换数量。',
  },
  {
    key: 'reviewsThisMonth',
    label: '本月新增评价',
    tooltip: `统计本月1日（${props.recentStats.monthStartLabel}）起新发布的评价数量。`,
  },
]);
</script>

<template>
  <header class="market-header">
    <div>
      <p class="eyebrow">邻里互助 / 技能换技能</p>
      <h1>社区技能交换集市</h1>
      <p class="header-copy">
        发布你能提供的技能，找到想学习的人，自行协商交换时间地点。
      </p>
    </div>
    <div class="header-actions">
      <div class="stats-grid" aria-label="集市累计统计">
        <span><strong>{{ stats.total }}</strong> 技能</span>
        <span><strong>{{ stats.open }}</strong> 开放</span>
        <span><strong>{{ stats.completed }}</strong> 完成</span>
        <span><strong>{{ stats.reviews }}</strong> 评价</span>
      </div>

      <div class="recent-stats-panel" aria-label="近期动态">
        <div class="panel-title-row">
          <h3 class="panel-title">近期动态</h3>
        </div>
        <div class="recent-stats-grid">
          <div
            v-for="metric in metricConfig"
            :key="metric.key"
            class="metric-item"
            @mouseenter="showTooltip(metric.key)"
            @mouseleave="hideTooltip"
          >
            <div class="metric-value-row">
              <strong class="metric-value">{{ recentStats[metric.key] }}</strong>
              <span class="info-icon" title="查看说明">ⓘ</span>
            </div>
            <span class="metric-label">{{ metric.label }}</span>
            <div v-if="activeTooltip === metric.key" class="metric-tooltip">
              {{ metric.tooltip }}
            </div>
          </div>
        </div>
      </div>

      <button class="ghost-button" type="button" @click="$emit('reset-data')">恢复示例数据</button>
    </div>
  </header>
</template>
