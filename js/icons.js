/* Line icons and the animated hero art (cyber theme). Icons use currentColor. */
(() => {
  const P = {
    shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.1 8.4-7.5 9.9-4.4-1.5-7.5-5.3-7.5-9.9V6z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/>',
    radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6.4-6.4"/><circle cx="12" cy="12" r="1.2"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>',
    bug: '<rect x="7.5" y="7" width="9" height="12" rx="4.5"/><path d="M9.5 7a2.5 2.5 0 015 0M12 10v9M3.5 13h4M16.5 13h4M4.5 8.5l3 1.8M19.5 8.5l-3 1.8M4.5 18l3-1.8M19.5 18l-3-1.8"/>',
    terminal: '<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M6.5 9l3 3-3 3M12 15h5"/>',
    key: '<circle cx="8" cy="15" r="4.5"/><path d="M11.2 11.8L20 3M16 7l2.5 2.5M18 5l2 2"/>',
    wifi: '<path d="M2.5 9a14 14 0 0119 0M5.5 12.5a9.5 9.5 0 0113 0M8.5 16a5 5 0 017 0"/><circle cx="12" cy="19.2" r="1.2"/>',
    cloud: '<path d="M7 18.5h10.5a4 4 0 00.6-7.95A6 6 0 006.6 9.2 4.7 4.7 0 007 18.5z"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
    robot: '<rect x="4.5" y="8" width="15" height="11" rx="3"/><path d="M12 4.5V8M9 12.5v1M15 12.5v1M9.5 16h5M2.5 12.5v3M21.5 12.5v3"/><circle cx="12" cy="3.5" r="1"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
    news: '<rect x="3" y="4.5" width="15" height="15" rx="2"/><path d="M18 8.5h2.5V17a2.5 2.5 0 01-5 0M6.5 8.5h8M6.5 12h8M6.5 15.5h5"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/>',
    trend: '<path d="M3 17l6-6 4 4 7.5-7.5"/><path d="M15 7.5h5.5V13"/>',
    book: '<path d="M12 6.5c-2-1.6-4.8-2-8.5-2v13c3.7 0 6.5.4 8.5 2 2-1.6 4.8-2 8.5-2v-13c-3.7 0-6.5.4-8.5 2z"/><path d="M12 6.5v13"/>',
    network: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18.5" r="2.5"/><circle cx="19" cy="18.5" r="2.5"/><path d="M10.8 7.2l-4.6 9M13.2 7.2l4.6 9M7.5 18.5h9"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 018 0v3M12 14.5v2.5"/>',
    eye: '<path d="M1.8 12s3.7-6.8 10.2-6.8S22.2 12 22.2 12s-3.7 6.8-10.2 6.8S1.8 12 1.8 12z"/><circle cx="12" cy="12" r="3"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6.5L20.5 7"/>',
    server: '<rect x="3.5" y="3.5" width="17" height="7" rx="2"/><rect x="3.5" y="13.5" width="17" height="7" rx="2"/><path d="M7 7h.01M7 17h.01M11 7h6M11 17h6"/>',
    code: '<path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15"/>',
    web: '<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M2.5 8.5h19M6 6.3h.01M8.5 6.3h.01M7 13l2 2-2 2M12 17h4"/>',
    tool: '<path d="M15 4.5a4.5 4.5 0 00-5.6 5.6L3.5 16a2.1 2.1 0 003 3l5.9-5.9a4.5 4.5 0 005.6-5.6l-2.7 2.7-2.6-.5-.5-2.6z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>',
    bolt: '<path d="M13 2.5L4.5 13.5H11l-1 8 8.5-11H12z"/>',
    flag: '<path d="M5 21.5V3.5M5 4h11l-2 4 2 4H5"/>',
    fire: '<path d="M12 21.5c4 0 7-2.7 7-6.6 0-4.4-3.6-6.4-4.6-10.4-2.9 1.6-4 4.2-4 6.3-1.2-.7-1.9-1.9-2.1-3.3C6.6 9.2 5 11.6 5 14.9c0 3.9 3 6.6 7 6.6z"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5M3 16.5l9 5 9-5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.9-4 4.1-6.5 8-6.5s7.1 2.5 8 6.5"/>',
    list: '<path d="M9 6h11.5M9 12h11.5M9 18h11.5"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    mic: '<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5v4M8.5 21.5h7"/>',
    chat: '<path d="M4 5.5h16v10.5H9.5L5 20v-4H4z"/>',
    map: '<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    pulse: '<path d="M2.5 12h4l2.5-6 4 12 2.5-6h6"/>',
    hash: '<path d="M5 9h15M4 15h15M10.5 3.5L8.5 20.5M15.5 3.5l-2 17"/>',
    db: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
    phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    cube: '<path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z"/><path d="M4 7.4l8 4.6 8-4.6M12 12v9.4"/>',
    git: '<circle cx="6" cy="5.5" r="2.3"/><circle cx="6" cy="18.5" r="2.3"/><circle cx="18" cy="9" r="2.3"/><path d="M6 7.8v8.4M18 11.3c0 3.5-4 3.2-10.2 5.6"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 014 19V7.5A1.5 1.5 0 015.5 6H10"/>',
    refresh: '<path d="M20 11a8 8 0 10-2.3 5.7M20 4.5V11h-6.5"/>'
  };
  ATLAS.icon = (n, cls) => `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.spark}</svg>`;
  ATLAS.iconNames = Object.keys(P);

  /* Hero art: a glowing core with circuit traces leading to each part of the site. */
  ATLAS.art = {
    core(nodes) {
      const cx = 280, cy = 235;
      const N = nodes || [];
      const traces = [], pulses = [], pills = [];
      N.forEach((n, i) => {
        const th = Math.atan2(n.y - cy, n.x - cx);
        const sx = cx + 88 * Math.cos(th), sy = cy + 88 * Math.sin(th);
        const mx = cx + 124 * Math.cos(th), my = cy + 124 * Math.sin(th);
        const w = Math.max(64, n.label.length * 10.5 + 34), h = 30;
        const edgeY = n.y + (n.y < cy ? h / 2 : -h / 2);
        let d;
        if (Math.abs(n.x - cx) < 4) d = `M${sx.toFixed(1)} ${sy.toFixed(1)}V${edgeY}`;
        else if (Math.abs(n.y - cy) < 4) d = `M${sx.toFixed(1)} ${sy.toFixed(1)}H${n.x + (n.x < cx ? w / 2 : -w / 2)}`;
        else d = `M${sx.toFixed(1)} ${sy.toFixed(1)}L${mx.toFixed(1)} ${my.toFixed(1)}H${n.x}V${edgeY}`;
        traces.push(`<path class="ha-trace" d="${d}"/><circle class="ha-dot" cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="3"/>`);
        pulses.push(`<path class="ha-pulse" style="animation-delay:${(i * 0.45).toFixed(2)}s" d="${d}"/>`);
        pills.push(`<a class="ha-node" href="${n.href}" aria-label="${n.title || n.label}"><rect x="${n.x - w / 2}" y="${n.y - h / 2}" width="${w}" height="${h}" rx="15"/><g transform="translate(${n.x - w / 2 + 9} ${n.y - 8}) scale(.68)" class="ha-ic">${P[n.icon] || ''}</g><text x="${n.x - w / 2 + 29}" y="${n.y + 4.5}">${n.label}</text></a>`);
      });
      const deco = [
        ['M214 290l-30 30h-46', 138, 320], ['M346 290l30 30h46', 422, 320], ['M222 172l-16-16v-28', 206, 128], ['M338 172l16-16v-22', 354, 134],
        ['M192 248h-34l-12 12', 146, 260], ['M368 248h34l12 12', 414, 260], ['M258 320v34l-12 12', 246, 366], ['M302 320v26l12 12', 314, 358]
      ].map(([d, x, y]) => `<path class="ha-trace thin" d="${d}"/><circle class="ha-end" cx="${x}" cy="${y}" r="3.2"/>`).join('');
      const grid = (x0, y0) => { let g = ''; for (let i = 0; i <= 4; i++) g += `<path d="M${x0} ${y0 + i * 34}h120"/>`; for (let j = 0; j <= 4; j++) g += `<path d="M${x0 + j * 30} ${y0}v136"/>`; return g; };
      return `<svg viewBox="0 0 560 470" role="img" aria-label="Site map: a glowing security core linked to each route">
        <defs>
          <radialGradient id="haGlow"><stop offset="0" stop-color="var(--acc)" stop-opacity=".45"/><stop offset=".55" stop-color="var(--acc)" stop-opacity=".12"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></radialGradient>
          <radialGradient id="haCore" cx=".45" cy=".4"><stop offset="0" stop-color="var(--acc2)" stop-opacity=".95"/><stop offset=".7" stop-color="var(--acc-soft)"/><stop offset="1" stop-color="var(--surface)"/></radialGradient>
          <filter id="haBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
        </defs>
        <g class="ha-grid">${grid(24, 168)}${grid(416, 168)}</g>
        ${deco}
        ${traces.join('')}
        ${pulses.join('')}
        <circle cx="${cx}" cy="${cy}" r="150" fill="url(#haGlow)"/>
        <circle class="ha-ring-blur" cx="${cx}" cy="${cy}" r="86" filter="url(#haBlur)"/>
        <circle class="ha-ring" cx="${cx}" cy="${cy}" r="86"/>
        <circle class="ha-spin" cx="${cx}" cy="${cy}" r="100"/>
        <circle class="ha-spin rev" cx="${cx}" cy="${cy}" r="108"/>
        <circle cx="${cx}" cy="${cy}" r="76" fill="url(#haCore)"/>
        <ellipse class="ha-orbit" cx="${cx}" cy="${cy}" rx="132" ry="36" transform="rotate(-16 ${cx} ${cy})"/>
        <g class="ha-shield" transform="translate(${cx - 34} ${cy - 36}) scale(2.85)">${P.shield}</g>
        ${pills.join('')}
      </svg>`;
    }
  };
})();
