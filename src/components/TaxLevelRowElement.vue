<script setup lang="ts">
import { formatNumber } from '../libs/utils';
import type { TaxLevelRow } from '../model';

const _1M = 1000000;

defineProps<{
  taxLevelRow: TaxLevelRow,
  level: number,
  rowspan?: number,
  borderRight?: boolean
}>();

function formatRange(min: number, max: number | undefined, unit: number) {
  const lower = min ? `Trên ${formatNumber(min / unit)}` : '';
  if (!max) return lower;

  const upper = formatNumber(max / unit);
  return lower ? `${lower} đến ${upper}` : `Đến ${upper}`;
}
</script>
<template>
  <td class="border-r px-1 py-2 text-center sm:px-2" :rowspan="rowspan">{{ level }}</td>
  <td class="border-r px-1 py-2 sm:px-2" :rowspan="rowspan">
    {{ formatRange(taxLevelRow.taxLevel.min, taxLevelRow.taxLevel.max, _1M) }}
  </td>
  <td class="border-r px-1 py-2 sm:px-2" :rowspan="rowspan">
    {{ formatRange(taxLevelRow.taxLevel.min, taxLevelRow.taxLevel.max, 12 * _1M) }}
  </td>
  <td class="text-center px-1 py-2 sm:px-2" :class="{ 'border-r': borderRight }" :rowspan="rowspan">
    {{ taxLevelRow.taxLevel.percent }}
    <span v-if="(taxLevelRow.monthlyTaxValue || 0) > 0"><br>~{{ formatNumber(taxLevelRow.monthlyTaxValue!) }}</span>
  </td>
</template>
