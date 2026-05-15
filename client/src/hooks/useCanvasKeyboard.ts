export function useCanvasKeyboard(options: {
  selectedId: { value: number | null }
  deleteSelectedElement: () => void
}) {
  function onCanvasKeydown(ev: KeyboardEvent) {
    if (
      (ev.key === 'Delete' || ev.key === 'Backspace') &&
      options.selectedId.value != null
    ) {
      const target = ev.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      )
        return
      ev.preventDefault()
      options.deleteSelectedElement()
    }
  }

  return { onCanvasKeydown }
}
