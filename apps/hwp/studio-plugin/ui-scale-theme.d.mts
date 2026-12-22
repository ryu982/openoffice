/** Type surface for studio-plugin/ui-scale-theme.mjs (plain JS, bundled by Vite). */

export declare const UI_SCALE_THEME_STYLE_ID: string
export declare const UI_SCALE_PROPERTY: string
export declare const UI_SCALE_THEME_CSS: string
/** Mirrors a host `--ui-scale` value onto the studio document root. */
export declare function syncStudioUiScale(
  doc: Document | null | undefined,
  value: string | number | null | undefined,
): boolean
/** Installs the studio chrome interface-scale layer once; returns whether it is in the document. */
export declare function installUiScaleTheme(doc?: Document): boolean
