export const dateFromIso: (dateTimeIso: string) => string = dateTimeIso => {
  return dateTimeIso.substring(0, '2030-02-01'.length).replace(/-/g, '/')
}
