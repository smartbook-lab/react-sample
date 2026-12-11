import { useEffect, useState } from 'react';
export default function App() {
  const [me, setMe] = useState(null),
    [payment, setPayment] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const call = async (path, body) => {
    const response = await fetch(path, {
      credentials: 'same-origin',
      cache: 'no-store',
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(me ? { 'x-csrf-token': me.csrf_token } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const data = await response.json();
    if (!response.ok) throw Error(data.error || 'Request failed');
    return data;
  };
  useEffect(() => {
    fetch('/api/me', { credentials: 'same-origin', cache: 'no-store' })
      .then(async (r) => {
        if (r.ok) setMe(await r.json());
      })
      .catch(() => setError('Backend unavailable'));
  }, []);
  const run = async (fn) => {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <main>
      <p>SMARTBOOK REACT SAMPLE</p>
      <h1>Identity and checkout, connected.</h1>
      {error && <p role="alert">{error}</p>}
      {me ? (
        <>
          <p>
            {me.user.name || me.user.sub} · {me.mode.toUpperCase()}
          </p>
          <button
            disabled={busy}
            onClick={() =>
              run(async () => setPayment(await call('/api/checkout', {})))
            }
          >
            Pay LKR 10.00 with SmarteePay
          </button>
          <button
            disabled={busy}
            onClick={() =>
              run(async () => {
                await call('/api/logout', {});
                setMe(null);
                setPayment(null);
              })
            }
          >
            Sign out
          </button>
        </>
      ) : (
        <a href="/login">Login with Smartbook</a>
      )}
      {payment && (
        <>
          <p>Payment: {payment.status}</p>
          {payment.qr_data_url && <p>{payment.mock ? 'Open Smartbook → Settings → Developer → Sandbox Pay. Review and approve with mock funds.' : 'Open Smartbook → left drawer → SmarteePay → Scan SmartARC code, then review and approve.'}</p>}
          {payment.qr_data_url &&
            /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(
              payment.qr_data_url
            ) && (
              <img
                width="280"
                src={payment.qr_data_url}
                alt="Approve checkout in Smartbook"
              />
            )}
          <button
            disabled={busy}
            onClick={() =>
              run(async () =>
                setPayment(await call('/api/payments/' + payment.payment_id))
              )
            }
          >
            Refresh payment
          </button>
          <pre>{JSON.stringify(payment, null, 2)}</pre>
        </>
      )}
    </main>
  );
}
