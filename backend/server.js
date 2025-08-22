import bcrypt from 'bcrypt'
import cors from 'cors'
import express from 'express'
import mysql from 'mysql'

const app = express()
app.use(
	cors({
		origin: 'http://localhost:5173' // Vervang dit door de URL van je frontend
	})
)
app.use(express.json())

const db = mysql.createConnection({
	host: 'localhost',
	user: 'root', // standaard gebruiker
	password: '', // standaard wachtwoord
	database: 'todo_app' // vervang dit door je database naam
})

db.connect(err => {
	if (err) throw err
	console.log('Database connected!')
})

// Route voor registratie
app.post('/api/register', (req, res) => {
	const { username, password } = req.body
	const hashedPassword = bcrypt.hashSync(password, 10) // Hash het wachtwoord

	const sql = 'INSERT INTO users (username, password) VALUES (?, ?)'
	db.query(sql, [username, hashedPassword], (err, result) => {
		if (err) {
			console.error(err)
			return res.status(500).json({ error: 'Er is een fout opgetreden' })
		}
		res.status(201).json({ id: result.insertId, username })
	})
})

// Route voor inloggen
app.post('/api/login', (req, res) => {
	const { username, password } = req.body

	const sql = 'SELECT * FROM users WHERE username = ?'
	db.query(sql, [username], (err, results) => {
		if (err) {
			console.error(err)
			return res.status(500).json({ error: 'Er is een fout opgetreden' })
		}
		if (results.length === 0) {
			return res.status(401).json({ error: 'Ongeldige gebruikersnaam of wachtwoord' })
		}

		const user = results[0]
		const isPasswordValid = bcrypt.compareSync(password, user.password)
		if (!isPasswordValid) {
			return res.status(401).json({ error: 'Ongeldige gebruikersnaam of wachtwoord' })
		}

		res.json({ message: 'Inloggen succesvol', userId: user.id })
	})
})

app.get('/api/tasks/search', (req, res) => {
	const { term, user_id } = req.query // Verkrijg de zoekterm en gebruikers-ID uit de query parameters
	const sql = 'SELECT * FROM tasks WHERE naam LIKE ? AND user_id = ?' // Zorg ervoor dat je de juiste query gebruikt
	db.query(sql, [`%${term}%`, user_id], (err, results) => {
		if (err) {
			console.error(err)
			return res.status(500).json({ error: 'Er is een fout opgetreden' })
		}
		res.json(results)
	})
})

// Route voor het toevoegen van een taak
app.post('/api/data', (req, res) => {
	const { naam, waarde } = req.body
	const sql = 'INSERT INTO tasks (naam, waarde) VALUES (?, ?)'
	db.query(sql, [naam, waarde], (err, result) => {
		if (err) {
			console.error(err) // Log de fout
			return res.status(500).json({ error: 'Er is een fout opgetreden' })
		}
		res.json({ id: result.insertId, naam, waarde, completed: false })
	})
})

// Route voor het bijwerken van een taak
app.put('/api/data/:id', (req, res) => {
	const { id } = req.params
	const { naam, waarde, completed } = req.body
	const sql = 'UPDATE tasks SET naam = ?, waarde = ?, completed = ? WHERE id = ?'
	db.query(sql, [naam, waarde, completed, id], (err, result) => {
		if (err) {
			console.error(err)
			return res.status(500).json({ error: 'Er is een fout opgetreden' })
		}
		if (result.affectedRows === 0) {
			return res.status(404).json({ error: 'Taak niet gevonden' })
		}
		res.send('Task updated successfully!')
	})
})

// Route voor het verwijderen van een taak
app.delete('/api/data/:id', (req, res) => {
	const { id } = req.params
	const sql = 'DELETE FROM tasks WHERE id = ?'
	db.query(sql, [id], (err, result) => {
		if (err) {
			console.error(err) // Log de fout
			return res.status(500).json({ error: 'Er is een fout opgetreden' })
		}
		if (result.affectedRows === 0) {
			return res.status(404).json({ error: 'Taak niet gevonden' })
		}
		res.send('Task deleted successfully!')
	})
})

app.listen(5001, () => {
	console.log('Server running on port 5001')
})
