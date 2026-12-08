import { dshPlugin } from '@dsh-cool/tsdown-config'

const PACKAGE_ID = 'dsh-cool-reader'

/**
 * Both halves are bundled by the shared preset.
 *
 * The Host half carries the four parsers (`fflate`, `fast-xml-parser`, `marked`,
 * `sanitize-html`) because a book is parsed where its bytes are stored; the
 * browser half carries only the reading view. Icons come from `@dsh-cool/icons`,
 * whose components the preset inlines like every other workspace package.
 */
export default dshPlugin({
  packageId: PACKAGE_ID,
  clientDefine: {
    // The stylesheet's ownership tag names the id the loader registers this
    // bundle under, so the banner and the tag read the one constant.
    __DSH_CD_PLUGIN_ID__: JSON.stringify(PACKAGE_ID),
  },
})
