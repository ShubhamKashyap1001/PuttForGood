/**
 * Draw Engine — PuttForGood
 * random: standard lottery 5 unique numbers from 1-45
 * algorithmic: weighted by score frequency across all users
 */

export function generateDrawNumbers(
  drawType: string = 'random',
  scoreNumbers: number[] = []
): number[] {
  if (drawType === 'algorithmic' && scoreNumbers.length > 0) {
    return generateAlgorithmicNumbers(scoreNumbers)
  }
  return generateRandomNumbers()
}

function generateRandomNumbers(): number[] {
  const numbers: number[] = []
  while (numbers.length < 5) {
    const n = Math.floor(Math.random() * 45) + 1
    if (!numbers.includes(n)) numbers.push(n)
  }
  return numbers
}

function generateAlgorithmicNumbers(scores: number[]): number[] {
  const freq: Record<number, number> = {}
  for (let i = 1; i <= 45; i++) freq[i] = 0
  for (const s of scores) {
    if (s >= 1 && s <= 45) freq[s]++
  }
  const maxFreq = Math.max(...Object.values(freq), 1)
  const weights = Array.from({ length: 45 }, (_, i) => ({
    num: i + 1,
    weight: 1 + Math.round((freq[i + 1] / maxFreq) * 9),
  }))

  const selected: number[] = []
  const pool = [...weights]
  while (selected.length < 5 && pool.length > 0) {
    const totalWeight = pool.reduce((s, w) => s + w.weight, 0)
    let rand = Math.random() * totalWeight
    let idx = 0
    for (let i = 0; i < pool.length; i++) {
      rand -= pool[i].weight
      if (rand <= 0) { idx = i; break }
    }
    selected.push(pool[idx].num)
    pool.splice(idx, 1)
  }
  return selected
}

export function checkMatch(userNumbers: number[], drawNumbers: number[]): number {
  return userNumbers.filter(n => drawNumbers.includes(n)).length
}
