const findings = [
  'The editor faulted at 10:00, 11:00 and 13:00. Three faults make it worth checking, but do not explain the restart.',
  'Windows recorded a display recovery. The driver had already changed by the previous scan, so its installation time is uncertain.',
  'Windows detected an unclean shutdown. The last scan was at 18:00, so the dashed hours after it are unknown.'
];
const descriptions = {
  overview: 'Overview comparing two snapshots and showing six Windows events over seven days',
  investigate: 'Investigate view showing four earlier events and one restart with partial coverage',
  timeline: 'Timeline with application errors, a display recovery, a restart and changes recorded in the final snapshot'
};
function choices(selector, select) {
  const buttons = document.querySelectorAll(selector);
  for (const button of buttons) button.addEventListener('click', () => {
    for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
    select(button.dataset);
  });
}
choices('[data-story]', ({story}) => {
  document.querySelector('#finding').textContent = findings[story];
  document.querySelector('.plot').dataset.story = story;
});
const screenImage = document.querySelector('#screen');
choices('[data-view]', ({view}) => {
  screenImage.src = `Shift-${view}.png`;
  screenImage.alt = descriptions[view];
});
const dialog = document.querySelector('dialog');
const large = document.querySelector('#large');
document.querySelector('#enlarge').addEventListener('click', () => {
  large.src = screenImage.src;
  large.alt = screenImage.alt;
  dialog.showModal();
});
document.querySelector('#close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
