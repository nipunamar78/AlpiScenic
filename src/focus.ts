export function restoreFocus(target:HTMLElement|null){
  if(target?.isConnected&&target.getClientRects().length&&!target.matches(':disabled'))target.focus()
  else document.querySelector<HTMLElement>('.brand')?.focus()
}
