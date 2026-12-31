import { computed, toValue, type MaybeRefOrGetter } from 'vue';
import type { IncomeInputForm, ResultRow, TaxConfig, Zone } from '@/model';
import { formatNumber, getTotalTax, parseCurrencyInput } from '@/libs/utils';
import { useConstrainedCeiling } from './rounding';

export function getMonthlyInsurance(config: TaxConfig, salary: number, zone: Zone) {
    const socialCap = config.maxMonthlySocialInsuranceSalary;
    const employmentCap = config.employmentInsuranceFactor * config.minMonthlySalaryByZone[zone];
    const socialSalary = Math.min(salary, socialCap);
    const employmentSalary = Math.min(salary, employmentCap);
    const { roundedItems, roundedTotal } = useConstrainedCeiling([
        socialSalary * config.socialInsurancePercent / 100,
        socialSalary * config.healthInsurancePercent / 100,
        employmentSalary * config.employmentInsurancePercent / 100,
    ]);

    return {
        social: roundedItems[0]!,
        health: roundedItems[1]!,
        employment: roundedItems[2]!,
        total: roundedTotal,
        socialCap,
        employmentCap,
    };
}

export function useIncomeCalculator(config: TaxConfig, source: MaybeRefOrGetter<IncomeInputForm>) {
    const state = computed(() => toValue(source));
    const inputAmount = computed(() => parseCurrencyInput(state.value.salaryInput));
    const customInsuranceSalary = computed(() => parseCurrencyInput(state.value.insuranceSalaryInput));
    const dependentDeduction = computed(() =>
        Math.max(0, Math.trunc(state.value.numberOfDependent || 0)) * config.monthlyDependentDeduction,
    );
    const totalDeduction = computed(() => config.monthlySelfDeduction + dependentDeduction.value);

    function getPayroll(gross: number) {
        const { insuranceSalaryMode, zone } = state.value;
        const insuranceSalary = gross > 0 && insuranceSalaryMode === 'custom' ? customInsuranceSalary.value : gross;
        const insurance = getMonthlyInsurance(config, insuranceSalary, zone);
        const taxableIncome = Math.max(gross - totalDeduction.value - insurance.total, 0);
        const tax = Math.ceil(getTotalTax(config.levels, taxableIncome, 'month'));
        return { gross, insurance, insuranceSalary, taxableIncome, tax, net: gross - insurance.total - tax };
    }

    const payroll = computed(() => {
        const { inputMode, salaryInput } = state.value;
        const target = inputAmount.value;
        if (inputMode === 'gross' || !salaryInput || (inputMode === 'net' && target === 0)) {
            return getPayroll(target);
        }

        // Rounding can map several gross amounts to the same net or tax. Use the highest one.
        let lower = 0;
        let upper = Number.MAX_SAFE_INTEGER;
        while (lower < upper) {
            const gross = lower + Math.ceil((upper - lower) / 2);
            if (getPayroll(gross)[inputMode] <= target) {
                lower = gross;
            } else {
                upper = gross - 1;
            }
        }
        return getPayroll(lower);
    });

    const belowRegionalMinimum = computed(() => {
        const { insuranceSalaryMode, zone } = state.value;
        const { gross } = payroll.value;
        return insuranceSalaryMode === 'full' && gross > 0 && gross < config.minMonthlySalaryByZone[zone];
    });

    const monthlyResultRows = computed<ResultRow[]>(() => {
        const { gross, insurance, insuranceSalary, taxableIncome, tax, net } = payroll.value;
        const atSocialCap = insuranceSalary >= insurance.socialCap;
        const atEmploymentCap = insuranceSalary >= insurance.employmentCap;
        const { inputMode } = state.value;
        return [
            {
                label: 'Thu nhập (Gross) (1)',
                value: formatNumber(gross),
                heading: true,
                compare: inputMode !== 'gross',
                invertCompare: inputMode === 'net',
            },
            {
                label: 'Giảm trừ gia cảnh (2)',
                value: formatNumber(totalDeduction.value),
                heading: true,
            },
            { label: 'Bản thân', value: formatNumber(config.monthlySelfDeduction) },
            { label: 'Người phụ thuộc', value: formatNumber(dependentDeduction.value) },
            {
                label: 'Bảo hiểm (3)',
                value: formatNumber(insurance.total),
                heading: true,
                compare: true,
                invertCompare: true,
            },
            {
                label: `BHXH (${config.socialInsurancePercent}%)`,
                value_tooltip: atSocialCap && `Trần BHXH: ${formatNumber(insurance.socialCap)} đ`,
                value: formatNumber(insurance.social),
            },
            {
                label: `BHYT (${config.healthInsurancePercent}%)`,
                value_tooltip: atSocialCap && `Trần BHYT: ${formatNumber(insurance.socialCap)} đ`,
                value: formatNumber(insurance.health),
            },
            {
                label: `BHTN (${config.employmentInsurancePercent}%)`,
                value_tooltip: atEmploymentCap && `Trần BHTN: ${formatNumber(insurance.employmentCap)} đ`,
                value: formatNumber(insurance.employment),
                compare: true,
                invertCompare: true,
            },
            {
                label: 'Thu nhập tính thuế (4) = (1) - (2) - (3)',
                value: formatNumber(taxableIncome),
                heading: true,
                compare: true,
                invertCompare: true,
            },
            {
                label: 'Thuế phải đóng (5) theo biểu lũy tiến',
                value: formatNumber(tax),
                heading: true,
                compare: inputMode !== 'tax',
                invertCompare: true,
            },
            {
                label: 'Thực nhận (Net) (6) = (1) - (3) - (5)',
                value: formatNumber(net),
                heading: true,
                compare: inputMode !== 'net',
            },
        ];
    });

    return {
        monthlyTaxSalary: computed(() => payroll.value.taxableIncome),
        monthlyResultRows,
        belowRegionalMinimum,
    };
}
