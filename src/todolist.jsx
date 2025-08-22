import { useEffect, useState } from 'react'

function TodoList() {
	const [tasks, setTasks] = useState([])
	const [allTasks, setAllTasks] = useState([]) // Nieuwe state voor alle taken
	const [newTask, setNewTask] = useState('')
	const [newNote, setNewNote] = useState('')
	const [editIndex, setEditIndex] = useState(null)
	const [editTask, setEditTask] = useState('')
	const [editNote, setEditNote] = useState('')
	const [searchTerm, setSearchTerm] = useState('') // Nieuwe state voor zoekterm

	useEffect(() => {
		const fetchTasks = async () => {
			const userId = localStorage.getItem('userId')
			const response = await fetch(`http://localhost:5001/api/tasks/${userId}`)
			const data = await response.json()
			console.log('Fetched tasks:', data)
			setTasks(data)
			setAllTasks(data) // Bewaar de originele takenlijst
		}
		fetchTasks()
	}, [])

	const addTask = async () => {
		if (newTask.trim() !== '') {
			const userId = localStorage.getItem('userId')
			const response = await fetch('http://localhost:5001/api/data', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ naam: newTask, waarde: newNote, userId })
			})

			if (!response.ok) {
				console.error('Error adding task:', response.statusText)
				return
			}

			const data = await response.json()
			setTasks([...tasks, { id: data.id, naam: newTask, waarde: newNote, completed: false }])
			setNewTask('')
			setNewNote('')
		}
	}

	const deleteTask = async index => {
		const taskToDelete = tasks[index]
		await fetch(`http://localhost:5001/api/data/${taskToDelete.id}`, {
			method: 'DELETE'
		})

		const updatedTasks = tasks.filter((_, i) => i !== index)
		setTasks(updatedTasks)
	}

	const updateTask = async () => {
		if (editTask.trim() !== '') {
			const updatedTasks = [...tasks]
			updatedTasks[editIndex] = { ...updatedTasks[editIndex], naam: editTask, waarde: editNote }
			setTasks(updatedTasks)
			setEditIndex(null)
			setEditTask('')
			setEditNote('')

			await fetch(`http://localhost:5001/api/data/${updatedTasks[editIndex].id}`, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ naam: editTask, waarde: editNote })
			})
		}
	}

	const toggleTaskCompletion = async index => {
		const updatedTasks = [...tasks]
		updatedTasks[index].completed = !updatedTasks[index].completed
		setTasks(updatedTasks)

		await fetch(`http://localhost:5001/api/data/${updatedTasks[index].id}`, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ completed: updatedTasks[index].completed })
		})
	}

	const handleSearch = async term => {
		setSearchTerm(term)
		if (term === '') {
			setTasks(allTasks)
			return
		}
		const userId = localStorage.getItem('userId')
		const response = await fetch(
			`http://localhost:5001/api/tasks/search?term=${term}&userId=${userId}`
		)
		const data = await response.json()
		console.log('Search results:', data) // Log de zoekresultaten
		setTasks(data)
	}

	return (
		<div className="to-do-list">
			<h1>To-Do List</h1>
			<div className="logout-container">
				<button type="button" onClick={logout} className="logout-button">
					Uitloggen
				</button>
			</div>
			<div className='taakinvoer'>

				<input
					type="text"
					placeholder="Voer een nieuwe taak in..."
					value={newTask}
					onChange={e => setNewTask(e.target.value)}
				/>
				<textarea
					placeholder="Voer een notitie voor deze taak in..."
					value={newNote}
					onChange={e => setNewNote(e.target.value)}
					rows="4"
					cols="50"
				/>
				<button type="button" className="add-button" onClick={addTask}>
					Voeg Taak Toe
				</button>
			</div>
			<div>
				<input
					type="text"
					placeholder="Zoek taken..."
					value={searchTerm}
					onChange={e => handleSearch(e.target.value)} // Roep de zoekfunctie aan
				/>
			</div>

			<ol>
				{tasks.map((task, index) => (
					<li key={task.id} style={{ textDecoration: task.completed ? 'line-through' : 'none' }}>
						<input
							type="checkbox"
							checked={task.completed}
							onChange={() => toggleTaskCompletion(index)}
						/>
						<span className="text">{task.naam}</span>
						<div className="button-group">
							<button
								type="button"
								className="edit-button"
								onClick={() => {
									setEditIndex(index)
									setEditTask(task.naam)
									setEditNote(task.waarde)
								}}
							>
								Bewerken
							</button>
							<button type="button" className="delete-button" onClick={() => deleteTask(index)}>
								Verwijderen
							</button>
						</div>
					</li>
				))}
			</ol>

			{editIndex !== null && (
				<div>
					<h2>Bewerk Taak</h2>
					<input type="text" value={editTask} onChange={e => setEditTask(e.target.value)} />
					<textarea
						value={editNote}
						onChange={e => setEditNote(e.target.value)}
						rows="4"
						cols="50"
					/>
					<button type="button" onClick={updateTask}>
						Taak Bijwerken
					</button>
					<button type="button" onClick={() => setEditIndex(null)}>
						Annuleren
					</button>
				</div>
			)}
		</div>
	)
}
const logout = async () => {
	await fetch('http://localhost:5001/api/logout', {
		method: 'POST'
	})
	localStorage.removeItem('user_id')
	window.location.href = '/login'
}
export default TodoList
