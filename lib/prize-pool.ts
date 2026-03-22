// Prize pool calculation based on subscriber count and plan price

const MONTHLY_PRICE = 9.99
const YEARLY_PRICE_MONTHLY = 89.99 / 12 // per month effective

const POOL_SHARES = {
  '5-match': 0.40,
  '4-match': 0.35,
  '3-match': 0.25,
}

// A fixed 30% of each subscription goes to prize pool (rest: charity + ops)
const POOL_CONTRIBUTION_RATE = 0.30

export function calculatePrizePool(
  monthlySubscribers: number,
  yearlySubscribers: number,
  jackpotRollover: number = 0
) {
  const monthlyRevenue = monthlySubscribers * MONTHLY_PRICE
  const yearlyRevenue = yearlySubscribers * YEARLY_PRICE_MONTHLY
  const totalPool = (monthlyRevenue + yearlyRevenue) * POOL_CONTRIBUTION_RATE + jackpotRollover

  return {
    total: totalPool,
    jackpot: totalPool * POOL_SHARES['5-match'],      // 40%
    fourMatch: totalPool * POOL_SHARES['4-match'],    // 35%
    threeMatch: totalPool * POOL_SHARES['3-match'],   // 25%
  }
}

export function splitPrize(total: number, winnerCount: number = 1): number {
  return total / winnerCount
}