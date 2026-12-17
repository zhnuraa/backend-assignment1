import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const dataDir = path.join('data');
const dataFile = path.join(dataDir, 'workouts.json');

async function readWorkouts() {
  try {
    const text = await readFile(dataFile, 'utf-8');
    return JSON.parse(text);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await mkdir(dataDir, { recursive: true });
      await writeFile(dataFile, JSON.stringify([], null, 2));
      return [];
    }
    throw err;
  }
}

export async function getAll(type) {
  const workouts = await readWorkouts();
  if (!type) return workouts;
  return workouts.filter((w) => w.type.toLowerCase() === type.toLowerCase());
}

export async function getById(id) {
  const workouts = await readWorkouts();
  return workouts.find((w) => w.id === id);
}

export async function create(data) {
  const workouts = await readWorkouts();
  const newWorkout = {
    id: crypto.randomUUID(),
    type: data.type,
    date: data.date,
    durationMin: data.durationMin,
    calories: data.calories,
    notes: data.notes || '',
  };
  workouts.push(newWorkout);
  await writeFile(dataFile, JSON.stringify(workouts, null, 2));
  return newWorkout;
}