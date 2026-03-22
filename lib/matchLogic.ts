export function countMatches(
 userScores: number[],
 drawNumbers: number[]
) {
 let matches = 0

 userScores.forEach((s) => {
  if (drawNumbers.includes(s)) matches++
 })

 return matches
}