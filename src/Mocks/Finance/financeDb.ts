import deductionsJson from '@project/Mocks/Finance/deductions.list.response.json'
import depositsJson from '@project/Mocks/Finance/deposit-transactions.list.response.json'
import configJson from '@project/Mocks/Finance/finance.config.response.json'
import invoicesJson from '@project/Mocks/Finance/invoices.list.response.json'
import type { DepositDetail } from '@project/Types/Features/companyPic'
import type {
  DeductionDetail,
  DetailResponse,
  FinanceConfig,
  InvoiceDetail,
  ListResponse,
} from '@project/Types/Features/finance'

/**
 * A top-up of a company other than the Company PIC's own (cmp-001). It has the
 * same shape as the Company PIC top-up plus the company id.
 *
 * The Company PIC's own top-ups are not copied here: Finance reads and writes
 * them in `Mocks/CompanyPic/depositsDb` (see `financeDeposits.ts`).
 */
export interface CompanyDepositRecord extends DepositDetail {
  companyId: string
}

/** Invoice as stored. Issuer details come from the config when read. */
export type InvoiceRecord = Omit<InvoiceDetail, 'issuer'>

/**
 * In-memory copy of the Finance mock data (SOW Module 5).
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
interface FinanceDb {
  deposits: CompanyDepositRecord[]
  deductions: DeductionDetail[]
  invoices: InvoiceRecord[]
}

let db: FinanceDb | null = null

export const getFinanceDb = (): FinanceDb => {
  db ??= {
    deposits: structuredClone(
      (depositsJson as unknown as ListResponse<CompanyDepositRecord>).data
    ),
    deductions: structuredClone(
      (deductionsJson as unknown as ListResponse<DeductionDetail>).data
    ),
    invoices: structuredClone(
      (invoicesJson as unknown as ListResponse<InvoiceRecord>).data
    ),
  }
  return db
}

/** [Placeholder] fee, tax rate and issuer details. */
export const getFinanceConfig = (): FinanceConfig =>
  (configJson as unknown as DetailResponse<FinanceConfig>).data
