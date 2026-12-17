const form = document.getElementById('workout-form');
const errorText = document.getElementById('error');
const filter = document.getElementById('filter-type');
const list = document.getElementById('list');

async function loadWorkouts(type = '') {
  const url = type ? `/api/workouts?type=${type}` : '/api/workouts';
  const res = await fetch(url);
  const data = await res.json();

  list.innerHTML = '';
  for (const w of data) {
    list.innerHTML += `
      <tr>
        <td>${w.date}</td>
        <td>${w.type}</td>
        <td>${w.durationMin} min</td>
        <td>${w.calories}</td>
        <td>${w.notes}</td>
      </tr>
    `;
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorText.textContent = '';

  const newWorkout = {
    type: document.getElementById('type').value,
    date: document.getElementById('date').value,
    durationMin: Number(document.getElementById('durationMin').value),
    calories: Number(document.getElementById('calories').value),
    notes: document.getElementById('notes').value,
  };

  const res = await fetch('/api/workouts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newWorkout),
  });

  const data = await res.json();

  if (!res.ok) {
    errorText.textContent = data.error;
    return;
  }

  form.reset();
  loadWorkouts(filter.value);
});

filter.addEventListener('change', () => {
  loadWorkouts(filter.value);
});

loadWorkouts();