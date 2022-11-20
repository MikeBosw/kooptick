export const IS_DEV = process.env.NEXT_PUBLIC_ENV === "dev"

export const Env: { readonly browser: boolean } = {
  browser: typeof window !== "undefined",
}

export const isMobile = (): boolean => {
  return !!(navigator.userAgent.match(/Android/i) || navigator.userAgent.match(/iPhone/i))
}

export const browser = typeof window === "undefined"
