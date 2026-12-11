(() => {
  'use strict';

  function createImageResizer(editor, onResize = () => {}) {
    const overlay = document.createElement('div');
    overlay.className = 'image-resize-overlay';
    overlay.hidden = true;
    overlay.setAttribute('role', 'group');
    overlay.setAttribute('aria-label', 'Redimensionar imagem');
    for (const [edge, label, x, y] of [
      ['w', 'Borda esquerda', '0%', '50%'], ['e', 'Borda direita', '100%', '50%'],
      ['w', 'Canto superior esquerdo', '0%', '0%'], ['e', 'Canto superior direito', '100%', '0%'],
      ['w', 'Canto inferior esquerdo', '0%', '100%'], ['e', 'Canto inferior direito', '100%', '100%']
    ]) {
      const handle = document.createElement('button');
      handle.type = 'button';
      handle.className = 'image-resize-handle';
      handle.dataset.edge = edge;
      handle.setAttribute('aria-label', 'Arrastar ' + label + ' da imagem');
      handle.style.left = x;
      handle.style.top = y;
      overlay.append(handle);
    }
    const moveHandle = document.createElement('button');
    moveHandle.type = 'button';
    moveHandle.className = 'image-move-handle';
    moveHandle.setAttribute('aria-label', 'Arrastar para mover a imagem');
    moveHandle.title = 'Arraste para mover a imagem';
    moveHandle.textContent = '✥';
    overlay.append(moveHandle);
    document.body.append(overlay);
    const dropMarker = document.createElement('div');
    dropMarker.className = 'image-drop-marker';
    dropMarker.hidden = true;
    dropMarker.setAttribute('aria-hidden', 'true');
    document.body.append(dropMarker);

    let image = null;
    let drag = null;
    let move = null;

    function refresh() {
      if (move) return;
      if (!image?.isConnected || overlay.hidden) return hide();
      const rect = image.getBoundingClientRect();
      overlay.style.left = rect.left + 'px';
      overlay.style.top = rect.top + 'px';
      overlay.style.width = rect.width + 'px';
      overlay.style.height = rect.height + 'px';
    }

    function show(target) {
      if (!target || !editor.contains(target) || target.tagName !== 'IMG') return hide();
      image = target;
      overlay.hidden = false;
      refresh();
    }

    function hide() {
      overlay.hidden = true;
      image = null;
      drag = null;
      move?.ghost.remove();
      move = null;
      dropMarker.hidden = true;
    }

    overlay.addEventListener('pointerdown', event => {
      if (event.target.closest('.image-move-handle') && image) {
        event.preventDefault();
        event.stopPropagation();
        const rect = image.getBoundingClientRect();
        const ghost = image.cloneNode(true);
        ghost.classList.remove('image-selected');
        ghost.style.cssText += ';position:fixed;z-index:1002;pointer-events:none;opacity:.78;margin:0;left:' + rect.left + 'px;top:' + rect.top + 'px;width:' + rect.width + 'px;height:' + rect.height + 'px;max-width:none;';
        document.body.append(ghost);
        move = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, left: rect.left, top: rect.top, ghost };
        try { moveHandle.setPointerCapture?.(event.pointerId); } catch (_) { /* Synthetic test events do not own a native pointer. */ }
        return;
      }
      const handle = event.target.closest('.image-resize-handle');
      if (!handle || !image) return;
      event.preventDefault();
      event.stopPropagation();
      const content = image.closest('.writing-page-content');
      if (!content) return;
      drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        width: image.getBoundingClientRect().width,
        containerWidth: content.clientWidth,
        direction: handle.dataset.edge === 'e' ? 1 : -1
      };
      try { handle.setPointerCapture?.(event.pointerId); } catch (_) { /* Synthetic test events do not own a native pointer. */ }
    });

    overlay.addEventListener('pointermove', event => {
      if (move && event.pointerId === move.pointerId) {
        event.preventDefault();
        move.ghost.style.left = (move.left + event.clientX - move.startX) + 'px';
        move.ghost.style.top = (move.top + event.clientY - move.startY) + 'px';
        const scrollArea = editor.parentElement;
        const areaRect = scrollArea?.getBoundingClientRect();
        if (areaRect && event.clientY < areaRect.top + 56) scrollArea.scrollTop -= 14;
        else if (areaRect && event.clientY > areaRect.bottom - 56) scrollArea.scrollTop += 14;
        const range = caretAt(event.clientX, event.clientY);
        if (range) showDropMarker(range); else dropMarker.hidden = true;
        return;
      }
      if (!drag || event.pointerId !== drag.pointerId || !image?.isConnected) return;
      const width = Math.max(40, Math.min(drag.containerWidth, drag.width + (event.clientX - drag.startX) * drag.direction));
      image.style.width = (width / drag.containerWidth * 100).toFixed(2) + '%';
      image.style.height = 'auto';
      refresh();
    });

    function finish(event) {
      if (move && (!event || event.pointerId === move.pointerId)) {
        const currentMove = move;
        move = null;
        const range = event && caretAt(event.clientX, event.clientY);
        currentMove.ghost.remove();
        dropMarker.hidden = true;
        if (range && image?.isConnected && !image.contains(range.startContainer)) {
          range.insertNode(image);
          onResize(image);
        }
        refresh();
        return;
      }
      if (!drag || (event && event.pointerId !== drag.pointerId)) return;
      const changed = drag.width !== image?.getBoundingClientRect().width;
      drag = null;
      if (changed && image?.isConnected) onResize(image);
      refresh();
    }
    overlay.addEventListener('pointerup', finish);
    overlay.addEventListener('pointercancel', finish);
    overlay.addEventListener('lostpointercapture', finish);
    moveHandle.addEventListener('lostpointercapture', finish);
    overlay.addEventListener('keydown', event => {
      const handle = event.target.closest('.image-resize-handle');
      if (!handle || !image || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const content = image.closest('.writing-page-content');
      const currentWidth = image.getBoundingClientRect().width;
      const direction = (event.key === 'ArrowRight' ? 1 : -1) * (handle.dataset.edge === 'e' ? 1 : -1);
      const width = Math.max(40, Math.min(content.clientWidth, currentWidth + direction * 8));
      image.style.width = (width / content.clientWidth * 100).toFixed(2) + '%';
      image.style.height = 'auto';
      onResize(image);
      refresh();
    });

    const scrollArea = editor.parentElement;
    const onScroll = () => refresh();
    scrollArea?.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', refresh);
    function destroy() {
      hide();
      scrollArea?.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', refresh);
      overlay.remove();
      dropMarker.remove();
    }

    function caretAt(x, y) {
      let range = document.caretRangeFromPoint?.(x, y) || null;
      if (!range && document.caretPositionFromPoint) {
        const point = document.caretPositionFromPoint(x, y);
        if (point) { range = document.createRange(); range.setStart(point.offsetNode, point.offset); range.collapse(true); }
      }
      const node = range?.startContainer;
      const element = node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement;
      return range && editor.contains(node) && element?.closest('.writing-page-content') ? range : null;
    }

    function showDropMarker(range) {
      const rect = range.getBoundingClientRect();
      dropMarker.style.left = (rect.left || 0) + 'px';
      dropMarker.style.top = (rect.top || 0) + 'px';
      dropMarker.style.height = Math.max(18, rect.height || 18) + 'px';
      dropMarker.hidden = false;
    }
    return Object.freeze({ show, hide, refresh, destroy });
  }

  window.MargemImageControls = Object.freeze({ createImageResizer });
})();
