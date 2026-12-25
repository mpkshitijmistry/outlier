export const route = '/investigations/beyond-revenue'
export const revenue = 1831971.89
export const gross = 983651.86
export const profit = 498983.96
export const money = value => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
export const share = value => (100 * value / revenue).toFixed(2) + '%'
export const allocation = [
  ['Adjusted cost of goods sold', 848320.03, 'var(--forest)'],
  ['Marketing spend', 316042.81, '#657166'],
  ['Operating expenses', 168625.09, '#B9C1B3'],
  ['Operating profit', profit, 'var(--acid-lime)'],
]
