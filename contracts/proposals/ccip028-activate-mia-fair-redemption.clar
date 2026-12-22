(impl-trait 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.proposal-trait.proposal-trait)

(define-constant DAO 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.base-dao)
(define-constant ERR_UNAUTHORIZED (err u28000))
(define-constant ERR_BOOK_ALREADY_INITIALIZED (err u28001))

(define-public (execute (sender principal))
  (begin
    (asserts! (and (is-eq contract-caller DAO) (is-eq tx-sender DAO))
      ERR_UNAUTHORIZED
    )
    (asserts!
      (is-eq (contract-call? .ccd015-redemption-book-mia-stx get-par-scaled) u0)
      ERR_BOOK_ALREADY_INITIALIZED
    )

    (try! (contract-call? 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.base-dao
      set-extension .ccd016-swap-vault-mia-v2 true
    ))

    (try! (contract-call? 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.base-dao
      set-extension
      'SP2PABAF9FTAJYNFZH93XENAJ8FVY99RRM50D2JG9.ccd013-burn-to-exit-mia false
    ))
    (try! (contract-call?
      'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.ccd002-treasury-mia-rewards-v3
      set-allowed 'SM3VDXK3WZZSA84XXFKAFAF15NNZX32CTSG82JFQ4.sbtc-token true
    ))

    (try! (contract-call? .ccd016-swap-vault-mia-v2 set-window-blocks u288))
    (try! (contract-call? .ccd016-swap-vault-mia-v2 set-leeway-bps u1000))
    (try! (contract-call? .ccd016-swap-vault-mia-v2 set-slippage-bps u100))
    (try! (contract-call? .ccd016-swap-vault-mia-v2 set-max-chunk-sats u1000000))
    (try! (contract-call? .ccd016-swap-vault-mia-v2 set-maker-spread-bps u1))
    (try! (contract-call? .ccd016-swap-vault-mia-v2 set-dia-band-bps u1000))
    (try! (contract-call? .ccd016-swap-vault-mia-v2 set-router-cooldown u1))
    (try! (contract-call? .ccd016-swap-vault-mia-v2 set-no-pyth-slippage-bps u1000))
    (try! (contract-call? .ccd016-swap-vault-mia-v2 set-pyth-fee-budget u0))

    (try! (contract-call? .ccd015-redemption-book-mia-stx set-min-deposit u10000000000))
    (try! (contract-call? .ccd015-redemption-book-mia-stx update-par))
    (try! (contract-call? .ccd015-redemption-book-mia-stx set-paused false))
    (print {
      event: "ccip028-activated",
      book: .ccd015-redemption-book-mia-stx,
      vault: .ccd016-swap-vault-mia-v2,
      approved-by: sender,
    })

    (ok true)
  )
)
