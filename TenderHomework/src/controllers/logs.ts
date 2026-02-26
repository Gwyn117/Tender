import { differenceInMilliseconds } from 'date-fns';
import { Request, Response } from 'express';
import { Log } from '../entities/Log.js';
import { habits } from '../models/habits.js';
import { logIdCounter, logs } from '../models/logs.js';
import { pets } from '../models/pets.js';
import { NEGLECT_THRESHOLD_MS } from '../utils/config.js';
import { CreateLogSchema } from '../validators/logs.js';

export function createLog(req: Request, res: Response): void {
  const petId = Number(req.params.petId);
  const pet = pets.find((p) => p.id === petId);

  if (!pet) {
    res.status(404).json({ message: 'Pet not found' });
    return;
  }

  const msSinceFed = differenceInMilliseconds(new Date(), pet.lastFedAt);
  if (msSinceFed > NEGLECT_THRESHOLD_MS) {
    res.status(400).json({ message: 'This pet has been cooked. Adopt a new one.' });
    return;
  }

  const result = CreateLogSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json(result.error);
    return;
  }

  const habit = habits.find((h) => h.id === result.data.habitId);
  if (!habit || habit.petId !== petId) {
    res.status(400).json({ message: 'Habit does not belong to this pet' });
    return;
  }

  const statToBoost = habit.statBoost;
  pet[statToBoost] = Math.min(100, pet[statToBoost] + 10);
  pet.lastFedAt = new Date();

  const newLog: Log = {
    id: logIdCounter.value++,
    petId: petId,
    habitId: result.data.habitId,
    date: result.data.date,
    note: result.data.note,
  };

  logs.push(newLog);

  res.status(201).json(newLog);
}
