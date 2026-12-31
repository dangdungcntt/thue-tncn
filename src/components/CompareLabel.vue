<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  left: string;
  right: string;
  inverse?: boolean
}>()

const percent = computed(() => {
  const leftValue = Number(props.left.replace(/,/g, ''))
  const rightValue = Number(props.right.replace(/,/g, ''))

  if (!leftValue) {
    return 0
  }

  return ((rightValue - leftValue) / leftValue) * 100
})

const magnitude = computed(() => Math.abs(percent.value));
const formattedChange = computed(() => magnitude.value < 0.05
  ? '<0,1%'
  : `${magnitude.value.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%`);

</script>
<template>
  <span :class="`text-xs ${inverse ? 'text-red-600' : 'text-green-600'}`" v-if="percent > 0">↑ Tăng {{ formattedChange }}</span>
  <span :class="`text-xs ${inverse ? 'text-green-600' : 'text-red-600'}`" v-else-if="percent < 0">↓ Giảm {{ formattedChange }}</span>
  <span v-else>&nbsp;</span>
</template>
