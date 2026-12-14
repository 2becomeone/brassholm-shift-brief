(() => {
  const el = id => document.getElementById(id);
  const modes = [...document.querySelectorAll('[data-mode]')];
  const metrics = {
    appErrors: 'App errors', restarts: 'Unexpected restarts', displayRecoveries: 'Display recoveries',
    updates: 'Updates installed', failedUpdates: 'Failed updates'
  };
  const fields = Object.keys(metrics);
  const examples = [
    [3,1,1,1,0], [2,0,1,1,0], [0,1,null,2,1], [1,0,1,1,0]
  ].map(values => Object.fromEntries(fields.map((key,i) => [key,values[i]])));
  const gpuExample = ['NVRM: Xid (PCI:0000:01:00): 79, GPU has fallen off the bus.',
    'NVRM: Xid (PCI:0000:02:00): 31, example', 'NVRM: Xid (PCI:0000:01:00): 79, example'].join('\n');
  let mode = 'pc';
  let version = 0;
  let sample = false;
  let output = '';
  const reset = () => {
    version++;
    output = '';
    el('copy-brief').disabled = el('save-brief').disabled = true;
    el('preview').textContent = 'Build a brief or try an example to see the exact text here.';
    el('origin').textContent = 'Preview / Nothing shared';
    el('comparison').hidden = true;
    el('comparison').replaceChildren();
    el('progress').textContent = el('feedback').textContent = '';
  };
  function wipe() {
    reset();
    sample = false;
    for (const node of document.querySelectorAll('#brief select')) node.selectedIndex = 0;
    for (const id of ['logs','code','files']) el(id).value = '';
  }
  for (const button of modes) button.addEventListener('click', () => {
    if (mode === button.dataset.mode) return;
    wipe();
    mode = button.dataset.mode;
    for (const choice of modes) {
      choice.setAttribute('aria-pressed',String(choice === button));
      el(`${choice.dataset.mode}-panel`).hidden = choice !== button;
    }
  });
  function pcBrief() {
    const symptom = el('symptom').value;
    if (!symptom) throw Error('Select a symptom to begin.');
    const raw = el('code').value.trim();
    if (raw && !/^0x[0-9a-f]{1,8}$/i.test(raw)) throw Error('Use a hex stop code such as 0x116, or leave the field empty.');
    const code = raw ? `0x${raw.slice(2).padStart(8,'0').toUpperCase()}` : 'Not recorded';
    const questions = [
      '', 'Which Windows bug-check details would distinguish a driver issue from a hardware fault?',
      'What should I check to distinguish a Windows crash from an interruption of power?',
      'Which display driver versions and recovery events should I compare?',
      'Which application fault details would help isolate the problem?',
      'What measurements should I collect at idle and during the slowdown?',
      'Which update error and installation history details should I check?'
    ];
    return [`Windows support request: ${symptom}`, '', `Frequency: ${el('repeat').value}`, `Recent change: ${el('recent').value}`, `Stop code: ${code}`, '', 'Source: self-reported. No system scan or diagnosis.', questions[el('symptom').selectedIndex]];
  }
  function gpuBrief() {
    const raw = el('logs').value;
    if (raw.length > 200000) throw Error('Use a shorter excerpt. The 200,000-character limit was exceeded.');
    const codes = new Map();
    let matched = 0, candidates = 0;
    for (const line of raw.split(/\r\n?|\n/)) {
      if (!/\bNVRM:\s*Xid\b/i.test(line)) continue;
      candidates++;
      const match = /\bNVRM:\s*Xid\s*\(PCI:[0-9a-f:.]{4,32}\):\s*([1-9]\d{0,2})(?=\s*,|\s*$)/i.exec(line);
      if (!match) continue;
      const code = Number(match[1]);
      codes.set(code, (codes.get(code) || 0) + 1);
      matched++;
    }
    if (!matched) throw Error('No supported Xid lines. Try the example to check the expected format.');
    const rows = [...codes].sort((a,b) => b[1]-a[1] || a[0]-b[0]);
    return ['GPU incident / NVIDIA Xid excerpt', '', `${matched} matching lines; ${codes.size} distinct codes.`, `${candidates-matched} Xid-like lines not parsed.`, ...rows.map(([n,count]) => `Xid ${n}: ${count}`), '', 'Repeated lines count separately. No device identities, time range or unique GPU count. These codes alone do not establish cause.', 'Next: compare recurrence against node maintenance and workload changes using the original logs.'];
  }
  async function parseFile(file) {
    if (!/\.shiftbrief$/i.test(file.name) || file.size > 2048) throw Error('Expected a Shift Brief file of at most 2 KiB.');
    let data;
    try { data = JSON.parse(await file.text()); } catch { throw Error('Unreadable brief. Export a new copy from Shift.'); }
    if (!data || data.format !== 'shift-brief/1' || typeof data.sample !== 'boolean' || Object.keys(data).length !== 7 ||
        !fields.every(k => Object.hasOwn(data,k) && (data[k] === null || (Number.isInteger(data[k]) && data[k] >= 0 && data[k] <= 1000)))) {
      throw Error('Invalid brief. Use Save brief in Shift 2.4, not snapshot history.');
    }
    return data;
  }
  function teamBrief(rows) {
    const result = [`Windows support comparison / ${rows.length} report${rows.length === 1 ? '' : 's'}`, 'Seven calendar days through each scan. Periods may differ.', ''];
    for (const key of fields) {
      const known = rows.map(r => r[key]).filter(n => n !== null);
      const total = known.reduce((sum,n) => sum+n,0);
      result.push(known.length ? `${metrics[key]}: ${total} records; ${known.filter(n => n > 0).length}/${known.length} reporting nonzero; ${rows.length-known.length} unknown.` : `${metrics[key]}: unavailable in all reports.`);
    }
    const table = document.createElement('table');
    table.createCaption().textContent = 'Local comparison only · — means unavailable or capped. Not included in the brief.';
    const header = table.createTHead().insertRow();
    for (const title of ['Report', ...Object.values(metrics)]) {
      const cell = document.createElement('th'); cell.scope = 'col'; cell.textContent = title; header.append(cell);
    }
    const body = table.createTBody();
    rows.forEach((row,i) => {
      const tr = body.insertRow();
      const name = document.createElement('th'); name.scope = 'row'; name.textContent = `#${i+1}`; tr.append(name);
      for (const k of fields) tr.insertCell().textContent = row[k] ?? '—';
    });
    el('comparison').replaceChildren(table);
    el('comparison').hidden = false;
    return [...result,'','Counts refer to reports, not verified unique machines. Different periods, overlapping scans and incomplete logs can affect totals. No cause inferred.'];
  }
  async function build() {
    reset();
    const ticket = version;
    try {
      let lines, fictional = sample;
      if (mode === 'team') {
        let rows = examples;
        if (!sample) {
          const files = [...el('files').files];
          if (!files.length || files.length > 50) throw Error('Select between 1 and 50 briefs.');
          rows = await Promise.all(files.map(parseFile));
          if (version !== ticket) return;
          if (rows.some(r => r.sample !== rows[0].sample)) throw Error('Sample and real briefs must be compared separately.');
        }
        lines = teamBrief(rows);
        fictional = sample || rows[0].sample;
      } else lines = mode === 'pc' ? pcBrief() : gpuBrief();
      output = [...(fictional ? ['SAMPLE DATA — fictional example',''] : []), ...lines, '', 'Prepared with Brassholm Shift Brief'].join('\n');
      el('preview').textContent = output;
      el('origin').textContent = fictional ? 'Example / Fictional data' : 'Local preview / Review before sharing';
      el('progress').textContent = mode === 'team' ? 'Comparison ready below. No file names exported.' : 'Brief ready. Check the preview before sharing.';
      el('copy-brief').disabled = el('save-brief').disabled = false;
    } catch (err) {
      if (version === ticket) el('progress').textContent = err.message;
    }
  }
  el('example').addEventListener('click', () => {
    wipe(); sample = true;
    if (mode === 'pc') {
      el('symptom').selectedIndex = 1; el('recent').selectedIndex = 2; el('repeat').selectedIndex = 2; el('code').value = '0x116';
    } else if (mode === 'gpu') el('logs').value = gpuExample;
    build();
  });
  el('generate').addEventListener('click',build);
  el('wipe').addEventListener('click',wipe);
  for (const control of document.querySelectorAll('#brief input, #brief textarea, #brief select')) {
    control.addEventListener('input', () => {
      reset();
      if (control.id === 'files' || (control.id === 'logs' && !control.value)) sample = false;
      if (sample) el('progress').textContent = 'Editing an example. Use Clear to start your own brief.';
    });
  }
  el('copy-brief').addEventListener('click', async () => {
    if (!output) return;
    const ticket = version;
    try {
      await navigator.clipboard.writeText(output);
      if (ticket === version) el('feedback').textContent = 'Copied. Only preview text was included.';
    } catch { if (ticket === version) el('feedback').textContent = 'Clipboard unavailable. Select the preview text or save it instead.'; }
  });
  el('save-brief').addEventListener('click', () => {
    if (!output) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([output], {type:'text/plain;charset=utf-8'}));
    a.download = 'shift-brief.txt'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  });
  window.addEventListener('pagehide', wipe);
})();