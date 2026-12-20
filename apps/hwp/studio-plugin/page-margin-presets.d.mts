export declare function attachPageMarginPresets(
  marginSection: HTMLElement,
  marginGrid: HTMLElement,
  marginInputs: Record<string, HTMLInputElement>,
  locale?: string,
): { row: HTMLDivElement; sync: () => void }
