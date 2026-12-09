// Repères de coupe aux quatre coins de l'écran, comme sur une épreuve d'imprimerie.
export function CutMarks() {
  return (
    <div className="cutmarks" aria-hidden="true">
      <i className="cm tl" />
      <i className="cm tr" />
      <i className="cm bl" />
      <i className="cm br" />
    </div>
  )
}
