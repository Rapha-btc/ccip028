(define-constant MIA_TOKEN_V2 'SP1H1733V5MZ3SZ9XRW9FKYGEZT0JDGEB8Y634C7R.miamicoin-token-v2)

(define-constant DEV_RAPHA 'SP3PG1594FP1PS252REV00W2SB08VQ0PTZRJ872SG)
(define-constant DEV_FRIEDGER 'SP3ESHH5K4RDSN7Z0CE1X4S674FT85HZW7DAR1HT0)

(define-constant DEV_VESTS_AT u1006600)

(define-constant ERR_DEV_LOCKED (err u15016))
(define-constant ERR_NOTHING_TO_PAY (err u15017))
(define-constant ERR_BALANCE (err u15018))

(define-public (pay-devs)
  (let (
      (held (unwrap! (contract-call? MIA_TOKEN_V2 get-balance current-contract)
        ERR_BALANCE
      ))
      (half (/ held u2))
      (rest (- held half))
    )
    (asserts! (>= burn-block-height DEV_VESTS_AT) ERR_DEV_LOCKED)

    (asserts! (> half u0) ERR_NOTHING_TO_PAY)
    (try! (as-contract? ((with-ft MIA_TOKEN_V2 "miamicoin" held))
      (try! (contract-call? MIA_TOKEN_V2 transfer half current-contract DEV_RAPHA none))
      (try! (contract-call? MIA_TOKEN_V2 transfer rest current-contract DEV_FRIEDGER
        none
      ))
    ))
    (ok (print {
      notification: "pay-devs",
      payload: {
        rapha: half,
        friedger: rest,
      },
    }))
  )
)

(define-read-only (get-info)
  {
    held: (unwrap-panic (contract-call? 'SP1H1733V5MZ3SZ9XRW9FKYGEZT0JDGEB8Y634C7R.miamicoin-token-v2
      get-balance current-contract
    )),
    vests-at: DEV_VESTS_AT,
  }
)
