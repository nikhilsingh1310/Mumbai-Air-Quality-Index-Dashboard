let tipEl: HTMLDivElement | null = null;

export function initTip(el: HTMLDivElement | null) {
  tipEl = el;
}

export function showTip(e: { clientX: number; clientY: number }, html: string) {
  if (!tipEl) return;
  tipEl.innerHTML = html;
  tipEl.style.opacity = '1';
  tipEl.style.left = Math.min(e.clientX + 14, window.innerWidth - 250) + 'px';
  tipEl.style.top = (e.clientY + 14) + 'px';
}

export function hideTip() {
  if (tipEl) tipEl.style.opacity = '0';
}

export default function Tooltip() {
  return <div className="tip" ref={initTip} />;
}
