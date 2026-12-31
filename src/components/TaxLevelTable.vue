<script setup lang="ts">
import { useTaxLevelRows } from '@/composables/tax';
import TaxLevelRowElement from './TaxLevelRowElement.vue';
import { TaxConfig2027 } from '@/config';

const props = defineProps<{
  monthlyTaxSalary: number,
}>()

const { taxLevelRows } = useTaxLevelRows(TaxConfig2027, () => props.monthlyTaxSalary);

</script>
<template>
  <div class="relative overflow-x-auto rounded-base border border-default">
    <table class="text-left w-full text-xs sm:text-base">
      <thead class="bg-neutral-secondary-soft border-b border-default text-center">
        <tr>
          <th scope="col" class="border-r px-1 py-2 sm:px-2">Bậc</th>
          <th scope="col" class="border-r px-1 py-2 sm:px-2">Phần TNTT/năm <br>(triệu đồng)</th>
          <th scope="col" class="border-r px-1 py-2 sm:px-2">Phần TNTT/tháng <br>(triệu đồng)</th>
          <th scope="col" class="border-r px-1 py-2 sm:px-2">Thuế suất <br>(%)</th>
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
