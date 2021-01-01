const PROTOCOL = `http${process.env.NEXT_PUBLIC_JOOPTICK_TLS === "false" ? "" : "s"}`

export const JOOPTICK_URL = `${PROTOCOL}://${process.env.NEXT_PUBLIC_JOOPTICK_URL}`
