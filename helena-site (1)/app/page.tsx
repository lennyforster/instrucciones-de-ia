"use client"

import { useState, useEffect, useRef } from "react"
import { ArrowRight, Settings } from "lucide-react"
import { useRouter } from "next/navigation"

export default function Page() {
  const [showFlash, setShowFlash] = useState(false)
  const [showOptions, setShowOptions] = useState(false)
  const [bgColor, setBgColor] = useState("#f5f5f0")
  const [textColor, setTextColor] = useState("#000000")
  const [incorrectMode, setIncorrectMode] = useState(false)
  const [sensitivity, setSensitivity] = useState(1)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const router = useRouter()

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const dataArrayRef = useRef<Uint8Array | null>(null)
  const animationIdRef = useRef<number | null>(null)
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const savedBgColor = localStorage.getItem("bgColor")
    const savedTextColor = localStorage.getItem("textColor")
    const savedIncorrectMode = localStorage.getItem("incorrectMode")
    const savedSensitivity = localStorage.getItem("sensitivity")

    if (savedBgColor) setBgColor(savedBgColor)
    if (savedTextColor) setTextColor(savedTextColor)
    if (savedIncorrectMode) setIncorrectMode(savedIncorrectMode === "true")
    if (savedSensitivity) setSensitivity(Number.parseFloat(savedSensitivity))
  }, [])

  useEffect(() => {
    localStorage.setItem("bgColor", bgColor)
  }, [bgColor])

  useEffect(() => {
    localStorage.setItem("textColor", textColor)
  }, [textColor])

  useEffect(() => {
    localStorage.setItem("incorrectMode", String(incorrectMode))
  }, [incorrectMode])

  useEffect(() => {
    localStorage.setItem("sensitivity", String(sensitivity))
  }, [sensitivity])

  useEffect(() => {
    const initAudio = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        const audioContext = new AudioContext()
        const analyser = audioContext.createAnalyser()
        const source = audioContext.createMediaStreamSource(stream)

        analyser.fftSize = 256
        source.connect(analyser)

        audioContextRef.current = audioContext
        analyserRef.current = analyser
        dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount)

        drawWaveform()
      } catch (err) {
        console.log("[v0] Microphone access denied or not available")
      }
    }

    initAudio()

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current)
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (analyserRef.current && dataArrayRef.current) {
      drawWaveform()
    }
  }, [sensitivity, textColor])

  const drawWaveform = () => {
    if (!canvasRef.current || !analyserRef.current || !dataArrayRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const draw = () => {
      animationIdRef.current = requestAnimationFrame(draw)

      analyserRef.current!.getByteTimeDomainData(dataArrayRef.current!)

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      ctx.lineWidth = 2
      ctx.strokeStyle = textColor
      ctx.beginPath()

      const sliceWidth = canvas.width / dataArrayRef.current!.length
      let x = 0

      for (let i = 0; i < dataArrayRef.current!.length; i++) {
        const v = dataArrayRef.current![i] / 128.0
        const y = canvas.height / 2 + ((v - 1) * canvas.height * sensitivity) / 2

        if (i === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }

        x += sliceWidth
      }

      ctx.lineTo(canvas.width, canvas.height / 2)
      ctx.stroke()
    }

    draw()
  }

  const handleNextClick = () => {
    setShowFlash(true)
    setTimeout(() => {
      setShowFlash(false)
      router.push("/page-2")
    }, 300)
  }

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false)
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current)
      }
    } else {
      setIsRecording(true)
      setRecordingTime(0)
      timerIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="relative min-h-screen font-mono text-sm p-8" style={{ backgroundColor: bgColor, color: textColor }}>
      {isRecording && (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            border: "3px solid #ef4444",
            zIndex: 9999,
          }}
        />
      )}

      <div
        className={`fixed inset-0 pointer-events-none transition-opacity duration-300 ${
          showFlash ? "opacity-30" : "opacity-0"
        }`}
        style={{ backgroundColor: incorrectMode ? "#ef4444" : "#22c55e" }}
      />

      <div className="fixed top-8 right-8">
        helenadebuenosaires@gmail.com |{" "}
        <a href="#" className="underline">
          ACCOUNT
        </a>
      </div>

      <div className="max-w-2xl mx-auto mt-32">
        <h1 className="mb-6 font-normal">helena</h1>

        <p
          className="mb-8 leading-relaxed outline-none"
          contentEditable
          suppressContentEditableWarning
          onFocus={(e) => {
            const range = document.createRange()
            const sel = window.getSelection()
            range.selectNodeContents(e.currentTarget)
            range.collapse(false)
            sel?.removeAllRanges()
            sel?.addRange(range)
          }}
        >
          Que buena pregunta! La distancia total de la Muralla China es de aproximadamente 21.196 kilómetros, según la
          Administración Estatal del Patrimonio Cultural y Administración Nacional de Topografía y Cartografía,
          anunciada el 5 de junio de 2012.?
        </p>

        <div className="flex justify-end">
          <button onClick={handleNextClick} className="flex items-center gap-2 hover:opacity-70 transition-opacity">
            <span>next</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-64 space-y-2">
          <div className="flex gap-8">
            <div>
              <div>Modified</div>
              <div>2 minutes ago</div>
              <div>9 minutes ago</div>
              <div>13 minutes ago</div>
            </div>
            <div>
              <div>Words</div>
              <div>43</div>
              <div>133</div>
              <div>240</div>
            </div>
          </div>

          <div className="mt-8">
            <a href="#" className="hover:underline">
              RECORDING SIDE B
            </a>
          </div>

          <div className="mt-4">
            Remember to record in the highest possible quality. Your contributions help our world become a better place.
          </div>
        </div>
      </div>

      <canvas ref={canvasRef} width={800} height={100} className="fixed bottom-24 left-1/2 -translate-x-1/2" />

      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4">
        <button
          onClick={toggleRecording}
          className="px-3 py-1 hover:opacity-70 transition-opacity"
          style={{ color: "#ef4444" }}
        >
          {isRecording ? "Stop Recording" : "Start Recording"}
        </button>
        {isRecording && <span>{formatTime(recordingTime)}</span>}
      </div>

      <button
        onClick={() => setShowOptions(!showOptions)}
        className="fixed bottom-4 left-4 flex items-center gap-2 hover:opacity-70 transition-opacity"
      >
        <Settings className="w-4 h-4" />
        <span>options</span>
      </button>

      {showOptions && (
        <div
          className="fixed bottom-16 left-4 p-4 rounded-lg shadow-lg border"
          style={{ backgroundColor: bgColor, borderColor: textColor }}
        >
          <div className="space-y-4">
            <div>
              <label className="block mb-1">Background Color</label>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-full h-8 cursor-pointer"
              />
            </div>
            <div>
              <label className="block mb-1">Text Color</label>
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="w-full h-8 cursor-pointer"
              />
            </div>
            <div>
              <label className="block mb-1">Audio Sensitivity: {sensitivity.toFixed(1)}x</label>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.1"
                value={sensitivity}
                onChange={(e) => setSensitivity(Number.parseFloat(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="incorrectMode"
                checked={incorrectMode}
                onChange={(e) => setIncorrectMode(e.target.checked)}
                className="cursor-pointer"
              />
              <label htmlFor="incorrectMode" className="cursor-pointer">
                modo incorrecto
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
