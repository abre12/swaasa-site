import type { JournalBlock, JournalPaletteRow } from '@/lib/journal'

function tableCells(line: string): string[] {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim())
}

function isTableDivider(line: string): boolean {
  return /^\|?[\s:|-]+\|?$/.test(line.trim()) && line.includes('-')
}

export function blocksToMarkdown(blocks: JournalBlock[]): string {
  return blocks.map(block => {
    if (block.type === 'paragraph') return block.text
    if (block.type === 'heading') return `## ${block.text}`
    if (block.type === 'bullets') return block.items.map(item => `- ${item}`).join('\n')
    if (block.type === 'steps') return block.items.map((item, index) => `${index + 1}. ${item}`).join('\n')
    if (block.type === 'table') {
      return [
        `| ${block.headings.join(' | ')} |`,
        `| ${block.headings.map(() => '---').join(' | ')} |`,
        ...block.rows.map(row => `| ${row.join(' | ')} |`),
      ].join('\n')
    }
    return block.rows.map(row => [
      `:::palette|${row.label}|${row.prompt}`,
      ...row.colours.map(colour => `- ${colour.name} | ${colour.hex}`),
      ':::',
    ].join('\n')).join('\n\n')
  }).filter(Boolean).join('\n\n')
}

export function markdownToBlocks(markdown: string): JournalBlock[] {
  const lines = markdown.replace(/\r/g, '').split('\n')
  const blocks: JournalBlock[] = []
  let index = 0
  let paragraph: string[] = []

  const flushParagraph = () => {
    const text = paragraph.join(' ').trim()
    if (text) blocks.push({ type: 'paragraph', text })
    paragraph = []
  }

  while (index < lines.length) {
    const line = lines[index].trim()
    if (!line) { flushParagraph(); index += 1; continue }

    if (line.startsWith(':::palette|')) {
      flushParagraph()
      const [, label = '', prompt = ''] = line.split('|', 3)
      const colours: JournalPaletteRow['colours'] = []
      index += 1
      while (index < lines.length && lines[index].trim() !== ':::') {
        const match = lines[index].trim().match(/^[-*]\s+(.+?)\s*\|\s*(#[0-9a-fA-F]{6})$/)
        if (match) colours.push({ name: match[1].trim(), hex: match[2] })
        index += 1
      }
      if (index < lines.length) index += 1
      if (label.trim() && colours.length) {
        const last = blocks.at(-1)
        if (last?.type === 'palette') last.rows.push({ label: label.trim(), prompt: prompt.trim(), colours })
        else blocks.push({ type: 'palette', rows: [{ label: label.trim(), prompt: prompt.trim(), colours }] })
      }
      continue
    }

    const heading = line.match(/^#{1,3}\s+(.+)$/)
    if (heading) { flushParagraph(); blocks.push({ type: 'heading', text: heading[1].trim() }); index += 1; continue }

    if (/^[-*]\s+/.test(line)) {
      flushParagraph()
      const items: string[] = []
      while (index < lines.length && /^\s*[-*]\s+/.test(lines[index])) { items.push(lines[index].trim().replace(/^[-*]\s+/, '').trim()); index += 1 }
      if (items.length) blocks.push({ type: 'bullets', items })
      continue
    }

    if (/^\d+[.)]\s+/.test(line)) {
      flushParagraph()
      const items: string[] = []
      while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) { items.push(lines[index].trim().replace(/^\d+[.)]\s+/, '').trim()); index += 1 }
      if (items.length) blocks.push({ type: 'steps', items })
      continue
    }

    if (line.includes('|')) {
      flushParagraph()
      const rows: string[][] = []
      while (index < lines.length && lines[index].trim().includes('|')) {
        const cells = tableCells(lines[index].trim())
        if (!isTableDivider(lines[index])) rows.push(cells)
        index += 1
      }
      if (rows.length > 1) blocks.push({ type: 'table', headings: rows[0], rows: rows.slice(1) })
      else if (rows[0]?.length) blocks.push({ type: 'paragraph', text: rows[0].join(' · ') })
      continue
    }

    paragraph.push(line)
    index += 1
  }

  flushParagraph()
  return blocks
}
