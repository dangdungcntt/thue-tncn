<script setup lang="ts">
import { computed, reactive } from 'vue';
import { AnnualExpenseDeductionLimits, TaxConfigLate2026, TaxConfig2027 } from '@/config';
import { useIncomeCalculator } from '@/composables/income';
import { useAnnualTaxCalculator } from '@/composables/tax';
import { formatNumber } from '@/libs/utils';
import { SalaryInsuranceModes, Zones, type IncomeInputForm, type TaxInputForm } from '@/model';
import InputCurrency from '@/components/InputCurrency.vue';
import RuleText from '@/components/RuleText.vue';
import MonthResultTable from '@/components/MonthResultTable.vue';
import RadioItems from '@/components/RadioItems.vue';
import TaxLevelTable from '@/components/TaxLevelTable.vue';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

const TaxYears = [
  { label: '2026', value: '2026' },
  { label: '2027', value: '2027' },
];
const SalaryModes = [
  { label: 'Theo tháng', value: 'month' },
  { label: 'Theo năm', value: 'year' },
];
const InsuranceModes = [
  { label: 'Ước tính theo lương', value: 'salary' },
  { label: 'Tổng đã đóng', value: 'paid' },
];

const state = reactive<TaxInputForm>({
  year: '2026',
  salaryMode: 'month',
  salaryInput: '',
  numberOfDependent: 0,
  insuranceMode: 'salary',
  insuranceSalaryMode: 'full',
  insuranceSalaryInput: '',
  paidInsuranceInput: '',
  paidTaxInput: '',
  medicalExpenseInput: '',
  educationExpenseInput: '',
  zone: 'I',
});

const isMonthly = computed(() => state.salaryMode === 'month');
const usesPaidInsurance = computed(() => !isMonthly.value && state.insuranceMode === 'paid');
const monthlyInput = computed<IncomeInputForm>(() => ({
  inputMode: 'gross',
  salaryInput: state.salaryInput,
  numberOfDependent: state.numberOfDependent,
  insuranceSalaryMode: state.insuranceSalaryMode,
  insuranceSalaryInput: state.insuranceSalaryInput,
  zone: state.zone,
}));

const { monthlyResultRows: monthlyRows2026, belowRegionalMinimum: belowMinimum2026 } = useIncomeCalculator(TaxConfigLate2026, monthlyInput);
const {
  monthlyResultRows: monthlyRows2027,
  belowRegionalMinimum: belowMinimum2027,
  monthlyTaxSalary: monthlyTaxSalary2027,
} = useIncomeCalculator(TaxConfig2027, monthlyInput);
const { resultRows } = useAnnualTaxCalculator(state);
</script>

<template>
  <h1 class="text-center my-4 text-3xl font-medium">Tính thuế TNCN</h1>
  <RuleText />

  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12">
    <section class="min-w-0 space-y-4 lg:col-span-5">
      <h2 class="text-2xl font-medium my-4">Thông tin</h2>
      <div class="space-y-2">
        <div class="flex items-start gap-3">
          <Label for="tax-salary" class="shrink-0 leading-5">Thu nhập chịu thuế</Label>
          <RadioItems v-model="state.salaryMode" :items="SalaryModes" aria-label="Cách nhập thu nhập" />
        </div>
        <InputCurrency id="tax-salary" v-model="state.salaryInput" />
      </div>
      <div class="space-y-2">
        <Label for="tax-dependents">Số người phụ thuộc</Label>
        <Input id="tax-dependents" v-model="state.numberOfDependent" type="number" min="0" step="1" />
        <p v-if="!isMonthly" class="text-sm text-muted-foreground">Quyết toán ước tính giảm trừ cho người phụ thuộc đủ 12 tháng.</p>
      </div>
      <div class="space-y-2">
        <div class="flex items-start gap-3">
          <span class="shrink-0 text-sm font-medium leading-5">Bảo hiểm</span>
          <RadioItems v-if="isMonthly" v-model="state.insuranceSalaryMode"
            :items="SalaryInsuranceModes" aria-label="Căn cứ đóng bảo hiểm" />
          <RadioItems v-else v-model="state.insuranceMode" :items="InsuranceModes" aria-label="Cách nhập bảo hiểm" />
        </div>
        <template v-if="usesPaidInsurance">
          <Label for="tax-paid-insurance">Tổng bảo hiểm đã đóng trong năm</Label>
          <InputCurrency id="tax-paid-insurance" v-model="state.paidInsuranceInput" />
        </template>
        <template v-else>
          <template v-if="!isMonthly || state.insuranceSalaryMode === 'custom'">
            <Label for="tax-insurance-salary">Lương làm căn cứ đóng bảo hiểm mỗi tháng</Label>
            <InputCurrency id="tax-insurance-salary" v-model="state.insuranceSalaryInput" />
          </template>
          <div class="flex items-start gap-3">
            <span class="shrink-0 text-sm font-medium leading-5">Vùng đóng BHTN</span>
            <RadioItems v-model="state.zone" :items="Zones" aria-label="Vùng đóng BHTN" />
          </div>
        </template>
      </div>
      <div v-if="!isMonthly" class="space-y-2">
        <Label for="tax-paid-tax">Thuế đã khấu trừ trong năm</Label>
        <InputCurrency id="tax-paid-tax" v-model="state.paidTaxInput" />
      </div>
      <fieldset v-if="!isMonthly" class="space-y-3 border-t pt-3">
        <legend class="pr-2 text-sm font-medium">Chi phí giảm trừ khi tự quyết toán (tùy chọn)</legend>
        <div class="space-y-2">
          <Label for="tax-medical-expenses">Khám bệnh, chữa bệnh (tối đa {{ formatNumber(AnnualExpenseDeductionLimits.medical) }} đ/năm)</Label>
          <InputCurrency id="tax-medical-expenses" v-model="state.medicalExpenseInput" described-by="tax-expense-rules" />
        </div>
        <div class="space-y-2">
          <Label for="tax-education-expenses">Giáo dục, đào tạo (tối đa {{ formatNumber(AnnualExpenseDeductionLimits.education) }} đ/năm)</Label>
          <InputCurrency id="tax-education-expenses" v-model="state.educationExpenseInput" described-by="tax-expense-rules" />
        </div>
        <p id="tax-expense-rules" class="text-sm text-muted-foreground">
          Nhập tổng chi đủ điều kiện tại cơ sở trong nước cho bản thân và người phụ thuộc trong kỳ đã chọn. Chỉ tính phần tự chi
          có hóa đơn, chứng từ ghi thông tin người nộp thuế hoặc người phụ thuộc. Chi phí khám chữa bệnh phải thuộc
          danh mục BHYT chi trả và có bảng kê.
          <a class="text-primary underline" href="https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-253-2026-nd-cp-469959.htm">Điều 49 và 51 Nghị định 253/2026/NĐ-CP</a>
        </p>
      </fieldset>
    </section>
    <div class="min-w-0 space-y-6 border-t pt-2 lg:col-span-7 lg:border-0 lg:pt-0">
      <section v-if="isMonthly" class="space-y-3">
        <h2 class="text-xl font-medium my-4">Thuế thu nhập cá nhân hàng tháng</h2>
        <div class="overflow-x-auto">
          <MonthResultTable :before="monthlyRows2026" :after="monthlyRows2027"
            :below-minimum-before="belowMinimum2026" :below-minimum-after="belowMinimum2027" />
        </div>
      </section>
      <section class="space-y-3">
        <h2 class="text-2xl font-medium my-4">{{ isMonthly ? 'Ước tính thuế cả năm' : 'Kết quả quyết toán thuế cả năm' }}</h2>
        <div v-if="!isMonthly" class="flex items-start gap-3">
          <span class="shrink-0 text-sm font-medium leading-5">Kỳ quyết toán</span>
          <RadioItems v-model="state.year" :items="TaxYears" aria-label="Kỳ quyết toán" />
        </div>
        <p v-if="!usesPaidInsurance" class="text-sm text-muted-foreground">
          Bảo hiểm ước tính theo lương cố định {{ state.year === '2026' ? 'và mức trần của từng nửa năm 2026' : 'và mức áp dụng từ 01/01/2027' }}.
        </p>
        <div class="overflow-x-auto">
          <table class="border border-collapse w-full text-left">
            <thead>
              <tr class="bg-gray-100">
                <th scope="col" class="border p-2">Khoản tính</th>
                <th scope="col" class="border p-2 text-right">Kỳ {{ state.year }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, i) in resultRows" :key="row.label" class="hover:bg-gray-200" :class="{ 'bg-gray-100': i % 2 == 0 }">
                <th scope="row" class="border p-2" :class="row.heading ? 'font-semibold' : 'font-normal'">{{ row.label }}</th>
                <td class="border p-2 text-end" :class="{ 'font-semibold': row.heading }">{{ row.value }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </div>
  <section class="mt-6 border-t">
    <h2 class="text-xl font-medium my-4">Bảng thuế suất thuế thu nhập cá nhân</h2>
    <TaxLevelTable :monthly-tax-salary="isMonthly ? monthlyTaxSalary2027 : 0" />
  </section>
</template>
