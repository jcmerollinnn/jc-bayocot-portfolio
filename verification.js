const form = document.querySelector('form');
const status = document.querySelector('#status');
const evidence = document.querySelector('#evidence');
const button = form.querySelector('button');
const verdicts = {
  duplicate: 'Duplicate',
  verified: 'Verified',
  title_mismatch: 'Title mismatch',
  wrong_repository: 'Wrong repository',
  unresolved: 'Unresolved'
};

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function renderPolicy(id, result) {
  const section = document.getElementById(id);
  const verdict = element('strong', verdicts[result.verdict]);
  verdict.className = result.verdict === 'verified' ? 'success' : 'review';
  const count = result.rows.length;
  const total = element('p', count + (count === 1 ? ' visible task' : ' visible tasks') +
    ' · ' + result.attempts + (result.attempts === 1 ? ' attempt' : ' attempts'));
  const reads = result.trace.filter(step => step.startsWith('Read '));
  if (reads.length > 1) total.append(document.createElement('br'), reads.join(' → '));
  const list = document.createElement('ul');
  for (const row of result.rows) {
    const item = element('li', '');
    item.append(element('code', '#' + row.id + ' / ' + row.repo), element('span', row.title || 'Empty title'));
    list.append(item);
  }
  section.replaceChildren(section.querySelector('h2'), verdict, total, list);
}

let active;
function clearRun() {
  active?.abort();
  active = undefined;
  evidence.hidden = true;
  button.disabled = false;
  status.textContent = '';
}
form.addEventListener('input', clearRun);
async function run() {
  clearRun();
  if (!form.elements.title.value.trim()) {
    status.textContent = 'Enter a task title to run the check.';
    form.elements.title.focus();
    return;
  }
  const controller = new AbortController();
  active = controller;
  const timer = setTimeout(() => controller.abort(), 12000);
  button.disabled = true;
  status.textContent = 'Checking both databases…';
  try {
    const response = await fetch('/api/verify', {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(Object.fromEntries(new FormData(form))), signal: controller.signal
    });
    if (!response.ok) throw new Error('Verification unavailable');
    const data = await response.json();
    if (controller !== active || controller.signal.aborted) return;
    renderPolicy('blind', data.blind);
    renderPolicy('checked', data.checked);
    evidence.querySelector('pre').textContent = JSON.stringify(data, null, 2);
    evidence.hidden = false;
    const descriptions = {
      verified: data.checked.trace.length > data.checked.attempts + 1
        ? 'The task appeared on the second read. No retry was needed.'
        : 'One task matched the intended title and repository.',
      wrong_repository: 'The title matched, but the task went to the wrong repository.',
      title_mismatch: 'The task was saved without its title.',
      unresolved: 'Two empty reads. Check again before creating another task.'
    };
    status.textContent = data.blind.verdict === 'duplicate' && data.checked.verdict === 'verified'
      ? 'Reading back prevented one duplicate.'
      : descriptions[data.checked.verdict];
  } catch {
    if (controller === active) status.textContent = 'Couldn’t reach the verifier. Try again or download the code below.';
  } finally {
    clearTimeout(timer);
    if (controller === active) button.disabled = false;
  }
}
form.addEventListener('submit', event => {
  event.preventDefault();
  run();
});
run();
