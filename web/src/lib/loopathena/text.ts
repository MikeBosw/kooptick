export const toTitleCase = (str: string): string => {
  const words = str.toLowerCase().split(" ")
  const particles = ["the", "of", "a", "an", "and", "or", "but", "to", "in", "on", "for", "with"]
  const upperFirst = (word: string) => (word[0] || "").toUpperCase() + word.substring(1)
  return words
    .map((word, index) => {
      if (index === 0) {
        return upperFirst(word)
      }
      if (particles.includes(word)) {
        return word
      }
      return upperFirst(word)
    })
    .join(" ")
}
