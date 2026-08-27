const WORDS = [
  'velvet', 'harbor', 'orchid', 'summit', 'ember', 'willow', 'cobalt', 'lantern',
  'meadow', 'quartz', 'aurora', 'cedar', 'nimbus', 'coral', 'juniper', 'thistle',
  'garnet', 'marble', 'saffron', 'zephyr', 'amber', 'birch', 'canyon', 'dune',
  'ferns', 'glacier', 'haven', 'ivory', 'jade', 'kestrel', 'lagoon', 'moss',
]

export function generatePairingPhrase(): string {
  const pick = () => WORDS[crypto.getRandomValues(new Uint32Array(1))[0] % WORDS.length]
  const num = crypto.getRandomValues(new Uint32Array(1))[0] % 100
  return `${pick()}-${pick()}-${pick()}-${pick()}-${num}`
}
