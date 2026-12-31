<script setup lang="ts">
import type { ResultRow } from '@/model';
import CompareLabel from './CompareLabel.vue';
import InfoTooltip from './InfoTooltip.vue';

defineProps<{
  before: ResultRow[],
  after: ResultRow[],
  belowMinimumBefore: boolean,
  belowMinimumAfter: boolean,
}>()
</script>
<template>
  <table class="border border-collapse w-full text-left">
    <thead>
      <tr class="bg-gray-100">
        <th scope="col" class="border p-2">Khoản tính</th>
        <th scope="col" class="border p-2 text-center">
          2026 <br><span class="text-xs font-normal whitespace-nowrap">Tháng 12</span>
        </th>
        <th scope="col" class="border p-2 text-center">
          2027 <br><span class="text-xs font-normal whitespace-nowrap">Từ 01/01</span>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(row, i) in before" :key="i" class="hover:bg-gray-200" :class="{ 'bg-gray-100': i % 2 == 0 }">
        <th scope="row" class="border p-2" :class="row.heading ? 'font-semibold' : 'font-normal'">
          {{ row.label }}
          <InfoTooltip v-if="row.tooltip" :tooltip="row.tooltip" />
        </th>
        <td class="border p-2 text-end" :class="{ 'font-semibold': row.heading }">
          <div v-if="row.compare">&nbsp;</div>
          <InfoTooltip v-if="row.value_tooltip" :tooltip="row.value_tooltip" />
          {{ row.value }}
        </td>
        <td class="border p-2 text-end" :class="{ 'font-semibold': row.heading }">
          <div v-if="row.compare">
            <CompareLabel :left="row.value" :right="after[i]!.value" :inverse="row.invertCompare" />
          </div>

          <InfoTooltip v-if="after[i]!.value_tooltip" :tooltip="after[i]!.value_tooltip" />
          {{ after[i]!.value }}
        </td>
      </tr>
    </tbody>
  </table>
  <p v-if="belowMinimumBefore || belowMinimumAfter" class="mt-2 text-sm text-amber-800" role="status">
    Lương ở {{ belowMinimumBefore && belowMinimumAfter ? 'cả hai mốc' : `cột ${belowMinimumBefore ? '2026' : '2027'}` }}
    thấp hơn mức tối thiểu vùng đối với người làm đủ thời giờ.
  </p>
</template>
