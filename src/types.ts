export interface Truck {
  id: string
  name: string
  number: string
  monthlySalary: number
  createdAt: string
}

export interface Trip {
  id: string
  truckId: string
  date: string
  from: string
  to: string
  fare: number
  diesel: number
  toll: number
  food: number
  challan: number
  commission: number
  repair: number
  other: number
  loss: number
  notes: string
  createdAt: string
}

export interface MonthlyTotals {
  fare: number
  diesel: number
  toll: number
  food: number
  challan: number
  commission: number
  repair: number
  other: number
  loss: number
  tripExpenses: number
  tripProfit: number
  salary: number
  netProfit: number
  tripCount: number
}
