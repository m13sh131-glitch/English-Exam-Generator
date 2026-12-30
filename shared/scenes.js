// Original teaching diagrams. Coordinates are in a 320 × 160 view box.
const diagram = (body) =>
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 160"><rect width="320" height="160" rx="15" fill="#eef5ff"/>' +
  body +
  '</svg>'
export const scenes = {
  classroom: [
    'A red ball under a wooden desk, two books on top, a chair to the right and a board behind them.',
    diagram(`
 <rect x="16" y="10" width="170" height="70" rx="4" fill="#266955" stroke="#d19d65" stroke-width="6"/>
 <path stroke="white" stroke-width="3" fill="none" d="M34 52l10-25 10 25m-16-9h12m15 9V27q21 4 2 12 22 8-2 13m40-24q-21 11 0 24"/>
 <path d="M0 140H320" stroke="#b9cce6" stroke-width="6"/><path d="M80 140V87h112v53M228 140v-38h47v38m-1-28V61" fill="none" stroke="#985438" stroke-width="9"/>
 <rect x="61" y="82" width="150" height="12" fill="#d9924f"/><path stroke="#665ada" stroke-width="8" d="M131 78h58"/><path stroke="#ffb331" stroke-width="8" d="M137 70h47"/>
 <circle cx="127" cy="123" r="17" fill="#de3944"/><circle cx="121" cy="118" r="5" fill="#ffa79e"/>`),
  ],
  cycle: [
    'Three panels show a seed in soil, a green shoot and a flowering plant from left to right.',
    diagram(`
 <path fill="#936246" d="M8 110h304v35H8z"/><ellipse cx="54" cy="123" rx="12" ry="7" fill="#f9ce69"/>
 <path stroke="#46a766" stroke-width="6" d="M155 110V75m105 35V45"/>
 <path fill="#258856" d="M156 92q-32 0-31-22 25-1 31 22m0-9q23-1 26-23-23 0-26 23M260 91q-30-1-31-24 24 1 31 24m0-12q28 0 30-22-21-2-30 22"/>
 <g fill="#eb5282"><circle cx="246" cy="41" r="13"/><circle cx="274" cy="41" r="13"/><circle cx="260" cy="27" r="13"/><circle cx="260" cy="55" r="13"/></g><circle cx="260" cy="41" r="12" fill="#ffcf4a"/>
 <path stroke="#6e7791" fill="none" stroke-width="5" d="M69 70h36m-10-10 10 10-10 10m94-10h25m-10-10 10 10-10 10"/>`),
  ],
  chart: [
    'Books borrowed. Monday 12, Tuesday 20, Wednesday 16.',
    diagram(`
 <path fill="#6656c7" d="M36 70h56v55H36zM132 30h56v95h-56zM228 50h56v75h-56z"/>
 <g fill="#20234a" font-size="18" font-family="sans-serif" text-anchor="middle"><text x="64" y="146">Mon</text><text x="160" y="146">Tue</text><text x="256" y="146">Wed</text><text x="64" y="63">12</text><text x="160" y="24">20</text><text x="256" y="43">16</text></g>`),
  ],
}
