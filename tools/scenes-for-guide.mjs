// يكتب حقائق المشاهد لدليل الحكاية في الخادم: node tools/scenes-for-guide.mjs <ملف hikaya-scenes.ts>
import { writeFileSync } from 'node:fs'; import { VISITS } from './visit-content.mjs';
const out = Object.fromEntries(VISITS.map(v => [v.id, { n: v.n[0], stops: v.stops.map(s => ({ id: s.id, n: s.n[0], t: [s.t[0], ...(s.pins || []).map(p => `${p[1][0]}: ${p[2][0]}`)].join(' ') })) }]));
writeFileSync(process.argv[2], `// Written by tools/scenes-for-guide.mjs in hikayat-watan: the stops of each 3D visit and what is certain about them. Do not edit by hand.\nexport const SCENES: Record<string, { n: string; stops: { id: string; n: string; t: string }[] }> = ${JSON.stringify(out, null, 1)};\n`);
