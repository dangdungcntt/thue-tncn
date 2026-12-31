import type { TaxConfig, TaxYear } from "./model";

export const TaxConfigEarly2026: TaxConfig = {
    monthlySelfDeduction: 15500000,
    monthlyDependentDeduction: 6200000,
    healthInsurancePercent: 1.5,
    employmentInsurancePercent: 1,
    socialInsurancePercent: 8,
    maxMonthlySocialInsuranceSalary: 46800000,
    levels: [
        { min: 0, percent: 5 },
        { min: 120000000, percent: 10 },
        { min: 360000000, percent: 20 },
        { min: 720000000, percent: 30 },
        { min: 1200000000, percent: 35 },
    ],
    employmentInsuranceFactor: 20,
    minMonthlySalaryByZone: {
        I: 5310000,
        II: 4730000,
        III: 4140000,
        IV: 3700000,
    }
};

export const TaxConfigLate2026: TaxConfig = {
    ...TaxConfigEarly2026,
    maxMonthlySocialInsuranceSalary: 50600000,
};

export const TaxConfig2027: TaxConfig = {
    ...TaxConfigLate2026,
    minMonthlySalaryByZone: {
        I: 5700000,
        II: 5080000,
        III: 4450000,
        IV: 4040000,
    }
};

export const TaxPeriodsByYear: Record<TaxYear, { months: number; config: TaxConfig }[]> = {
    '2026': [
        { months: 6, config: TaxConfigEarly2026 },
        { months: 6, config: TaxConfigLate2026 },
    ],
    '2027': [{ months: 12, config: TaxConfig2027 }],
};

export const AnnualExpenseDeductionLimits = {
    medical: 23000000,
    education: 24000000,
};
