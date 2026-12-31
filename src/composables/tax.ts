import { computed, toValue, type MaybeRefOrGetter } from 'vue';
import { AnnualExpenseDeductionLimits, TaxPeriodsByYear } from '@/config';
import { formatNumber, getTaxLevelValue, getTotalTax, parseCurrencyInput } from '@/libs/utils';
import type { ResultRow, TaxConfig, TaxInputForm, TaxLevel, TaxLevelRow } from '@/model';
import { getMonthlyInsurance } from './income';

export function useAnnualTaxCalculator(state: TaxInputForm) {
    const resultRows = computed<ResultRow[]>(() => {
        const periods = TaxPeriodsByYear[state.year];
        const taxConfig = periods[0]!.config;
        const fromMonthlyIncome = state.salaryMode === 'month';
        const usesPaidInsurance = !fromMonthlyIncome && state.insuranceMode === 'paid';
        const salary = parseCurrencyInput(state.salaryInput);
        const annualIncome = fromMonthlyIncome ? salary * 12 : salary;
        const selfDeduction = taxConfig.monthlySelfDeduction * 12;
        const dependentDeduction = Math.max(0, Math.trunc(state.numberOfDependent || 0)) * taxConfig.monthlyDependentDeduction * 12;
        const familyDeduction = selfDeduction + dependentDeduction;

        const insuranceSalary = fromMonthlyIncome && state.insuranceSalaryMode === 'full'
            ? salary
            : parseCurrencyInput(state.insuranceSalaryInput);
        const insurance = usesPaidInsurance
            ? parseCurrencyInput(state.paidInsuranceInput)
            : periods.reduce((total, period) =>
                total + period.months * getMonthlyInsurance(period.config, insuranceSalary, state.zone).total, 0);

        const medicalDeduction = fromMonthlyIncome ? 0 : Math.min(parseCurrencyInput(state.medicalExpenseInput), AnnualExpenseDeductionLimits.medical);
        const educationDeduction = fromMonthlyIncome ? 0 : Math.min(parseCurrencyInput(state.educationExpenseInput), AnnualExpenseDeductionLimits.education);
        const expenseDeduction = medicalDeduction + educationDeduction;
        const taxableIncome = Math.max(annualIncome - familyDeduction - insurance - expenseDeduction, 0);
        const tax = Math.ceil(getTotalTax(taxConfig.levels, taxableIncome, 'year'));
        const commonRows: ResultRow[] = [
            { label: 'Tổng thu nhập chịu thuế (1)', value: formatNumber(annualIncome), heading: true },
            { label: 'Giảm trừ gia cảnh (2)', value: formatNumber(familyDeduction), heading: true },
            { label: 'Bản thân', value: formatNumber(selfDeduction) },
            { label: 'Người phụ thuộc', value: formatNumber(dependentDeduction) },
            {
                label: usesPaidInsurance ? 'Bảo hiểm đã đóng (3)' : 'Bảo hiểm ước tính (3)',
                value: formatNumber(insurance),
                heading: true,
            },
        ];

        if (fromMonthlyIncome) {
            return [
                ...commonRows,
                { label: 'Thu nhập tính thuế (4) = (1) - (2) - (3)', value: formatNumber(taxableIncome), heading: true },
                { label: 'Tổng thuế ước tính (5) theo biểu lũy tiến', value: formatNumber(tax), heading: true },
            ];
        }

        const paidTax = parseCurrencyInput(state.paidTaxInput);
        const remainingTax = tax - paidTax;
        const balanceLabel = remainingTax < 0 ? 'Thuế nộp thừa (8) = (7) - (6)' : 'Thuế còn phải đóng (8) = (6) - (7)';
        return [
            ...commonRows,
            { label: 'Giảm trừ chi phí đủ điều kiện (4)', value: formatNumber(expenseDeduction), heading: true },
            { label: 'Khám bệnh, chữa bệnh', value: formatNumber(medicalDeduction) },
            { label: 'Giáo dục, đào tạo', value: formatNumber(educationDeduction) },
            { label: 'Thu nhập tính thuế (5) = (1) - (2) - (3) - (4)', value: formatNumber(taxableIncome), heading: true },
            { label: 'Tổng thuế phải đóng (6) theo biểu lũy tiến', value: formatNumber(tax), heading: true },
            { label: 'Thuế đã khấu trừ (7)', value: formatNumber(paidTax), heading: true },
            { label: balanceLabel, value: formatNumber(Math.abs(remainingTax)), heading: true },
        ];
    });

    return { resultRows };
}

export function useTaxLevelRows(taxConfig: TaxConfig, monthlyTaxSalary: MaybeRefOrGetter<number>) {
    const taxLevelRows = computed<TaxLevelRow[]>(() => {
        const salary = toValue(monthlyTaxSalary);

        return taxConfig.levels.map((level, index) => {
            const taxLevel: TaxLevel = { ...level, max: taxConfig.levels[index + 1]?.min };
            return {
                taxLevel,
                monthlyTaxValue: Math.ceil(getTaxLevelValue(taxLevel, salary)),
            };
        });
    });

    return { taxLevelRows };
}
