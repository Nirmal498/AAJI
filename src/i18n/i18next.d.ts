import type { DefaultTFuncReturn } from 'i18next'

import 'i18next'

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultValue: DefaultTFuncReturn
    joinArrays: false
    returnEmptyString: false
    returnNull: false
    returnObjects: false
  }
}
