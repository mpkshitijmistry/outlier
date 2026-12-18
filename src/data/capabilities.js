export const capabilities = [
  {
    name: 'Revenue intelligence',
    title: 'More sales ≠ more profit.',
    description: 'Understand what drives your revenue, which products contribute to profitability and where hidden costs are affecting your bottom line.',
    questions: [
      'Which products generate the most revenue and profit?',
      'Where are margins declining?',
      'How do sales change over time?',
    ],
    outputs: ['Revenue and profitability analysis.', 'Product performance reports.', 'Sales trend analysis.', 'Margin and cost breakdowns.'],
  },
  {
    name: 'Customer intelligence',
    title: 'Know who comes back.',
    description: 'Understand who your customers are, how they purchase and what separates one-time buyers from valuable returning customers.',
    questions: [
      'Which customer segments generate the most value?',
      'How frequently do customers return?',
      'Where are retention opportunities?',
    ],
    outputs: ['Customer segmentation.', 'Repeat purchase analysis.', 'Cohort retention analysis.', 'Customer purchasing behaviour reports.'],
  },
  {
    name: 'Marketing intelligence',
    title: 'Make every dollar count.',
    description: 'Understand how marketing expenditure translates into customer acquisition, conversions and revenue.',
    questions: [
      'Which channels produce the strongest return?',
      'Where are potential customers dropping off?',
      'How much does it cost to acquire a customer?',
    ],
    outputs: ['Marketing channel performance reports.', 'Conversion funnel analysis.', 'Customer acquisition cost analysis.', 'Return on ad spend analysis.'],
  },
  {
    name: 'Business reporting',
    title: 'Clarity over complexity.',
    description: 'Transform disconnected spreadsheets, business records and operational data into clear reporting that supports better decisions.',
    questions: [
      'What is happening across the business?',
      'Which metrics require attention?',
      'What should decision-makers focus on next?',
    ],
    outputs: ['Interactive Power BI dashboards.', 'Excel-based business reporting.', 'SQL-driven data analysis.', 'Recurring performance reports where appropriate.'],
  },
]

// Synthetic monthly figures in thousands of US dollars.
export const months = [
  ['Jan', 52, 40], ['Feb', 64, 48], ['Mar', 60, 46],
  ['Apr', 78, 58], ['May', 88, 71], ['Jun', 96, 84],
].map(([month, revenue, cost]) => ({ month, revenue, cost, profit: revenue - cost }))

// Counts of buyers in the acquisition month and three subsequent months.
export const cohorts = [
  ['Jan', 200, 114, 88, 64],
  ['Feb', 150, 96, 75, 60],
  ['Mar', 250, 180, 145, 115],
]

export const sessions = [
  ['Website', 12000], ['Add to cart', 4200], ['Checkout', 2520], ['Purchase', 1080],
]
