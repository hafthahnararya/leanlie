export const kcal = (n) => Math.round(n).toLocaleString('en-US')
// Same rounding as kcal, named for grams and other plain counts.
export const num = kcal

export const signed = (n) => {
  if (n > 0.049) return `+${n.toFixed(1)}`
  if (n < -0.049) return `−${Math.abs(n).toFixed(1)}`
  return '0.0'
}

export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

export const roundTo = (n, step) => Math.round(n / step) * step
