import type { TaxConfig } from "./model";

export const TaxConfigBefore: TaxConfig = {
    monthlySelfDeduction: 15500000,
    monthlyDependentDeduction: 6200000,
    healthInsurancePercent: 1.5,
    employmentInsurancePercent: 1,
    socialInsurancePercent: 8,
    maxMonthlySocialInsuraneSalary: 46800000,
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

export const TaxConfigLatest: TaxConfig = {
    monthlySelfDeduction: 15500000,
    monthlyDependentDeduction: 6200000,
    healthInsurancePercent: 1.5,
    employmentInsurancePercent: 1,
    socialInsurancePercent: 8,
    maxMonthlySocialInsuraneSalary: 50600000,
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
