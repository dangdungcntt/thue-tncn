<script setup lang="ts">
import { reactive } from "vue";
import { useIncomeCalculator } from "@/composables/income";
import { TaxConfigLate2026, TaxConfig2027 } from "@/config";
import { SalaryInsuranceModes, Zones, type IncomeInputForm } from "@/model";
import RuleText from "@/components/RuleText.vue";
import MonthResultTable from "@/components/MonthResultTable.vue";
import TaxLevelTable from "@/components/TaxLevelTable.vue";
import InputCurrency from "@/components/InputCurrency.vue";
import RadioItems from "@/components/RadioItems.vue";
import MinSalaryTable from "@/components/MinSalaryTable.vue";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

const InputModes = [
  { label: 'Gross', value: 'gross' },
  { label: 'Net', value: 'net' },
  { label: 'Thuế phải đóng', value: 'tax' },
];

const state = reactive<IncomeInputForm>({
  inputMode: 'net',
  salaryInput: '',
  numberOfDependent: 0,
  insuranceSalaryMode: 'full',
  insuranceSalaryInput: '',
  zone: 'I',
});

const { monthlyResultRows: monthlyRows2026, belowRegionalMinimum: belowMinimum2026 } = useIncomeCalculator(TaxConfigLate2026, state);
const {
  monthlyResultRows: monthlyRows2027,
  belowRegionalMinimum: belowMinimum2027,
  monthlyTaxSalary: monthlyTaxSalary2027,
} = useIncomeCalculator(TaxConfig2027, state);

</script>

<template>
  <h1 class="text-center my-4 text-3xl font-medium">Tính lương Gross - Net</h1>
  <RuleText />

  <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12">
    <div class="min-w-0 lg:col-span-5 space-y-4">
      <h4 class="text-2xl font-medium my-2">Thông tin</h4>
      <div class="space-y-2">
        <div class="flex items-start gap-3">
          <Label for="income-salary" class="shrink-0 leading-5">Số tiền</Label>
          <RadioItems v-model="state.inputMode" :items="InputModes" aria-label="Loại số tiền" />
        </div>
        <InputCurrency id="income-salary" v-model="state.salaryInput" />
      </div>
      <div class="space-y-2">
        <Label for="income-dependents">Số người phụ thuộc</Label>
        <Input id="income-dependents" v-model="state.numberOfDependent" type="number" min="0" step="1" />
      </div>
      <div class="space-y-2">
        <div class="flex items-start gap-3">
          <span class="shrink-0 text-sm font-medium leading-5">Bảo hiểm</span>
          <RadioItems v-model="state.insuranceSalaryMode" :items="SalaryInsuranceModes" aria-label="Căn cứ đóng bảo hiểm" />
        </div>
        <template v-if="state.insuranceSalaryMode === 'custom'">
          <Label for="income-insurance-salary">Lương làm căn cứ đóng bảo hiểm mỗi tháng</Label>
          <InputCurrency id="income-insurance-salary" v-model="state.insuranceSalaryInput" />
        </template>
      </div>
      <div class="flex items-start gap-3">
        <span class="shrink-0 text-sm font-medium leading-5">Vùng đóng BHTN</span>
        <RadioItems v-model="state.zone" :items="Zones" aria-label="Vùng đóng BHTN" />
      </div>
      <div class="my-6">
        <h6 class="text-xl font-medium my-2">Lương tối thiểu vùng theo tháng</h6>
        <p class="mb-2 text-sm text-muted-foreground">Trần tiền lương đóng BHTN bằng 20 lần lương tối thiểu vùng.</p>
        <MinSalaryTable />
      </div>
    </div>
    <div class="min-w-0 lg:col-span-7">
      <hr class="my-4 lg:hidden">
      <h6 class="text-xl font-medium my-4">Thuế thu nhập cá nhân hàng tháng</h6>
      <div class="overflow-x-auto">
        <MonthResultTable :before="monthlyRows2026" :after="monthlyRows2027"
          :below-minimum-before="belowMinimum2026" :below-minimum-after="belowMinimum2027" />
      </div>
    </div>
  </div>
  <div>
    <hr class="mt-6">
    <h6 class="text-xl font-medium my-4">Bảng thuế suất thuế thu nhập cá nhân
    </h6>
    <TaxLevelTable :monthly-tax-salary="monthlyTaxSalary2027" />
  </div>
</template>
