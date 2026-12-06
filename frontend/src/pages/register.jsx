import { useState } from 'react'

function Register({ onSwitchToLogin, onForgotPassword, onSocialLogin }) {
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState('')
  const [isError, setIsError] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('')
    setIsError(false)

    if (!name.trim()) {
      setIsError(true)
      setStatus('Please enter your name.')
      return
    }

    if (!contact.trim()) {
      setIsError(true)
      setStatus('Please enter your email or mobile number.')
      return
    }

    if (password.length < 6) {
      setIsError(true)
      setStatus('Password must be at least 6 characters.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('http://127.0.0.1:8000/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name,
          contact: contact,
          password: password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        const firstError = data.errors
          ? Object.values(data.errors).flat()[0]
          : data.message || 'Registration failed'
        setIsError(true)
        setStatus(firstError)
      } else {
        if (data.token) {
          localStorage.setItem('oway_token', data.token)
        }
        setIsError(false)
        setStatus(data.message + ' - Welcome, ' + data.user.name)
      }
    } catch (err) {
      setIsError(true)
      setStatus('Cannot connect to server. Check if Laravel is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden flex-col items-center bg-gradient-to-b from-amber-500 via-amber-400 to-yellow-300 px-4 py-8 sm:px-8 lg:px-12 font-sans">
      <div className="relative flex w-full max-w-sm sm:max-w-md lg:max-w-lg flex-col items-center">
        <button
          type="button"
          onClick={onSwitchToLogin}
          aria-label="Back"
          className="absolute left-0 top-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-gray-900 transition hover:bg-black/10"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div className="mb-3 flex items-center justify-center">
          <img
            src="/OW.png"
            alt="Oway Logo"
            className="h-16 sm:h-20 w-auto object-contain drop-shadow-sm"
          />
        </div>

        <p className="mb-8 sm:mb-10 text-center text-sm sm:text-base font-medium tracking-wide text-white/95 drop-shadow-sm">
          Oway is your everyday
        </p>

        <form onSubmit={handleSubmit} className="w-full space-y-5">
          <div>
            <label
              htmlFor="reg-name"
              className="mb-2 block text-sm sm:text-base font-medium text-gray-900"
            >
              Name
            </label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your Name"
              className="w-full rounded-xl bg-gray-100/95 px-4 py-3.5 text-sm sm:text-base text-gray-900 placeholder-gray-400 shadow-sm outline-none transition focus:bg-white focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="reg-contact"
              className="mb-2 block text-sm sm:text-base font-medium text-gray-900"
            >
              Email or Phone Number
            </label>
            <input
              id="reg-contact"
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Email or Mobile Number"
              className="w-full rounded-xl bg-gray-100/95 px-4 py-3.5 text-sm sm:text-base text-gray-900 placeholder-gray-400 shadow-sm outline-none transition focus:bg-white focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="reg-password"
                className="text-sm sm:text-base font-medium text-gray-900"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  if (typeof onForgotPassword === 'function') {
                    onForgotPassword()
                  } else {
                    setIsError(false)
                    setStatus('Password reset option can be added next.')
                  }
                }}
                className="cursor-pointer text-xs sm:text-sm font-medium text-blue-500 hover:underline"
              >
                Forgot Password?
              </button>
            </div>
            <input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl bg-gray-100/95 px-4 py-3.5 text-sm sm:text-base text-gray-900 placeholder-gray-400 shadow-sm outline-none transition focus:bg-white focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="pt-3 flex justify-center">
            <button
              type="submit"
              disabled={loading}
              className="w-40 sm:w-44 cursor-pointer rounded-xl bg-indigo-950 py-3.5 text-sm sm:text-base font-semibold text-white shadow-md transition hover:bg-indigo-900 active:scale-98 disabled:opacity-60"
            >
              {loading ? 'Signing Up...' : 'Sign Up'}
            </button>
          </div>
        </form>

        <p className="mt-5 text-center text-xs sm:text-sm font-medium text-gray-800">
          Have you account?{' '}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="cursor-pointer font-semibold text-blue-600 hover:underline"
          >
            Log in
          </button>
        </p>

        <div className="my-6 flex w-full items-center gap-4">
          <div className="h-px flex-1 bg-amber-600/35" />
          <span className="text-xs sm:text-sm font-medium text-gray-800">or</span>
          <div className="h-px flex-1 bg-amber-600/35" />
        </div>

        <button
          type="button"
          onClick={() => {
            if (typeof onSocialLogin === 'function') {
              onSocialLogin('Google')
            } else {
              setIsError(false)
              setStatus('Continue with Google selected.')
            }
          }}
          className="flex w-full cursor-pointer items-center rounded-full bg-gray-100/95 px-6 py-4 text-sm sm:text-base font-medium text-gray-800 shadow-sm transition hover:bg-white active:scale-99"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center font-extrabold text-lg">
            <span className="bg-gradient-to-tr from-blue-600 via-red-500 to-yellow-400 bg-clip-text text-transparent">
              G
            </span>
          </span>
          <span className="flex-1 text-center pr-7">
            Continue With Google
          </span>
        </button>

        {status && (
          <div
            className={
              isError
                ? 'mt-5 w-full rounded-lg bg-red-100 border border-red-300 px-4 py-2 text-center text-xs sm:text-sm font-semibold text-red-800 shadow'
                : 'mt-5 w-full rounded-lg bg-white/90 px-4 py-2 text-center text-xs sm:text-sm font-medium text-gray-800 shadow'
            }
          >
            {status}
          </div>
        )}
      </div>
    </div>
  )
}

export default Register