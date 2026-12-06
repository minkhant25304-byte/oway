import { useState } from 'react'

function PhoneLogin({ onBack }) {
  const [countryCode, setCountryCode] = useState('+95')
  const [phone, setPhone] = useState('')
  const [fullPhone, setFullPhone] = useState('')
  const [codeSent, setCodeSent] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [status, setStatus] = useState('')
  const [isError, setIsError] = useState(false)
  const [loading, setLoading] = useState(false)

  const sendCode = async (channel) => {
    setStatus('')
    setIsError(false)

    if (!phone.trim()) {
      setIsError(true)
      setStatus('Please enter your phone number.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('http://127.0.0.1:8000/api/phone/send-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          country_code: countryCode,
          phone: phone,
          channel: channel,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        const firstError = data.errors
          ? Object.values(data.errors).flat()[0]
          : data.message || 'Failed to send code'
        setIsError(true)
        setStatus(firstError)
      } else {
        setFullPhone(data.phone)
        setCodeSent(true)
        setIsError(false)
        setStatus(
          data.message + ' (' + data.phone + ') - Test Code: ' + data.debug_code
        )
      }
    } catch (err) {
      setIsError(true)
      setStatus('Cannot connect to server. Check if Laravel is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleNext = (e) => {
    e.preventDefault()
    sendCode('sms')
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    setStatus('')
    setIsError(false)

    if (otpCode.trim().length !== 6) {
      setIsError(true)
      setStatus('Verification code must be exactly 6 digits.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('http://127.0.0.1:8000/api/phone/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          phone: fullPhone,
          code: otpCode,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        const firstError = data.errors
          ? Object.values(data.errors).flat()[0]
          : data.message || 'Verification failed'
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
    <div className="flex min-h-screen w-full overflow-x-hidden flex-col items-center bg-gradient-to-b from-amber-200/40 via-yellow-100/30 to-white px-4 py-8 sm:px-8 lg:px-12 font-sans">
      <div className="relative flex w-full max-w-sm sm:max-w-md lg:max-w-xl flex-col items-center">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="absolute left-0 top-0 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-gray-900 transition hover:bg-black/10"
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

        <div className="mb-3 sm:mb-4 flex items-center justify-center">
          <img
            src="/OW.png"
            alt="Oway Logo"
            className="h-20 sm:h-24 lg:h-28 w-auto object-contain drop-shadow-sm"
          />
        </div>

        <h1 className="mb-8 sm:mb-10 text-center text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">
          Get Started
        </h1>

        {!codeSent ? (
          <form onSubmit={handleNext} className="w-full max-w-xs sm:max-w-sm flex flex-col items-center">
            <div className="w-full mb-8 sm:mb-10">
              <label
                htmlFor="phone-input"
                className="mb-3 block text-sm sm:text-base font-bold text-gray-900"
              >
                Mobile
              </label>

              <div className="flex items-end gap-3 sm:gap-4">
                <select
                  aria-label="Country Code"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="cursor-pointer border-b border-gray-400 bg-transparent pb-2 pr-1 text-sm sm:text-base font-medium text-gray-700 outline-none focus:border-amber-500"
                >
                  <option value="+95">+95</option>
                  <option value="+66">+66</option>
                  <option value="+65">+65</option>
                </select>

                <input
                  id="phone-input"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09771234567 or 9771234567"
                  className="flex-1 border-b border-gray-400 bg-transparent pb-2 text-sm sm:text-base text-gray-800 placeholder-gray-400 outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-48 sm:w-56 cursor-pointer rounded-full bg-amber-300/80 py-3 sm:py-3.5 text-sm sm:text-base font-semibold text-gray-900 shadow-sm transition hover:bg-amber-300 active:scale-98 disabled:opacity-60"
            >
              {loading ? 'Sending...' : 'Next'}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => sendCode('viber')}
              className="mt-6 sm:mt-8 cursor-pointer text-xs sm:text-sm text-gray-500 transition hover:text-gray-800 hover:underline disabled:opacity-60"
            >
              Send me a verification code through Viber
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="w-full max-w-xs sm:max-w-sm flex flex-col items-center">
            <div className="w-full mb-6">
              <label
                htmlFor="otp-input"
                className="mb-3 block text-sm sm:text-base font-bold text-gray-900"
              >
                Enter 6-Digit Code ({fullPhone})
              </label>

              <input
                id="otp-input"
                type="text"
                maxLength="6"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
                className="w-full border-b border-gray-400 bg-transparent pb-2 text-center tracking-widest text-lg sm:text-xl font-semibold text-gray-900 placeholder-gray-400 outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-48 sm:w-56 cursor-pointer rounded-full bg-amber-300/80 py-3 sm:py-3.5 text-sm sm:text-base font-semibold text-gray-900 shadow-sm transition hover:bg-amber-300 active:scale-98 disabled:opacity-60"
            >
              {loading ? 'Verifying...' : 'Verify Code'}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setCodeSent(false)
                setOtpCode('')
                setStatus('')
                setIsError(false)
              }}
              className="mt-5 cursor-pointer text-xs sm:text-sm text-gray-500 transition hover:text-gray-800 hover:underline disabled:opacity-60"
            >
              Change phone number
            </button>
          </form>
        )}

        {status && (
          <div
            className={
              isError
                ? 'mt-5 rounded-lg bg-red-100 border border-red-300 px-4 py-2 text-xs sm:text-sm font-semibold text-red-800 shadow'
                : 'mt-5 rounded-lg bg-amber-100 px-4 py-2 text-xs sm:text-sm font-medium text-gray-800 shadow'
            }
          >
            {status}
          </div>
        )}
      </div>
    </div>
  )
}

export default PhoneLogin