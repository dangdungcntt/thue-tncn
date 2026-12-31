<script setup lang="ts">
import { Zones } from '@/model';
import { TaxConfigLate2026, TaxConfig2027 } from '@/config';
import { formatNumber } from '@/libs/utils';

</script>
<template>
  <table class="border border-collapse w-full text-left">
    <thead>
      <tr>
        <th scope="col" class="border p-2">Vùng</th>
        <th scope="col" class="border p-2 text-center">2026</th>
        <th scope="col" class="border p-2 text-center">2027</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(row, i) in Zones" :key="i" class="hover:bg-gray-200" :class="{ 'bg-gray-100': i % 2 == 0 }">
        <th scope="row" class="border p-2 font-semibold">
          Vùng {{ row.label }}
        </th>
        <td class="border p-2 text-center">
          {{ formatNumber(TaxConfigLate2026.minMonthlySalaryByZone[row.value]) }}
        </td>
        <td class="border p-2 text-center">
          {{ formatNumber(TaxConfig2027.minMonthlySalaryByZone[row.value]) }}
        </td>
      </tr>
    </tbody>
  </table>
</template>
