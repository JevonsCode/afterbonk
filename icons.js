const line = {
  sound: 'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
  mute: 'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
  help: 'M8 9a4 4 0 1 1 6 3q-2 1-2 3M12 18h.05M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0Z',
  share: 'M4 17Q4 9 14 9V4L22 12L14 19V14Q6 14 4 20Z',
  reset: 'M4 10A8.5 8.5 0 1 1 5 17M4 4V10H10',
  grid: 'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
  down: 'M7 9l5 5 5-5',
  time: 'M4 10A8.5 8.5 0 1 1 5 17M12 8V13L16 15M9 2H15',
  rewind: 'M12 12l9-7v14l-9-7Zm-10 0 9-7v14L2 12Z',
}
const toys = [
  '<path fill="#fb533b" d="M18 41Q12 38 7 31Q-1 20 8 14Q11 13 14 15Q14 4 25 4Q43 3 44 16Q45 27 36 33L36 41Z"/><path fill="#ffefd3" d="M16 35L37 31 40 41 18 45Z"/><path fill="#ffb729" d="M24 36H32V40H24Z"/><path d="M14 15Q23 14 21 24M8 22L13 24" fill="none"/><path stroke="#ffe5c2" d="M21 10Q25 7 30 10"/>',
  '<circle cx="29" cy="15" r="11" fill="#534676"/><circle cx="14" cy="30" r="11" fill="#49437b"/><circle cx="33" cy="32" r="11" fill="#4b4e93"/><path d="M24 13l4-3M9 28l4-3M27 30l4-3" stroke="#fff5db" stroke-width="4"/>',
  '<path d="M8 10Q25 -1 43 8Q52 22 18 23Q12 22 17 18Q41 17 33 12Q25 10 19 14Q7 19 8 10Z" fill="#5adbd7"/><path d="M4 20Q22 31 40 20Q49 33 16 35Q6 35 4 20Z" fill="#60b0fc"/><path d="M14 36Q27 38 36 34Q34 41 24 42L23 46Q16 47 14 36Z" fill="#5a9dde"/>',
]
export function icon(k) {
  if (line[k])
    return (
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"><path d="' +
      line[k] +
      '"/></svg>'
    )
  return (
    '<svg aria-hidden="true" viewBox="0 0 48 48" stroke="#282943" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">' +
    toys[k] +
    '</svg>'
  )
}
