import { X } from 'lucide-react'

function DevLogin({ onLogin }) {
  return <div className="dev"><span>Acceso local:</span><button onClick={() => onLogin(false)}>Cliente</button><button onClick={() => onLogin(true)}>Admin</button></div>
}

function Toast({ message, onClose }) {
  return <button className="toast" onClick={onClose}>{message} <X /></button>
}

export default { DevLogin, Toast }
