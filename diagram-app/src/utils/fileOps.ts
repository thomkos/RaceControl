import { Diagram } from '../types/diagram'

export function saveDiagramToFile(diagram: Diagram) {
  const json = JSON.stringify(diagram, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${diagram.name.replace(/[^a-z0-9_\-]/gi, '_')}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

export function loadDiagramFromFile(): Promise<Diagram> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json,application/json'
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return reject(new Error('No file selected'))
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string) as Diagram
          if (!data.id || !data.nodes || !data.edges) {
            throw new Error('Ongeldig diagram-formaat')
          }
          resolve(data)
        } catch (err) {
          reject(err)
        }
      }
      reader.onerror = () => reject(new Error('Leesfout'))
      reader.readAsText(file)
    }
    input.click()
  })
}
