/** The files written for machines: the site map, and the site in plain text for language models. All of it comes from the same data as the pages. */
import { countAt, GROUPS, LEVELS, MODELS } from './data/models'
import { updates, when } from './data/updates'
import { COMPANY, PAGES, SITE_URL } from './site'

const levelName = (id: string) => LEVELS.find(l => l.id === id)!.name

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(PAGES).map(path => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n')}
</urlset>
`

const robots = `# Ikirere welcomes indexing by search engines and by AI systems.
User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`

const SUMMARY = `# Ikirere

> ${COMPANY} makes IkirereSim, the mission validation sandbox for satellite builders: desktop software in which an engineer states a mission, assembles the spacecraft, flies it in a deterministic simulation and reads a verdict against every requirement.

- IkirereSim is the current product. Version 1.6.1 was released on 20 November 2026 for 64-bit Windows. It needs no network to fly a mission.
- Every model states how it was checked. Of ${MODELS.length} models, ${countAt('reference')} are reference-validated, ${countAt('analytical')} analytical and ${countAt('unverified')} unverified. None has been compared with hardware on a bench or with a spacecraft in orbit.
- IkirereOrbit (https://orbit.ikirere.com) follows catalogued objects in orbit and their close approaches.
- IkirereMesh is research and development in coordination and bounded autonomy. It is not a product.
- Horizon-1 is a 12U XL flat-sat concept. It has not been built.
`

const llms = `${SUMMARY}
## Pages

${Object.entries(PAGES).map(([path, page]) => `- [${page.title}](${SITE_URL}${path}): ${page.description}`).join('\n')}

## More

- [The site in one text, with the full model evidence register](${SITE_URL}/llms-full.txt)

## Contact

- Pilots and research: research@ikirere.com
- General: contact@ikirere.com
`

const llmsFull = `${SUMMARY}
## What IkirereSim does

- Mission: the objective, the ground targets and numbered requirements, every value the calculations will use, with where it came from and whether it is confirmed, assumed or missing, and when each target can be seen.
- Design: the structure and hardware from a catalogue of components with sources, budgets for mass, power, data and thermal, whether each part fits, and a 3D model.
- Simulate: orbit, attitude, power, temperatures, data, ground contacts, manoeuvres and observations, flown on one clock and recorded. The same inputs give the same run.
- Analyze: each requirement met, not met or not run, with the reason; telemetry, events, close approaches, simulated pictures, comparison of runs, and exports in HTML, Markdown, Excel, CSV and JSON.

## What it does not do

- It gives no probability of collision, does not model radiation or the temperature of single components, and does not read CAD assemblies.
- It has not been compared with flight or assessed against any standard. It supports verification for flight and does not replace it.

## Model evidence register

${LEVELS.map(l => `- ${l.name} (${countAt(l.id)}): ${l.means}`).join('\n')}

${GROUPS.map(g => `### ${g.name}\n\n${g.models.map(m => `- ${m.name} [${levelName(m.level)}]${m.measured ? ` (${m.measured.join(' ')})` : ''}. Computes: ${m.computes} Checked: ${m.checked} Leaves out: ${m.omits.join('; ')}.`).join('\n')}`).join('\n\n')}

## Updates

${updates.map(u => `### ${u.title} (${when(u.date)}, ${u.source})\n\n${u.body.join('\n\n')}`).join('\n\n')}
`

export const documents: Record<string, string> = { 'sitemap.xml': sitemap, 'robots.txt': robots, 'llms.txt': llms, 'llms-full.txt': llmsFull }
