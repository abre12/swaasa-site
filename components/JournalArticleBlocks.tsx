import type { JournalBlock } from '@/lib/journal'

export default function JournalArticleBlocks({ blocks }: { blocks: JournalBlock[] }) {
  return <div className="jr-article-blocks">{blocks.map((block, index) => {
    if (block.type === 'paragraph') return <p key={index}>{block.text}</p>
    if (block.type === 'heading') return <h2 key={index}>{block.text}</h2>
    if (block.type === 'bullets' || block.type === 'steps') {
      const List = block.type === 'steps' ? 'ol' : 'ul'
      return <List key={index}>{block.items.map(item => <li key={item}>{item}</li>)}</List>
    }
    if (block.type === 'table') return <div className="jr-table-scroll" key={index}>
      <table><thead><tr>{block.headings.map(heading => <th scope="col" key={heading}>{heading}</th>)}</tr></thead><tbody>{block.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => cellIndex === 0
        ? <th scope="row" key={cellIndex}>{cell}</th>
        : <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table>
    </div>
    if (block.type === 'palette') return <div className="jr-palettes" key={index} aria-label="Colour family ideas">
      {block.rows.map(row => <section className="jr-palette" key={row.label}>
        <h3>{row.label}</h3><p>{row.prompt}</p>
        <ul>{row.colours.map(colour => <li key={colour.name}>
          <span className="jr-swatch" style={{ backgroundColor: colour.hex }} aria-hidden="true" />
          <span>{colour.name}</span>
        </li>)}</ul>
      </section>)}
    </div>
    return null
  })}</div>
}
