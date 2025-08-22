import axios from 'axios'
import { useState } from 'react'
import './LoginPage.css' // Zorg ervoor dat je het CSS-bestand importeert

const LoginPage = ({ onLoginSuccess }) => {
	const [username, setUsername] = useState('')
	const [password, setPassword] = useState('')
	const [isRegistering, setIsRegistering] = useState(false)
	const [error, setError] = useState('')

	const handleLogin = async e => {
		e.preventDefault()
		try {
			const response = await axios.post('http://localhost:5001/api/login', {
				username,
				password
			})
			console.log(response.data)
			if (response.data.userId) {
				localStorage.setItem('userId', response.data.userId)
				onLoginSuccess()
			} else {
				setError('Inloggen mislukt. Probeer het opnieuw.')
			}
		} catch {
			setError('Inloggen mislukt. Controleer je gebruikersnaam en wachtwoord.')
		}
	}

	const handleRegister = async e => {
		e.preventDefault()
		try {
			const response = await axios.post('http://localhost:5001/api/register', {
				username,
				password
			})
			console.log(response.data)
			if (response.data.id) {
				localStorage.setItem('userId', response.data.id)
			}
			setIsRegistering(false)
		} catch {
			setError('Registratie mislukt. Probeer het opnieuw.')
		}
	}

	return (
		<div className="login-container">
			<h2>{isRegistering ? 'Registreren' : 'Inloggen'}</h2>
			<form class="loginform" onSubmit={isRegistering ? handleRegister : handleLogin}>
				<div>
					<label htmlFor="username">Gebruikersnaam:</label>
					<input
						id="username"
						type="text"
						value={username}
						onChange={e => setUsername(e.target.value)}
						required
					/>
				</div>
				<div>
					<label htmlFor="password">Wachtwoord:</label>
					<input
						id="password"
						type="password"
						value={password}
						onChange={e => setPassword(e.target.value)}
						required
					/>
				</div>
				<button type="submit">{isRegistering ? 'Registreren' : 'Inloggen'}</button>
				{error && <p className="error-message">{error}</p>}
			</form>
			<button
				type="button"
				className="toggle-button"
				onClick={() => setIsRegistering(!isRegistering)}
			>
				{isRegistering ? 'Heb je al een account? Inloggen' : 'Geen account? Registreren'}
			</button>
		</div>
	)
}

export default LoginPage
