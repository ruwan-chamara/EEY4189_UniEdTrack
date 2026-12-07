import { useState } from 'react';

export function useFlash() {
  const [m, setM] = useState({ kind: '', text: '' });
  return [
    m,
    {
      ok: (text) => setM({ kind: 'ok', text }),
      err: (e) =>
        setM({ kind: 'err', text: typeof e === 'string' ? e : e?.message || 'Error' }),
      warn: (text) => setM({ kind: 'warn', text }),
      clear: () => setM({ kind: '', text: '' }),
    },
  ];
}

export function Msg({ kind = 'err', children }) {
  if (!children) return null;
  return (
    <div className={`msg ${kind}`} role="alert">
      {children}
    </div>
  );
}