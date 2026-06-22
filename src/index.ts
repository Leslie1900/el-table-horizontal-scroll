import type { App, Directive, DirectiveBinding } from 'vue'

interface TableScrollData {
  scrollWrap: HTMLElement
  barContainer: HTMLElement
  thumbEl: HTMLElement
  bottomIsVisibleObserverEl: HTMLElement
  tableIntersectionObserver: IntersectionObserver
  bottomIsVisibleObserver: IntersectionObserver
  resizeObserver: ResizeObserver
  onTableScroll: () => void
  onDragStart: (e: MouseEvent) => void
  onBarClick: (e: MouseEvent) => void
  onMouseEnter: () => void
  onMouseLeave: () => void
  updatePosition: () => void
  cancelResize: () => void
  mode: 'hover' | 'always'
  isMouseOverTable: boolean
}

declare global {
  interface HTMLElement {
    __tableScrollData?: TableScrollData
  }
}

const injectStyle = () => {
  const styleId = 'el-table-horizontal-scrollbar-style'
  if (document.getElementById(styleId)) return

  const style = document.createElement('style')
  style.id = styleId
  style.innerHTML = `
    .el-table-horizontal-scrollbar {
      position: fixed !important;
      bottom: 0 !important;
      height: 6px !important;
      background-color: transparent !important;
      z-index: 1000 !important;
      cursor: pointer !important;
      opacity: 0 !important;
      pointer-events: none !important;
      transform: scaleY(1) translateY(0) !important;
      transform-origin: bottom !important;
      transition: opacity 0.3s cubic-bezier(0.25, 1, 0.5, 1),
                  transform 0.3s cubic-bezier(0.25, 1, 0.5, 1),
                  background-color 0.3s cubic-bezier(0.25, 1, 0.5, 1) !important;
    }
    .el-table-horizontal-scrollbar.is-active {
      opacity: 0.4 !important;
      pointer-events: auto !important;
    }
    .el-table-horizontal-scrollbar.is-active:hover {
      opacity: 0.8 !important;
      transform: scaleY(1.5) translateY(-10%) !important;
      background-color: rgba(0, 0, 0, 0.02) !important;
    }
    .el-table-horizontal-scrollbar__thumb {
      position: absolute !important;
      top: 0 !important;
      left: 0 !important;
      height: 100% !important;
      border-radius: 4px !important;
      background-color: var(--el-text-color-placeholder, rgba(144, 147, 153, 0.35)) !important;
      cursor: pointer !important;
      transform: translateX(0);
      transition: background-color 0.2s ease !important;
    }
    .el-table-horizontal-scrollbar__thumb:hover {
      background-color: var(--el-text-color-secondary, rgba(144, 147, 153, 0.55)) !important;
    }
  `
  document.head.appendChild(style)
}

const initTableScroll = (el: HTMLElement, binding: DirectiveBinding) => {
  if (binding.value === false) return

  injectStyle()

  const scrollWrap = el.querySelector('.el-scrollbar__wrap') as HTMLElement
  const scrollbarEl = el.querySelector('.el-scrollbar') as HTMLElement

  if (!scrollWrap || !scrollbarEl) return

  if (el.__tableScrollData) return

  const barContainer = document.createElement('div')
  barContainer.className = 'el-table-horizontal-scrollbar'

  const thumbEl = document.createElement('div')
  thumbEl.className = 'el-table-horizontal-scrollbar__thumb'
  barContainer.appendChild(thumbEl)

  el.appendChild(barContainer)

  const bottomIsVisibleObserverEl = document.createElement('div')
  bottomIsVisibleObserverEl.className = 'el-table-horizontal-scrollbar-sentinel'
  Object.assign(bottomIsVisibleObserverEl.style, {
    height: '1px',
    marginTop: '-1px',
    visibility: 'hidden',
    pointerEvents: 'none'
  })
  el.appendChild(bottomIsVisibleObserverEl)

  const mode: 'hover' | 'always' = binding.value === 'always' ? 'always' : 'hover'
  let isMouseOverTable = false
  let tableVisible = false
  let bottomVisible = false

  const updateThumbWidth = () => {
    const clientWidth = scrollWrap.clientWidth
    const scrollWidth = scrollWrap.scrollWidth
    const widthPercentage = (clientWidth * 100) / scrollWidth
    thumbEl.style.width = `${Math.min(widthPercentage, 100)}%`
  }

  const updateThumbPosition = () => {
    const clientWidth = scrollWrap.clientWidth
    const scrollWidth = scrollWrap.scrollWidth
    const scrollLeft = scrollWrap.scrollLeft

    const maxScrollLeft = scrollWidth - clientWidth
    const maxThumbLeft = barContainer.clientWidth - thumbEl.clientWidth

    if (maxScrollLeft <= 0 || maxThumbLeft <= 0) {
      thumbEl.style.transform = 'translateX(0)'
      return
    }

    const thumbLeft = (scrollLeft / maxScrollLeft) * maxThumbLeft
    thumbEl.style.transform = `translateX(${thumbLeft}px)`
  }

  const updatePosition = () => {
    if (!scrollWrap || !barContainer) return
    const scrollbarRect = scrollbarEl.getBoundingClientRect()

    const hasHorizontalScroll = scrollWrap.scrollWidth > scrollWrap.clientWidth

    // 显示悬浮滚动条的条件：表格在视口内 且 表格底部在视口外 且 表格存在横向溢出 且 (始终显示 || 鼠标悬浮在表格上)
    const isHoverActive = mode === 'always' || isMouseOverTable
    const shouldShow = hasHorizontalScroll && tableVisible && !bottomVisible && isHoverActive

    if (shouldShow) {
      barContainer.classList.add('is-active')
      barContainer.style.width = `${scrollbarRect.width}px`
      barContainer.style.left = `${scrollbarRect.left}px`

      updateThumbWidth()
      updateThumbPosition()
    } else {
      barContainer.classList.remove('is-active')
    }
  }

  const onTableScroll = () => {
    updateThumbPosition()
  }
  scrollWrap.addEventListener('scroll', onTableScroll)

  // 鼠标悬停检测，仅在 hover 模式下起主要作用
  const onMouseEnter = () => {
    isMouseOverTable = true
    updatePosition()
  }
  const onMouseLeave = () => {
    isMouseOverTable = false
    updatePosition()
  }
  el.addEventListener('mouseenter', onMouseEnter)
  el.addEventListener('mouseleave', onMouseLeave)

  const onDragStart = (e: MouseEvent) => {
    if (e.ctrlKey || e.button === 2) return
    e.stopImmediatePropagation()
    e.preventDefault()

    const startX = e.clientX
    const initialScrollLeft = scrollWrap.scrollLeft
    const maxScrollLeft = scrollWrap.scrollWidth - scrollWrap.clientWidth
    const maxThumbLeft = barContainer.clientWidth - thumbEl.clientWidth

    if (maxScrollLeft <= 0 || maxThumbLeft <= 0) return

    const rate = maxScrollLeft / maxThumbLeft

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX
      scrollWrap.scrollLeft = initialScrollLeft + deltaX * rate
    }

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
      document.onselectstart = null
    }

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
    document.onselectstart = () => false
  }
  thumbEl.addEventListener('mousedown', onDragStart)

  const onBarClick = (e: MouseEvent) => {
    if (e.target === thumbEl) return
    e.preventDefault()

    const rect = barContainer.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const thumbWidth = thumbEl.clientWidth
    const targetLeft = clickX - thumbWidth / 2
    const maxThumbLeft = barContainer.clientWidth - thumbWidth
    const constrainedLeft = Math.max(0, Math.min(maxThumbLeft, targetLeft))

    const maxScrollLeft = scrollWrap.scrollWidth - scrollWrap.clientWidth
    if (maxScrollLeft <= 0 || maxThumbLeft <= 0) return

    const rate = maxScrollLeft / maxThumbLeft
    scrollWrap.scrollTo({
      left: constrainedLeft * rate,
      behavior: 'smooth'
    })
  }
  barContainer.addEventListener('click', onBarClick)

  const tableIntersectionObserver = new IntersectionObserver(
    ([entry]) => {
      tableVisible = entry.isIntersecting
      updatePosition()
    },
    { threshold: 0 }
  )
  tableIntersectionObserver.observe(el)

  const bottomIsVisibleObserver = new IntersectionObserver(
    ([entry]) => {
      bottomVisible = entry.isIntersecting
      updatePosition()
    },
    { threshold: 0 }
  )
  bottomIsVisibleObserver.observe(bottomIsVisibleObserverEl)

  let resizeRafId: number | null = null

  const onResize = () => {
    if (resizeRafId !== null) return
    resizeRafId = requestAnimationFrame(() => {
      updatePosition()
      resizeRafId = null
    })
  }

  const cancelResize = () => {
    if (resizeRafId !== null) {
      cancelAnimationFrame(resizeRafId)
      resizeRafId = null
    }
  }

  const resizeObserver = new ResizeObserver(() => {
    onResize()
  })
  resizeObserver.observe(el)
  resizeObserver.observe(scrollWrap)

  el.__tableScrollData = {
    scrollWrap,
    barContainer,
    thumbEl,
    bottomIsVisibleObserverEl,
    tableIntersectionObserver,
    bottomIsVisibleObserver,
    resizeObserver,
    onTableScroll,
    onDragStart,
    onBarClick,
    onMouseEnter,
    onMouseLeave,
    updatePosition,
    cancelResize,
    mode,
    isMouseOverTable
  }

  updatePosition()
}

const destroyTableScroll = (el: HTMLElement) => {
  const data = el.__tableScrollData
  if (!data) return

  if (data.tableIntersectionObserver) {
    data.tableIntersectionObserver.disconnect()
  }
  if (data.bottomIsVisibleObserver) {
    data.bottomIsVisibleObserver.disconnect()
  }
  if (data.resizeObserver) {
    data.resizeObserver.disconnect()
  }

  if (data.cancelResize) {
    data.cancelResize()
  }

  if (data.scrollWrap) {
    data.scrollWrap.removeEventListener('scroll', data.onTableScroll)
  }

  if (data.onMouseEnter) {
    el.removeEventListener('mouseenter', data.onMouseEnter)
  }
  if (data.onMouseLeave) {
    el.removeEventListener('mouseleave', data.onMouseLeave)
  }

  if (data.thumbEl) {
    data.thumbEl.removeEventListener('mousedown', data.onDragStart)
  }

  if (data.barContainer) {
    data.barContainer.removeEventListener('click', data.onBarClick)
    data.barContainer.remove()
  }

  if (data.bottomIsVisibleObserverEl) {
    data.bottomIsVisibleObserverEl.remove()
  }

  delete el.__tableScrollData
}

export const tableHorizontalScrollDirective: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    setTimeout(() => {
      initTableScroll(el, binding)
    }, 150)
  },
  updated(el: HTMLElement, binding: DirectiveBinding) {
    setTimeout(() => {
      const data = el.__tableScrollData
      if (data) {
        data.mode = binding.value === 'always' ? 'always' : 'hover'
        data.updatePosition()
      } else {
        initTableScroll(el, binding)
      }
    }, 150)
  },
  unmounted(el: HTMLElement) {
    destroyTableScroll(el)
  }
}

const install = (app: App) => {
  app.directive('table-horizontal-scroll', tableHorizontalScrollDirective)
}

export default {
  install
}
