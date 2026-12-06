import { useState } from 'react'

function Login({ onSwitchToRegister, onOpenPhoneLogin, onSocialLogin }) {
  const [status, setStatus] = useState('')
  const [isError, setIsError] = useState(false)
  const [loadingProvider, setLoadingProvider] = useState('')

  const handleSocialClick = async (provider) => {
    setStatus('')
    setIsError(false)

    if (typeof onSocialLogin === 'function') {
      onSocialLogin(provider)
      return
    }

    setLoadingProvider(provider)
    try {
      setIsError(false)
      setStatus('Continue with ' + provider + ' selected.')
    } finally {
      setLoadingProvider('')
    }
  }

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden flex-col items-center justify-center bg-gradient-to-b from-amber-500 via-amber-400 to-yellow-300 px-4 py-10 sm:px-8 lg:px-12 font-sans">
      <div className="flex w-full max-w-sm sm:max-w-md lg:max-w-lg flex-col items-center">
        <div className="mb-3 flex items-center justify-center">
          <img
            src="/OW.png"
            alt="Oway Logo"
            className="h-16 sm:h-20 w-auto object-contain drop-shadow-sm"
          />
        </div>

        <p className="mb-10 sm:mb-12 text-center text-sm sm:text-base font-medium tracking-wide text-white/95 drop-shadow-sm">
          Oway is your everyday
        </p>

        <div className="w-full space-y-5">
          <button
            type="button"
            disabled={Boolean(loadingProvider)}
            onClick={() => handleSocialClick('Facebook')}
            className="flex w-full cursor-pointer items-center rounded-full bg-gray-100/95 px-6 py-4 text-sm sm:text-base font-medium text-gray-800 shadow-sm transition hover:bg-white active:scale-99 disabled:opacity-60"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white font-bold text-base">
              f
            </span>
            <span className="flex-1 text-center pr-7">
              {loadingProvider === 'Facebook' ? 'Connecting...' : 'Continue With Facebook'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenPhoneLogin}
            className="flex w-full cursor-pointer items-center rounded-full bg-gray-100/95 px-6 py-4 text-sm sm:text-base font-medium text-gray-800 shadow-sm transition hover:bg-white active:scale-99"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center text-gray-800">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-5 w-5"
              >
                <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
              </svg>
            </span>
            <span className="flex-1 text-center pr-7">
              Continue With Phone Number
            </span>
          </button>
        </div>

        <p className="mt-6 text-center text-xs sm:text-sm font-medium text-gray-800">
          Don’t have an account?{' '}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="cursor-pointer font-semibold text-blue-600 hover:underline"
          >
            Sign up
          </button>
        </p>

        <div className="my-7 flex w-full items-center gap-4">
          <div className="h-px flex-1 bg-amber-600/35" />
          <span className="text-xs sm:text-sm font-medium text-gray-800">or</span>
          <div className="h-px flex-1 bg-amber-600/35" />
        </div>

        <button
          type="button"
          disabled={Boolean(loadingProvider)}
          onClick={() => handleSocialClick('Google')}
          className="flex w-full cursor-pointer items-center rounded-full bg-gray-100/95 px-6 py-4 text-sm sm:text-base font-medium text-gray-800 shadow-sm transition hover:bg-white active:scale-99 disabled:opacity-60"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center font-extrabold text-lg">
            <span className="bg-gradient-to-tr from-blue-600 via-red-500 to-yellow-400 bg-clip-text text-transparent">
              G
            </span>
          </span>
          <span className="flex-1 text-center pr-7">
            {loadingProvider === 'Google' ? 'Connecting...' : 'Continue With Google'}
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

export default Login