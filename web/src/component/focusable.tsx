type Focusable = {
  focus: () => void
  blur: () => void
  setSelectionRange: (s: number, e: number) => void
}

export default Focusable
