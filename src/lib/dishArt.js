// Small illustrated plates, picked by dish name, so every recipe has a picture without uploads.

const ART = [
  {
    match: /soto|sup|soup|bakso|lodeh|sayur|lentil/,
    background: '#FFF4D6',
    shapes: `<ellipse cx="100" cy="126" rx="62" ry="6" fill="#000" opacity=".08"/><path d="M34 70h132a66 50 0 0 1-132 0z" fill="#fff"/><ellipse cx="100" cy="70" rx="66" ry="12" fill="#F2C94C"/><ellipse cx="100" cy="70" rx="57" ry="8.5" fill="#F7DA7A"/><circle cx="80" cy="68" r="8" fill="#fff"/><circle cx="80" cy="68" r="4" fill="#F2A93B"/><path d="M104 64l14-3 8 6-12 5z" fill="#E9B98A"/><path d="M122 71l12-2 5 5-11 3z" fill="#D9A06C"/><path d="M92 74l4 3M140 66l4 2M68 74l3 2" stroke="#3F8F5F" stroke-width="2.4" stroke-linecap="round"/><path d="M80 48c-4-6 4-8 0-14M100 44c-4-6 4-8 0-14M120 48c-4-6 4-8 0-14" fill="none" stroke="#C9A64B" stroke-width="3" stroke-linecap="round" opacity=".6"/>`,
  },
  {
    match: /tempe|tahu|tofu|orek|goreng|gado/,
    background: '#F6E7DA',
    shapes: `<ellipse cx="100" cy="126" rx="66" ry="6" fill="#000" opacity=".08"/><ellipse cx="100" cy="88" rx="76" ry="36" fill="#fff"/><ellipse cx="100" cy="88" rx="62" ry="27" fill="#EEF4EF"/><g fill="#7A4B2A"><rect x="64" y="74" width="34" height="9" rx="4.5" transform="rotate(-12 81 78)"/><rect x="92" y="68" width="34" height="9" rx="4.5" transform="rotate(8 109 72)"/><rect x="108" y="84" width="34" height="9" rx="4.5" transform="rotate(-6 125 88)"/><rect x="70" y="90" width="34" height="9" rx="4.5" transform="rotate(10 87 94)"/><rect x="96" y="94" width="30" height="9" rx="4.5" transform="rotate(-14 111 98)"/></g><g fill="#A56A3C"><circle cx="76" cy="77" r="1.6"/><circle cx="112" cy="71" r="1.6"/><circle cx="130" cy="87" r="1.6"/><circle cx="82" cy="93" r="1.6"/><circle cx="106" cy="97" r="1.6"/></g><g fill="#D6435F"><circle cx="86" cy="82" r="3"/><circle cx="120" cy="78" r="3"/><circle cx="102" cy="99" r="3"/></g><g fill="#3F8F5F"><circle cx="98" cy="86" r="2.4"/><circle cx="132" cy="80" r="2.4"/></g>`,
  },
  {
    match: /nasi|rice|bubur|teriyaki/,
    background: '#E7F3E8',
    shapes: `<ellipse cx="100" cy="128" rx="58" ry="6" fill="#000" opacity=".08"/><path d="M44 76a56 40 0 0 1 112 0z" fill="#fff"/><g fill="#E6EFE8"><ellipse cx="78" cy="58" rx="4" ry="2" transform="rotate(-20 78 58)"/><ellipse cx="102" cy="48" rx="4" ry="2" transform="rotate(15 102 48)"/><ellipse cx="124" cy="62" rx="4" ry="2" transform="rotate(-10 124 62)"/><ellipse cx="96" cy="66" rx="4" ry="2" transform="rotate(25 96 66)"/></g><path d="M38 76h124a62 46 0 0 1-124 0z" fill="#EE8FA8"/><rect x="34" y="71" width="132" height="9" rx="4.5" fill="#F7B0C3"/><path d="M84 36c-4-6 4-8 0-14M104 32c-4-6 4-8 0-14M124 36c-4-6 4-8 0-14" fill="none" stroke="#9CCBA8" stroke-width="3" stroke-linecap="round"/>`,
  },
]

const FALLBACK = {
  background: '#E7F3E8',
  shapes: `<ellipse cx="100" cy="128" rx="58" ry="6" fill="#000" opacity=".08"/><path d="M38 74h124a62 46 0 0 1-124 0z" fill="#1F5C3F"/><ellipse cx="100" cy="74" rx="62" ry="11" fill="#74B896"/><circle cx="82" cy="72" r="6" fill="#EE8FA8"/><circle cx="104" cy="70" r="6" fill="#F2C94C"/><circle cx="124" cy="73" r="6" fill="#fff"/>`,
}

const cache = new Map()

export function dishArt(name = '') {
  if (cache.has(name)) return cache.get(name)
  const lower = name.toLowerCase()
  const art = ART.find((a) => a.match.test(lower)) || FALLBACK
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150"><rect width="200" height="150" fill="${art.background}"/>${art.shapes}</svg>`
  const url = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
  cache.set(name, url)
  return url
}


