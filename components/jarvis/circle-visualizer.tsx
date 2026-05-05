'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

interface CircleVisualizerProps {
  isActive: boolean
  status: 'idle' | 'listening' | 'processing' | 'speaking'
  onClick: () => void
}

export function CircleVisualizer({ isActive, status, onClick }: CircleVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const barsRef = useRef<number[]>(Array(32).fill(0))

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const size = 300
    canvas.width = size * 2
    canvas.height = size * 2
    ctx.scale(2, 2)

    const centerX = size / 2
    const centerY = size / 2
    const baseRadius = 80
    const maxBarHeight = 60
    const numBars = 32

    const getStatusColor = () => {
      switch (status) {
        case 'listening':
          return { r: 0, g: 210, b: 255 } // Ciano
        case 'processing':
          return { r: 255, g: 180, b: 0 } // Amarelo/Laranja
        case 'speaking':
          return { r: 0, g: 255, b: 150 } // Verde
        default:
          return { r: 60, g: 130, b: 180 } // Azul escuro
      }
    }

    const animate = () => {
      ctx.clearRect(0, 0, size, size)

      const color = getStatusColor()

      // Círculo de fundo com glow
      const gradient = ctx.createRadialGradient(
        centerX, centerY, baseRadius - 20,
        centerX, centerY, baseRadius + maxBarHeight + 20
      )
      gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, 0.1)`)
      gradient.addColorStop(0.5, `rgba(${color.r}, ${color.g}, ${color.b}, 0.05)`)
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')

      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(centerX, centerY, baseRadius + maxBarHeight + 20, 0, Math.PI * 2)
      ctx.fill()

      // Círculo interno
      ctx.beginPath()
      ctx.arc(centerX, centerY, baseRadius - 10, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, 0.3)`
      ctx.lineWidth = 2
      ctx.stroke()

      // Círculo interno preenchido
      const innerGradient = ctx.createRadialGradient(
        centerX, centerY, 0,
        centerX, centerY, baseRadius - 10
      )
      innerGradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, 0.15)`)
      innerGradient.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0.05)`)
      ctx.fillStyle = innerGradient
      ctx.fill()

      // Barras de áudio circulares
      for (let i = 0; i < numBars; i++) {
        const angle = (i / numBars) * Math.PI * 2 - Math.PI / 2

        // Atualiza altura da barra
        if (isActive) {
          const targetHeight = Math.random() * maxBarHeight * 0.8 + maxBarHeight * 0.2
          barsRef.current[i] += (targetHeight - barsRef.current[i]) * 0.3
        } else {
          barsRef.current[i] += (8 - barsRef.current[i]) * 0.1
        }

        const barHeight = barsRef.current[i]
        const barWidth = (Math.PI * 2) / numBars * 0.6

        const innerX = centerX + Math.cos(angle) * baseRadius
        const innerY = centerY + Math.sin(angle) * baseRadius
        const outerX = centerX + Math.cos(angle) * (baseRadius + barHeight)
        const outerY = centerY + Math.sin(angle) * (baseRadius + barHeight)

        // Desenha barra
        ctx.beginPath()
        ctx.moveTo(innerX, innerY)
        ctx.lineTo(outerX, outerY)
        
        const alpha = isActive ? 0.8 : 0.3
        ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`
        ctx.lineWidth = 4
        ctx.lineCap = 'round'
        ctx.stroke()

        // Ponto na ponta
        if (isActive && barHeight > 20) {
          ctx.beginPath()
          ctx.arc(outerX, outerY, 2, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, 1)`
          ctx.fill()
        }
      }

      // Anel externo pulsante
      const pulseRadius = baseRadius + maxBarHeight + 10 + (isActive ? Math.sin(Date.now() / 200) * 5 : 0)
      ctx.beginPath()
      ctx.arc(centerX, centerY, pulseRadius, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${isActive ? 0.4 : 0.15})`
      ctx.lineWidth = 1
      ctx.stroke()

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(animationRef.current)
    }
  }, [isActive, status])

  const getStatusText = () => {
    switch (status) {
      case 'listening':
        return 'Ouvindo...'
      case 'processing':
        return 'Processando...'
      case 'speaking':
        return 'Falando...'
      default:
        return 'Toque para falar'
    }
  }

  return (
    <div className="flex flex-col items-center justify-center gap-8">
      {/* Canvas do visualizador */}
      <button
        onClick={onClick}
        className={cn(
          "relative cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95",
          "focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-4 focus:ring-offset-background rounded-full"
        )}
        aria-label={status === 'listening' ? 'Parar de ouvir' : 'Começar a ouvir'}
      >
        <canvas
          ref={canvasRef}
          className="w-[300px] h-[300px]"
          style={{ width: 300, height: 300 }}
        />
        
        {/* Texto central */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className={cn(
            "text-sm font-medium tracking-wider uppercase",
            status === 'listening' && "text-primary",
            status === 'processing' && "text-yellow-400",
            status === 'speaking' && "text-green-400",
            status === 'idle' && "text-muted-foreground"
          )}>
            {getStatusText()}
          </span>
        </div>
      </button>

      {/* Nome JARVIS */}
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-[0.3em] text-primary jarvis-glow-text">
          J.A.R.V.I.S.
        </h1>
        <p className="text-sm text-muted-foreground mt-2 tracking-wide">
          Just A Rather Very Intelligent System
        </p>
      </div>
    </div>
  )
}
