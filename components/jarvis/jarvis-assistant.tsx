'use client'

import { useState, useEffect, useCallback } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { useSpeechRecognition, useSpeechSynthesis } from '@/hooks/use-speech'
import { processCommand, executeCommand } from '@/lib/commands'
import { CircleVisualizer } from './circle-visualizer'

type JarvisStatus = 'idle' | 'listening' | 'processing' | 'speaking'

export function JarvisAssistant() {
  const [status, setStatus] = useState<JarvisStatus>('idle')
  const [lastResponse, setLastResponse] = useState<string>('')

  // Hook de chat com IA
  const { messages, sendMessage, status: chatStatus } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  })

  // Hooks de voz
  const {
    isListening,
    transcript,
    isSupported: speechRecognitionSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition()

  const {
    isSpeaking,
    isSupported: speechSynthesisSupported,
    speak,
    stop: stopSpeaking,
  } = useSpeechSynthesis()

  // Determina o status atual do JARVIS
  useEffect(() => {
    if (isListening) {
      setStatus('listening')
    } else if (chatStatus === 'streaming' || chatStatus === 'submitted') {
      setStatus('processing')
    } else if (isSpeaking) {
      setStatus('speaking')
    } else {
      setStatus('idle')
    }
  }, [isListening, chatStatus, isSpeaking])

  // Fala a última resposta do assistente
  useEffect(() => {
    if (messages.length > 0 && speechSynthesisSupported) {
      const lastMessage = messages[messages.length - 1]
      if (lastMessage.role === 'assistant' && chatStatus === 'ready') {
        const text = lastMessage.parts
          ?.filter((p) => p.type === 'text')
          .map((p) => p.text)
          .join('') || ''
        
        if (text && text !== lastResponse) {
          setLastResponse(text)
          speak(text)
        }
      }
    }
  }, [messages, chatStatus, speak, speechSynthesisSupported, lastResponse])

  // Processa envio de mensagem
  const processInput = useCallback((input: string) => {
    const trimmedInput = input.trim()
    if (!trimmedInput) return

    // Verifica se é um comando
    const commandResult = processCommand(trimmedInput)

    if (commandResult.type !== 'none') {
      executeCommand(commandResult)
      
      if (commandResult.message && speechSynthesisSupported) {
        setLastResponse(commandResult.message)
        speak(commandResult.message)
      }
    } else {
      sendMessage({ text: trimmedInput })
    }

    resetTranscript()
  }, [sendMessage, speak, speechSynthesisSupported, resetTranscript])

  // Toggle do microfone
  const handleToggleListening = useCallback(() => {
    if (isSpeaking) {
      stopSpeaking()
      return
    }

    if (isListening) {
      stopListening()
      // Pequeno delay para garantir que o transcript foi atualizado
      setTimeout(() => {
        if (transcript.trim()) {
          processInput(transcript)
        }
      }, 100)
    } else {
      startListening()
    }
  }, [isListening, isSpeaking, stopListening, startListening, stopSpeaking, transcript, processInput])

  const isActive = status === 'listening' || status === 'processing' || status === 'speaking'

  // Mostra aviso se reconhecimento de voz não é suportado
  if (!speechRecognitionSupported) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-background jarvis-grid-bg p-8">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-primary mb-4">
            Navegador Incompatível
          </h1>
          <p className="text-muted-foreground">
            Seu navegador não suporta reconhecimento de voz. 
            Por favor, use o Google Chrome ou Microsoft Edge para utilizar o J.A.R.V.I.S.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background jarvis-grid-bg p-8">
      {/* Visualizador circular */}
      <CircleVisualizer
        isActive={isActive}
        status={status}
        onClick={handleToggleListening}
      />

      {/* Transcrição atual (durante escuta) */}
      {isListening && transcript && (
        <div className="mt-8 max-w-md text-center animate-fade-in-up">
          <p className="text-lg text-foreground/80 italic">
            &ldquo;{transcript}&rdquo;
          </p>
        </div>
      )}

      {/* Última resposta */}
      {!isListening && lastResponse && (
        <div className="mt-8 max-w-lg text-center animate-fade-in-up">
          <p className="text-base text-muted-foreground leading-relaxed">
            {lastResponse}
          </p>
        </div>
      )}

      {/* Dica de uso */}
      <div className="absolute bottom-8 left-0 right-0 text-center">
        <p className="text-xs text-muted-foreground/60">
          Clique no círculo ou diga comandos como &ldquo;abrir YouTube&rdquo; ou &ldquo;que horas são&rdquo;
        </p>
      </div>
    </div>
  )
}
