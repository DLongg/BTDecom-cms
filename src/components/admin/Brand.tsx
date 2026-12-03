/** Logo màn hình đăng nhập. */
export function Logo() {
  return (
    <div className="bt-logo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/bt-logo.png" alt="" width={96} height={60} />
      <p className="bt-logo__name">BT DECOM</p>
      <p className="bt-logo__hint">Trang quản trị website</p>
    </div>
  )
}

/** Biểu tượng trên thanh điều hướng. */
export function Icon() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="bt-icon" src="/images/bt-logo.png" alt="BT DECOM" width={32} height={20} />
}
