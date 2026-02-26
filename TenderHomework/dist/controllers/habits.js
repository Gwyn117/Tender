import { differenceInMilliseconds } from 'date-fns';
import { habitIdCounter, habits } from '../models/habits.js';
import { pets } from '../models/pets.js';
import { NEGLECT_THRESHOLD_MS } from '../utils/config.js';
import { CreateHabitSchema } from '../validators/habits.js';
export function createHabit(req, res) {
    const petId = Number(req.params.petId);
    const pet = pets.find((p) => p.id === petId);
    if (!pet) {
        res.status(404).json({ message: 'Pet not found' });
        return;
    }
    if (differenceInMilliseconds(new Date(), pet.lastFedAt) > NEGLECT_THRESHOLD_MS) {
        res.status(400).json({ message: 'This pet has been cooked. Adopt a new one.' });
        return;
    }
    const result = CreateHabitSchema.safeParse(req.body);
    if (!result.success) {
        res.status(400).json(result.error);
        return;
    }
    const newHabit = {
        id: habitIdCounter.value++,
        petId: petId,
        ...result.data,
    };
    habits.push(newHabit);
    res.status(201).json(newHabit);
}
export function getHabitsByPet(req, res) {
    const petId = Number(req.params.petId);
    const { category } = req.query;
    const petExists = pets.some((p) => p.id === petId);
    if (!petExists) {
        res.status(404).json({ message: 'Pet not found' });
        return;
    }
    let petHabits = habits.filter((h) => h.petId === petId);
    if (category) {
        petHabits = petHabits.filter((h) => h.category === category);
    }
    res.status(200).json(petHabits);
}
//# sourceMappingURL=habits.js.map