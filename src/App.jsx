import { useState } from 'react'
import LoginPage from './LoginPage.jsx'
import TodoList from './ToDOList.jsx'

function App() {
	const [isLoggedIn, setIsLoggedIn] = useState(false)

	const handleLoginSuccess = () => {
		setIsLoggedIn(true)
	}

	return <div>{isLoggedIn ? <TodoList /> : <LoginPage onLoginSuccess={handleLoginSuccess} />}</div>
}

export default App
