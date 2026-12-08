/** Field a server error code belongs to, so it is shown next to that field. */
export const FIELD_OF_ERROR: Record<
  string,
  'amount' | 'transferDate' | 'bankReference' | 'proof'
> = {
  amountInvalid: 'amount',
  transferDateInvalid: 'transferDate',
  transferDateFuture: 'transferDate',
  bankReferenceInvalid: 'bankReference',
  bankReferenceTaken: 'bankReference',
  proofRequired: 'proof',
  proofTypeInvalid: 'proof',
  proofTooLarge: 'proof',
}

export const errorCodeOf = (error: unknown): string | undefined => {
  if (typeof error !== 'object' || error === null || !('data' in error)) {
    return undefined
  }
  const { data } = error
  if (typeof data !== 'object' || data === null || !('code' in data)) {
    return undefined
  }
  return typeof data.code === 'string' ? data.code : undefined
}
