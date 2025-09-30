'use client'

import { PixBRCode, type PixError } from '@/lib/qrcode'
import type { StaticPixEmvElements } from 'pix-utils'
import { useState } from 'react'

export default function Home() {
  const [pixCode, setPixCode] = useState('')
  const [pixData, setPixData] = useState<StaticPixEmvElements | null>(null)
  const [staticValue, setStaticValue] = useState('')
  const [generatedCode, setGeneratedCode] = useState('')
  const [generatedImageBase64, setGeneratedImageBase64] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleParsePix = async () => {
    if (!pixCode.trim()) {
      setError('Por favor, insira um código PIX válido')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const result = await PixBRCode.parse(pixCode)
      if ((result as PixError).error) {
        setError(
          `Erro: ${(result as PixError).message || 'Código PIX inválido'}`
        )
        setPixData(null)
        return
      }
      setPixData(result as StaticPixEmvElements)
    } catch (err) {
      setError('Erro ao analisar o código PIX')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerateStatic = async () => {
    if (!pixData || !staticValue.trim()) {
      setError('Por favor, analise um PIX dinâmico primeiro e insira um valor')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const result = await PixBRCode.generate({
        merchantCity: pixData.merchantCity,
        merchantName: pixData.merchantName,
        pixKey: pixData.pixKey,
        transactionAmount: parseFloat(staticValue),
        fss: pixData.fss,
        infoAdicional: pixData.infoAdicional ?? 'PIX Estático',
        isTransactionUnique: pixData.oneTime,
        txid: pixData.txid,
        urlRec: pixData.urlRec ?? pixData.url,
      })
      if (result) {
        setGeneratedCode(result)
        const parsed = await PixBRCode.parse(result)
        if (!(parsed as PixError).error) {
          const imageBase64 = await (parsed as unknown as {
            toImage: () => Promise<string>
          }).toImage()
          setGeneratedImageBase64(imageBase64)
        }
      } else {
        setGeneratedImageBase64('')
        setError('Erro ao gerar PIX estático')
      }
    } catch (err) {
      setError('Erro ao gerar PIX estático')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-orange-500 mb-4">
            Sistema PIX
          </h1>
          <p className="text-gray-300 text-lg">
            Analise PIX dinâmico e gere PIX estático com valor personalizado
          </p>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto space-y-8">
          {/* PIX Input Section */}
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h2 className="text-2xl font-semibold text-orange-400 mb-4">
              1. Inserir PIX Dinâmico
            </h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="pixCode"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Código PIX Dinâmico
                </label>
                <textarea
                  id="pixCode"
                  value={pixCode}
                  onChange={(e) => setPixCode(e.target.value)}
                  placeholder="Cole aqui o código PIX dinâmico..."
                  className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none h-32 text-white placeholder-gray-400"
                />
              </div>
              <button
                type="button"
                onClick={handleParsePix}
                disabled={isLoading || !pixCode.trim()}
                className="bg-orange-500 hover:bg-orange-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded-lg transition-colors"
              >
                {isLoading ? 'Analisando...' : 'Analisar PIX'}
              </button>
              <br />
              {
                JSON.stringify(pixData, null, 2)
              }
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-900 border border-red-700 rounded-lg p-4">
              <p className="text-red-300">{error}</p>
            </div>
          )}

          {/* PIX Data Display */}
          {pixData && (
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              <h2 className="text-2xl font-semibold text-orange-400 mb-4">
                2. Informações do PIX
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pixData.merchantName && (
                  <div className="bg-gray-700 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-gray-300 mb-1">
                      Nome do Recebedor
                    </h3>
                    <p className="text-white">{pixData.merchantName}</p>
                  </div>
                )}
                {pixData.merchantCity && (
                  <div className="bg-gray-700 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-gray-300 mb-1">
                      Cidade
                    </h3>
                    <p className="text-white">{pixData.merchantCity}</p>
                  </div>
                )}
                {(pixData.pixKey) && (
                  <div className="bg-gray-700 p-4 rounded-lg md:col-span-2">
                    <h3 className="text-sm font-medium text-gray-300 mb-1">
                      Chave PIX
                    </h3>
                    <p className="text-white break-all">
                      {pixData.pixKey}
                    </p>
                  </div>
                )}
                {pixData.transactionAmount && (
                  <div className="bg-gray-700 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-gray-300 mb-1">
                      Valor
                    </h3>
                    <p className="text-white">
                      R${' '}
                      {parseFloat(String(pixData.transactionAmount)).toFixed(2)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Static PIX Generation */}
          {pixData && (
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              <h2 className="text-2xl font-semibold text-orange-400 mb-4">
                3. Gerar PIX Estático
              </h2>
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="staticValue"
                    className="block text-sm font-medium text-gray-300 mb-2"
                  >
                    Valor para PIX Estático (R$)
                  </label>
                  <input
                    id="staticValue"
                    type="number"
                    step="0.01"
                    min="0"
                    value={staticValue}
                    onChange={(e) => setStaticValue(e.target.value)}
                    placeholder="0.00"
                    className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-white placeholder-gray-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleGenerateStatic}
                  disabled={isLoading || !staticValue.trim()}
                  className="bg-orange-500 hover:bg-orange-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded-lg transition-colors"
                >
                  {isLoading ? 'Gerando...' : 'Gerar PIX Estático'}
                </button>
              </div>
            </div>
          )}

          {/* Generated Code Display */}
          {generatedCode && (
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              <h2 className="text-2xl font-semibold text-orange-400 mb-4">
                4. PIX Estático Gerado
              </h2>
              <div className="space-y-4">
                <div className="bg-gray-700 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-300 mb-2">
                    Código PIX Estático
                  </h3>
                  <div className="bg-gray-900 p-3 rounded border border-gray-600">
                    <code className="text-green-400 text-sm break-all">
                      {generatedCode}
                    </code>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(generatedCode)}
                  className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  Copiar Código
                </button>
              </div>
              <div>
                {
                  generatedImageBase64 && <img
                    src={generatedImageBase64}
                    alt="QR Code do PIX Estático"
                    className="mx-auto mt-4"
                  />
                }
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
