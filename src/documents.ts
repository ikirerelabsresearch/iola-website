/** The files written for machines: the site map, and the site in plain text for language models. All of it comes from the same data as the pages. */
import { FLIGHTS, WINDOW } from './data/flight'
import { countAt, GROUPS, LEVELS, MODELS } from './data/models'
import { updates, when } from './data/updates'
import { COMPANY, PAGES, SITE_URL } from './site'

/** The pages the site points to. */
const LISTED = Object.entries(PAGES).filter(([, page]) => !page.archived)
const levelName = (id: string) => LEVELS.find(l => l.id === id)!.name

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${LISTED.map(([path]) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n')}
</urlset>
`

const robots = `# Ikirere welcomes indexing by search engines and by AI systems.
User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`

const SUMMARY = `# Ikirere

> ${COMPANY} develops IkirereSim, the mission validation sandbox for satellite builders: an engineering platform for designing, simulating and validating satellite missions before committing capital to manufacturing. It shows which requirements a design meets, with what margin, and why it misses the rest.

- IkirereSim is the current product. Version 1.6.1 was released on 20 November 2026 for 64-bit Windows. It needs no network to run a simulation.
- Every model carries a verification record. Of ${MODELS.length} models, ${countAt('reference')} are reference-validated, ${countAt('analytical')} analytical and ${countAt('unverified')} unverified. None has been compared with hardware on a bench or with a spacecraft in orbit.
- IkirereOrbit (https://orbit.ikirere.com) follows catalogued objects in orbit and their close approaches.
- IkirereMesh is research and development in coordination and bounded autonomy. It is not part of the commercial product.

## Who it is for

- Customers: satellite manufacturers, mission design teams, satellite operators, space agencies, start-ups with a first satellite, universities and research teams. They can request a demo, a technical evaluation (a pilot, guided or led by Ikirere’s engineers) or enterprise licensing.
- Partners: makers of satellite parts, ground station operators, companies that launch or host satellites, and engineering firms.
`

const REPORT = `${SITE_URL}/reports/kigali-in-a-week.html`

const llms = `${SUMMARY}
## Pages

${LISTED.map(([path, page]) => `- [${page.title}](${SITE_URL}${path}): ${page.description}`).join('\n')}

## More

- [The site in one text, with the full model evidence register](${SITE_URL}/llms-full.txt)
- [A mission report as IkirereSim writes it](${REPORT}): the first of three simulations over Kigali, whose battery fell below its limit

## Contact

- Demos, evaluations and research: research@ikirere.com
- General: contact@ikirere.com
`

const llmsFull = `${SUMMARY}
## What IkirereSim does

- Mission: the objective, the ground targets and numbered requirements, every value the calculations will use, with where it came from and whether it is confirmed, assumed or missing, and when each target can be seen.
- Design: the structure and hardware from a catalogue of components with sources, budgets for mass, power, data and thermal, whether each part fits, and a 3D model.
- Simulate: orbit, attitude, power, temperatures, data, ground contacts, manoeuvres and observations, simulated on one clock and recorded. The same inputs give the same run.
- Analyze: each requirement met, not met or not run, with the reason; telemetry, events, close approaches, simulated pictures, comparison of runs, and exports in HTML, Markdown, Excel, CSV and JSON.

## Model coverage

- Component mass and size come from the catalogue: the nearest match is chosen for custom hardware.
- It gives no probability of collision, does not model radiation or the temperature of single components, and does not read CAD assemblies.
- It has not been compared with flight or assessed against any standard. It supports verification for flight and does not replace it.

## One mission, simulated three times

Picture Kigali in daylight from a Sun-synchronous orbit at 500 km, bring the file home to Kigali within seven days, and never let the battery fall below ${WINDOW.floor} %. Between the first simulation and each of the others one thing was changed.

${FLIGHTS.map(f => `- ${f.name}: a battery of ${f.batteryWh} Wh, ${f.massKg.toFixed(2)} kg of parts, ${f.rescues ? `broke off to recharge ${f.rescues} times` : 'never broke off to recharge'}, lowest charge ${f.lowest.percent.toFixed(1)} %. Mission ${f.achieved ? 'achieved' : 'not achieved'}.`).join('\n')}

IkirereSim's own report of the first simulation: ${REPORT}

## Model evidence register

${LEVELS.map(l => `- ${l.name} (${countAt(l.id)}): ${l.means}`).join('\n')}

${GROUPS.map(g => `### ${g.name}\n\n${g.models.map(m => `- ${m.name} [${levelName(m.level)}]${m.measured ? ` (${m.measured.join(' ')})` : ''}. Computes: ${m.computes} Verification: ${m.checked} Outside its scope: ${m.omits.join('; ')}.`).join('\n')}`).join('\n\n')}

## Updates

${updates.map(u => `### ${u.title} (${when(u.date)}, ${u.source})\n\n${u.body.join('\n\n')}`).join('\n\n')}
`

export const documents: Record<string, string> = { 'sitemap.xml': sitemap, 'robots.txt': robots, 'llms.txt': llms, 'llms-full.txt': llmsFull }
