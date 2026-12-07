import type { Classification, FormTrack } from '@project/Types/Features/admin'

/**
 * Form track suggested for a registration (flow.md, Module 1): a new agent
 * completes the Competency Level (CL) forms, an existing agent the Portfolio
 * forms. The Company PIC can change it when approving.
 */
export const defaultFormTrack = (classification: Classification): FormTrack =>
  classification === 'NEW_AGENT' ? 'CL' : 'PORTFOLIO'
