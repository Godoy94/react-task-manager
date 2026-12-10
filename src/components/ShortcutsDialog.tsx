import { Modal } from './Modal'

const shortcuts = [
  ['N', 'Nova tarefa'],
  ['P', 'Novo projeto'],
  ['/', 'Focar na busca'],
  ['1', 'Visão Kanban'],
  ['2', 'Visão em lista'],
  ['3', 'Estatísticas'],
  ['D', 'Alternar tema'],
  ['?', 'Mostrar atalhos'],
  ['Esc', 'Fechar janelas'],
]

export function ShortcutsDialog({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Atalhos de teclado" onClose={onClose} size="sm">
      <dl className="shortcuts">
        {shortcuts.map(([key, label]) => (
          <div key={key}>
            <dt>
              <kbd>{key}</kbd>
            </dt>
            <dd>{label}</dd>
          </div>
        ))}
      </dl>
      <p className="muted small">No Kanban, use Tab para focar um card, Espaço para levantá-lo, as setas para mover e Espaço para soltar.</p>
    </Modal>
  )
}
