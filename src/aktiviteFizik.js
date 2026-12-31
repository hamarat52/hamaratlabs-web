// Aktivite haritasının kuvvet düzeni. Yayında derleme sırasında bir kez çalışır (scripts/aktivite-duzen.mjs);
// tarayıcıda yalnız yerleri hesaplanmamış veri gelirse (npm run dev) yüklenir.
import { forceSimulation, forceLink, forceManyBody, forceCollide, forceX, forceY } from 'd3-force';

export const kurSim = ({ nodes, links, seed }) =>
  forceSimulation(nodes)
    .randomSource(seed)
    .force('link', forceLink(links).distance(l => 12 + (l.source.r + l.target.r) * 0.6).strength(0.55))
    .force('charge', forceManyBody().strength(n => -16 - n.r * 4).distanceMax(280).theta(0.9))
    .force('collide', forceCollide(n => n.r + 2).iterations(1))
    .force('x', forceX(n => n.ax).strength(0.05))
    .force('y', forceY(n => n.ay).strength(0.05))
    .stop();
