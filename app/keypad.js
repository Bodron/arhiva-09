export default function Keypad({ label, digits, update, submit, status, locked = false, button = 'Verifică codul' }) {
  return <form onSubmit={submit}>
    <input aria-label={label} className="code" inputMode="numeric" autoComplete="off"
      placeholder="– – – –" value={digits} maxLength={4}
      onChange={event => update(event.target.value.replace(/\D/g, ''))} />
    <div className="keypad">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map(digit =>
        <button type="button" onClick={() => update(value => (value + digit).slice(0, 4))} key={digit}>{digit}</button>
      )}
      <button type="button" className="erase" onClick={() => update(value => value.slice(0, -1))} aria-label="Șterge ultima cifră">⌫</button>
    </div>
    {status}
    <button type="submit" className="primary" disabled={locked || digits.length < 4}>{button} <span aria-hidden="true">↗</span></button>
  </form>;
}
