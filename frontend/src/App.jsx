import { useState } from 'react'
import Login from './pages/login'
import Register from './pages/register'
import PhoneLogin from './pages/PhoneLogin'

function App() {
  const [screen, setScreen] = useState('login')

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      {screen === 'login' && (
        <Login
          onSwitchToRegister={() => setScreen('register')}
          onOpenPhoneLogin={() => setScreen('phone')}
        />
      )}

      {screen === 'register' && (
        <Register
          onSwitchToLogin={() => setScreen('login')}
        />
      )}

      {screen === 'phone' && (
        <PhoneLogin
          onBack={() => setScreen('login')}
        />
      )}
    </div>
  )
}

export default App