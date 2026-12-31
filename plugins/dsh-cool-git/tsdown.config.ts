import { readFileSync } from 'node:fs'
import { dshPlugin } from '@dsh-cool/tsdown-config'

const PACKAGE_ID = 'dsh-cool-git'
const ICON_URL = `data:image/svg+xml;base64,${readFileSync(new URL('./icon.svg', import.meta.url)).toString('base64')}`

export default dshPlugin({
  packageId: PACKAGE_ID,
  clientDefine: {
    // The stylesheet's ownership tag has to name the id the loader registers
    // this bundle under, so the banner and the tag read the one constant.
    __DSH_CG_PLUGIN_ID__: JSON.stringify(PACKAGE_ID),
    __DSH_CG_ICON_URL__: JSON.stringify(ICON_URL),
  },
})
