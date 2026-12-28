// Local fixtures model a read after an asynchronous creation request.
const intended = { key: 'job-17', repo: 'web', title: 'Review onboarding' };
const samples = {
  ok: [intended],
  missing: [],
  wrong: [{ ...intended, repo: 'api' }],
  partial: [{ ...intended, title: '' }],
  duplicate: [intended, { ...intended }]
};

function inspect(records) {
  const matches = records.filter(task => task.key === intended.key);
  const count = matches.length;
  const destination = count ? matches.map(task => task.repo).join(', ') : 'Unknown';
  const complete = count && matches.every(task => task.title === intended.title);
  let verdict;
  if (!count) verdict = 'Unresolved. Read again after a delay. A retry now could create a second task.';
  else if (count > 1) verdict = 'Duplicate. Two tasks share the request key. Reconcile them before retrying.';
  else if (destination !== intended.repo) verdict = 'Wrong destination. Check repository routing before moving the task.';
  else if (!complete) verdict = 'Partial. The title is missing. Repair the saved task using its ID.';
  else verdict = 'Verified. One saved task matches the request, repository and title.';
  return {count, destination, title: count ? complete ? 'Matches' : 'Missing' : 'Unknown', verdict};
}

const scenario = document.querySelector('#scenario');
function verify() {
  const result = inspect(samples[scenario.value]);
  for (const [field, value] of Object.entries(result)) {
    document.querySelector('[data-check="' + field + '"]').textContent = value;
  }
}
scenario.addEventListener('change', verify);
verify();
