import { useState, useEffect } from 'react'

function App() {
  const [darkMode, setDarkMode] = useState(true)
  const [display, setDisplay] = useState('0')
  const [expression, setExpression] = useState('')
  const [previousValue, setPreviousValue] = useState(null)
  const [operation, setOperation] = useState(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  // Support du clavier
  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key

      // Chiffres 0-9
      if (key >= '0' && key <= '9') {
        inputDigit(parseInt(key))
      }
      // Opérations
      else if (key === '+') {
        performOperation('add')
      }
      else if (key === '-') {
        performOperation('subtract')
      }
      else if (key === '*' || key === 'x' || key === 'X') {
        performOperation('multiply')
      }
      else if (key === '/' || key === '÷') {
        event.preventDefault() // Empêcher la recherche rapide dans le navigateur
        performOperation('divide')
      }
      // Égal
      else if (key === 'Enter' || key === '=') {
        performEquals()
      }
      // Clear
      else if (key === 'Escape' || key === 'c' || key === 'C') {
        clear()
      }
      // Point décimal
      else if (key === '.' || key === ',') {
        inputDot()
      }
      // Pourcentage
      else if (key === '%') {
        inputPercent()
      }
      // Backspace - supprimer le dernier chiffre
      else if (key === 'Backspace') {
        if (display.length > 1) {
          setDisplay(display.slice(0, -1))
        } else {
          setDisplay('0')
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [display, previousValue, operation, waitingForOperand])

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
  }

  const inputDigit = (digit) => {
    if (waitingForOperand) {
      setDisplay(String(digit))
      setWaitingForOperand(false)
    } else {
      setDisplay(display === '0' ? String(digit) : display + digit)
    }
  }

  const inputDot = () => {
    if (waitingForOperand) {
      setDisplay('0.')
      setWaitingForOperand(false)
    } else if (display.indexOf('.') === -1) {
      setDisplay(display + '.')
    }
  }

  const clear = () => {
    setDisplay('0')
    setExpression('')
    setPreviousValue(null)
    setOperation(null)
    setWaitingForOperand(false)
  }

  const toggleSign = () => {
    const newValue = parseFloat(display) * -1
    setDisplay(String(newValue))
  }

  const inputPercent = () => {
    const value = parseFloat(display)
    setDisplay(String(value / 100))
  }

  const performOperation = (nextOperation) => {
    const inputValue = parseFloat(display)

    if (previousValue === null) {
      setPreviousValue(inputValue)
      setExpression(`${inputValue} ${getOperationSymbol(nextOperation)}`)
    } else if (operation) {
      const currentValue = previousValue || 0
      const newValue = calculate(currentValue, inputValue, operation)
      
      // Gestion de l'erreur de division par zéro
      if (newValue === 'Erreur') {
        setDisplay('Erreur')
        setExpression('')
        setPreviousValue(null)
        setOperation(null)
        setWaitingForOperand(true)
        return
      }
      
      setDisplay(String(newValue))
      setPreviousValue(newValue)
      setExpression(`${newValue} ${getOperationSymbol(nextOperation)}`)
    }

    setWaitingForOperand(true)
    setOperation(nextOperation)
  }

  const calculate = (firstValue, secondValue, operation) => {
    switch (operation) {
      case 'add':
        return firstValue + secondValue
      case 'subtract':
        return firstValue - secondValue
      case 'multiply':
        return firstValue * secondValue
      case 'divide':
        if (secondValue === 0) {
          return 'Erreur'
        }
        return firstValue / secondValue
      default:
        return secondValue
    }
  }

  const getOperationSymbol = (operation) => {
    switch (operation) {
      case 'add':
        return '+'
      case 'subtract':
        return '-'
      case 'multiply':
        return '×'
      case 'divide':
        return '÷'
      default:
        return ''
    }
  }

  const performEquals = () => {
    const inputValue = parseFloat(display)

    if (previousValue !== null && operation) {
      const newValue = calculate(previousValue, inputValue, operation)
      const prevSymbol = getOperationSymbol(operation)
      
      // Gestion de l'erreur lorsqu'on divise par 0
      if (newValue === 'Erreur') {
        setDisplay('Erreur')
        setExpression(`${previousValue} ${prevSymbol} ${inputValue}`)
        setPreviousValue(null)
        setOperation(null)
        setWaitingForOperand(true)
        return
      }
      
      setDisplay(String(newValue))
      setExpression(`${previousValue} ${prevSymbol} ${inputValue}`)
      setPreviousValue(null)
      setOperation(null)
      setWaitingForOperand(true)
    }
  }

  const Button = ({ children, onClick, className = "", variant = "number" }) => {
    const baseClasses = "flex min-w-[56px] sm:min-w-[64px] h-14 sm:h-16 cursor-pointer items-center justify-center overflow-hidden rounded-xl text-lg sm:text-xl font-bold transition-transform active:scale-95"
    
    const variantClasses = {
      number: "bg-white text-gray-800 dark:bg-[#333333] dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-500/50",
      function: "bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-gray-500",
      operation: "bg-primary text-white text-xl sm:text-2xl hover:bg-opacity-90",
      equals: "bg-green-500 text-white text-xl sm:text-2xl hover:bg-green-600 dark:bg-green-600 dark:hover:bg-green-700"
    }

    return (
      <button 
        onClick={onClick}
        className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      >
        <span>{children}</span>
      </button>
    )
  }

  return (
    <div className="font-display bg-background-light dark:bg-background-dark min-h-screen w-full flex items-center justify-center p-2 sm:p-4">
      <main className="w-full max-w-sm">
        <div className="flex flex-col rounded-xl bg-white/70 dark:bg-[#1E1E1E] shadow-xl overflow-hidden">
          {/* Header */}
          <header className="flex items-center justify-between whitespace-nowrap p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3 text-gray-800 dark:text-gray-200">
              <div className="size-4 sm:size-5 text-primary">
                <svg fill="currentColor" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                  <g clipPath="url(#clip0_6_535)">
                    <path clipRule="evenodd" d="M47.2426 24L24 47.2426L0.757355 24L24 0.757355L47.2426 24ZM12.2426 21H35.7574L24 9.24264L12.2426 21Z" fill="currentColor" fillRule="evenodd"></path>
                  </g>
                  <defs>
                    <clipPath id="clip0_6_535"><rect fill="white" height="48" width="48"></rect></clipPath>
                  </defs>
                </svg>
              </div>
              <h2 className="text-sm sm:text-base font-bold tracking-tight">React Calculator</h2>
            </div>
            <button 
              onClick={toggleDarkMode}
              className="flex h-8 w-8 sm:h-9 sm:w-9 cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200 transition-colors hover:bg-gray-300 dark:hover:bg-gray-600"
            >
              <span className="material-symbols-outlined text-lg sm:text-xl">
                {darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </header>

          {/* Display */}
          <div className="flex flex-col items-end px-4 sm:px-6 pt-8 sm:pt-12 pb-3 sm:pb-4">
            <p className="text-gray-500 dark:text-gray-400 text-base sm:text-lg font-normal leading-normal min-h-[24px] sm:min-h-[28px]">
              {expression || '\u00A0'}
            </p>
            <h1 className="text-gray-900 dark:text-white text-4xl sm:text-5xl font-bold leading-tight tracking-tight break-all">
              {display}
            </h1>
          </div>

          {}
          <div className="grid grid-cols-4 gap-2 sm:gap-3 p-3 sm:p-4 bg-gray-100/50 dark:bg-black/20">
            <Button variant="function" onClick={clear}>AC</Button>
            <Button variant="function" onClick={toggleSign}>+/-</Button>
            <Button variant="function" onClick={inputPercent}>%</Button>
            <Button variant="operation" onClick={() => performOperation('divide')}>÷</Button>

            <Button onClick={() => inputDigit(7)}>7</Button>
            <Button onClick={() => inputDigit(8)}>8</Button>
            <Button onClick={() => inputDigit(9)}>9</Button>
            <Button variant="operation" onClick={() => performOperation('multiply')}>×</Button>

            <Button onClick={() => inputDigit(4)}>4</Button>
            <Button onClick={() => inputDigit(5)}>5</Button>
            <Button onClick={() => inputDigit(6)}>6</Button>
            <Button variant="operation" onClick={() => performOperation('subtract')}>-</Button>

            <Button onClick={() => inputDigit(1)}>1</Button>
            <Button onClick={() => inputDigit(2)}>2</Button>
            <Button onClick={() => inputDigit(3)}>3</Button>
            <Button variant="operation" onClick={() => performOperation('add')}>+</Button>

            <Button className="col-span-2" onClick={() => inputDigit(0)}>0</Button>
            <Button onClick={inputDot}>.</Button>
            <Button variant="equals" onClick={performEquals}>=</Button>
          </div>

          {}
          <footer className="py-3 sm:py-4 px-4 text-center bg-gray-50/50 dark:bg-black/10">
            <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">
              Réalisé par <span className="font-bold text-primary">El Amrani Mohammed</span> avec ReactJS
            </p>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App

