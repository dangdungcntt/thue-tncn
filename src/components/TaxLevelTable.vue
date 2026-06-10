<script setup lang="ts">
import { useTaxLevelRows } from '@/composables/tax';
import TaxLevelRowElement from './TaxLevelRowElement.vue';
import { TaxConfigLatest } from '@/config';

const props = defineProps<{
  monthlyTaxSalary: number,
}>()

const { taxLevelRows } = useTaxLevelRows(TaxConfigLatest, () => props.monthlyTaxSalary);

</script>
<template>
  <div class="relative overflow-x-auto rounded-base border border-default">
    <table class="text-left w-full min-w-225">
      <thead class="bg-neutral-secondary-soft border-b border-default text-center">
        <tr>
          <th class="border-r p-2">Bậc</th>
          <th class="border-r p-2">Phần TNTT/năm <br>(triệu đồng)</th>
          <th class="border-r p-2">Phần TNTT/tháng <br>(triệu đồng)</th>
          <th class="border-r p-2">Thuế suất <br>(%)</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(taxLevelRow, index) in taxLevelRows" :key="index"
          class="hover:bg-gray-200 odd:bg-neutral-primary even:bg-neutral-secondary-soft border-b border-default">
          <TaxLevelRowElement :tax-level-row="taxLevelRow" :rowspan="1" :level="index + 1" border-right />
        </tr>
      </tbody>
    </table>
  </div>
</template>
