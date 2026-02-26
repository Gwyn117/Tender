import { differenceInMilliseconds } from 'date-fns';
import { Request, Response } from 'express';
import { Pet } from '../entities/Pet.js';
import { petIdCounter, pets } from '../models/pets.js';
import { NEGLECT_THRESHOLD_MS } from '../utils/config.js';
import { CreatePetSchema } from '../validators/pets.js';

function getComputedPet(pet: Pet): Pet & { stage: string; stageEmoji: string } {
  const now = new Date();
  const msSinceFed = differenceInMilliseconds(now, pet.lastFedAt);

  if (msSinceFed > NEGLECT_THRESHOLD_MS) {
    return {
      ...pet,
      stage: 'Cooked',
      stageEmoji: '🍗',
    };
  }

  const totalLogs = 0;
  let stage = 'Egg';
  let stageEmoji = '🥚';

  if (totalLogs >= 15) {
    stage = 'Grown';
    stageEmoji = '🐓';
  } else if (totalLogs >= 5) {
    stage = 'Growing';
    stageEmoji = '🐥';
  } else if (totalLogs >= 1) {
    stage = 'Hatching';
    stageEmoji = '🐣';
  }

  return {
    ...pet,
    stage,
    stageEmoji,
  };
}

export function createPet(req: Request, res: Response): void {
  const result = CreatePetSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json(result.error);
    return;
  }

  const newPet: Pet = {
    id: petIdCounter.value++,
    name: result.data.name,
    species: result.data.species,
    happiness: 50,
    hunger: 50,
    energy: 50,
    lastFedAt: new Date(),
  };

  pets.push(newPet);
  res.status(201).json(getComputedPet(newPet));
}

export function getAllPets(req: Request, res: Response): void {
  const { species, minHappiness } = req.query;
  let filteredPets = [...pets];

  if (species) {
    filteredPets = filteredPets.filter((p) => p.species === species);
  }

  if (minHappiness) {
    const minH = Number(minHappiness);
    filteredPets = filteredPets.filter((p) => p.happiness >= minH);
  }

  const results = filteredPets.map((p) => getComputedPet(p));
  res.status(200).json(results);
}

export function getPetById(req: Request, res: Response): void {
  const petId = Number(req.params.id);
  const pet = pets.find((p) => p.id === petId);

  if (!pet) {
    res.status(404).json({ message: 'Pet not found' });
    return;
  }

  res.status(200).json(getComputedPet(pet));
}
