require('dotenv').config();
const express = require('express');
const scheduleRoutes = require('./routes/scheduleRoutes');

const app = express();
app.use(express.json());

app.use('/api', scheduleRoutes);

app.get('/', (req, res) => res.send({ status: 'ok', service: 'calendar-conflicts' }));

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
