import 'dotenv/config';
import express from 'express';
import { createHabit, getHabitsByPet } from './controllers/habits.js';
import { createLog } from './controllers/logs.js';
import { createPet, getAllPets } from './controllers/pets.js';
const app = express();
app.use(express.json());
// --- Your routes will go below this line ---
app.post('/pets', createPet);
app.get('/pets', getAllPets);
app.post('/pets/:petId/habits', createHabit);
app.get('/pets/:petId/habits', getHabitsByPet);
app.post('/pets/:petId/logs', createLog);
// --- Your routes will go above this line ---
const PORT = process.env.PORT;
app.listen(PORT, () => {
    console.log(`Tender listening on http://localhost:${PORT}`);
});
//# sourceMappingURL=index.js.map