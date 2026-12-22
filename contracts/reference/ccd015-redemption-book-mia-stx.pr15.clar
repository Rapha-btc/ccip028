(impl-trait 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.extension-trait.extension-trait)

(define-constant ERR_UNAUTHORIZED (err u15000))
(define-constant ERR_INVALID_AMOUNT (err u15001))
(define-constant ERR_NO_POSITION (err u15002))
(define-constant ERR_BELOW_MIN_DEPOSIT (err u15005))
(define-constant ERR_PAUSED (err u15007))
(define-constant ERR_NO_BUDGET (err u15010))
(define-constant ERR_PAR_NOT_SET (err u15011))
(define-constant ERR_PAR_CALCULATION (err u15012))
(define-constant ERR_INVALID_POOL (err u15030))
(define-constant ERR_FROZEN (err u15031))
(define-constant ERR_WINDOW_OPEN (err u15032))
(define-constant ERR_OTHER_POOL (err u15033))
(define-constant ERR_SAME_POOL (err u15034))

(define-constant MICRO_CITYCOINS (pow u10 u6))
(define-constant ONE_MILLION_MIA (* u1000000 MICRO_CITYCOINS))

(define-constant MAX_PER_TRANSACTION (* u10000000 MICRO_CITYCOINS))

(define-constant MIA_TOKEN_V2 'SP1H1733V5MZ3SZ9XRW9FKYGEZT0JDGEB8Y634C7R.miamicoin-token-v2)

(define-constant MINING_TREASURY 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.ccd002-treasury-mia-mining-v3)

(define-constant POX5_STAKING 'SPN4Y5QPGQA8882ZXW90ADC2DHYXMSTN8VAR8C3X.ccd014-pox5-staking-mia)

(define-constant REWARDS_TREASURY 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.ccd002-treasury-mia-rewards-v3)

(define-constant PAR_SCALE (pow u10 u8))

(define-constant POOL_COUNT u50)
(define-constant STEP_BPS u100)
(define-constant BPS u10000)

(define-constant POOLS_CHEAPEST_FIRST (list
  u49 u48 u47 u46 u45 u44 u43 u42 u41 u40 u39 u38 u37 u36 u35 u34 u33 u32
  u31 u30 u29 u28 u27 u26 u25 u24 u23 u22 u21 u20 u19 u18 u17 u16 u15 u14
  u13 u12 u11 u10 u9 u8 u7 u6 u5 u4 u3 u2 u1 u0
))

(define-constant PRECISION u1000000000000000000)
(define-constant SCALE_FACTOR u1000000000)

(define-constant MIN_POOL_MIA MICRO_CITYCOINS)

(define-constant EPOCH_LENGTH u1008)
(define-constant FREEZE_LENGTH u144)

(define-constant UNPAUSE_NOTICE u288)

(define-constant DEV_RAPHA 'SP3PG1594FP1PS252REV00W2SB08VQ0PTZRJ872SG)
(define-constant DEV_FRIEDGER 'SP3ESHH5K4RDSN7Z0CE1X4S674FT85HZW7DAR1HT0)
(define-constant DEV_MIA_TOTAL u20000000000000)
(define-constant DEV_VESTS_AT u1006600)
(define-constant ERR_DEV_LOCKED (err u15016))

(define-data-var paused bool false)
(define-data-var min-deposit uint (* u100000 MICRO_CITYCOINS))

(define-data-var par-scaled uint u0)

(define-data-var epoch uint u0)
(define-data-var closes-at uint u0)

(define-data-var owed-ustx uint u0)

(define-data-var total-burned-mia uint u0)
(define-data-var total-spent-ustx uint u0)

(define-data-var dev-total uint u0)
(define-data-var dev-held uint u0)

(define-map pools
  uint
  {
    mia: uint,
    p: uint,
    gen: uint,
    scale: uint,
  }
)

(define-map sums
  {
    pool: uint,
    gen: uint,
    scale: uint,
  }
  uint
)

(define-map pool-dues
  uint
  {
    sellers: uint,
    owed: uint,
  }
)

(define-map positions
  principal
  {
    pool: uint,
    amount: uint,
    p: uint,
    s: uint,
    gen: uint,
    scale: uint,
  }
)

(define-public (is-dao-or-extension)
  (ok (asserts!
    (or
      (is-eq tx-sender 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.base-dao)
      (contract-call? 'SP8A9HZ3PKST0S42VM9523Z9NV42SZ026V4K39WH.base-dao
        is-extension contract-caller
      )
    )
    ERR_UNAUTHORIZED
  ))
)

(define-public (callback
    (sender principal)
    (memo (buff 34))
  )
  (ok true)
)

(define-public (set-paused (pause bool))
  (begin
    (try! (is-dao-or-extension))
    (var-set paused pause)

    (and
      (not pause)
      (> (var-get epoch) u0)
      (var-set closes-at
        (max-of (var-get closes-at) (+ burn-block-height UNPAUSE_NOTICE))
      )
    )
    (ok (print {
      notification: "set-paused",
      payload: {
        paused: pause,
        closes-at: (var-get closes-at),
      },
    }))
  )
)

(define-public (dao-recall-stx)
  (let ((amount (get-budget)))
    (try! (is-dao-or-extension))
    (asserts! (> amount u0) ERR_NO_BUDGET)
    (try! (as-contract? ((with-stx amount))
      (try! (stx-transfer? amount current-contract REWARDS_TREASURY))
    ))
    (ok (print {
      notification: "dao-recall-stx",
      payload: {
        amount: amount,
        to: REWARDS_TREASURY,
      },
    }))
  )
)

(define-public (set-min-deposit (amount uint))
  (begin
    (try! (is-dao-or-extension))
    (asserts! (> amount u0) ERR_INVALID_AMOUNT)
    (var-set min-deposit amount)
    (ok (print {
      notification: "set-min-deposit",
      payload: { min-deposit: amount },
    }))
  )
)

(define-public (update-par)
  (let ((snapshot (unwrap! (calculate-par) ERR_PAR_CALCULATION)))
    (try! (is-dao-or-extension))

    (asserts! (> snapshot u1) ERR_PAR_CALCULATION)

    (and
      (is-eq (var-get epoch) u0)
      (begin
        (var-set epoch u1)
        (var-set closes-at (+ burn-block-height EPOCH_LENGTH))
      )
    )
    (var-set par-scaled snapshot)
    (ok (print {
      notification: "update-par",
      payload: {
        par-scaled: snapshot,
        treasury-ustx: (get-treasury-balance),
        supply: (get-mia-total-supply),
        epoch: (var-get epoch),
        closes-at: (var-get closes-at),
      },
    }))
  )
)

(define-public (deposit
    (pool uint)
    (amount uint)
  )
  (let ((owner tx-sender))
    (asserts! (not (var-get paused)) ERR_PAUSED)
    (asserts! (> (var-get par-scaled) u0) ERR_PAR_NOT_SET)
    (asserts! (< pool POOL_COUNT) ERR_INVALID_POOL)
    (asserts! (and (> amount u0) (<= amount MAX_PER_TRANSACTION))
      ERR_INVALID_AMOUNT
    )
    (let (
        (held (try! (settle owner)))
        (total (+ (get mia held) amount))
      )
      (asserts! (or (is-eq (get mia held) u0) (is-eq (get pool held) pool))
        ERR_OTHER_POOL
      )
      (asserts! (>= total (var-get min-deposit)) ERR_BELOW_MIN_DEPOSIT)
      (try! (contract-call? MIA_TOKEN_V2 transfer amount owner current-contract none))
      (add-pool-mia pool amount)
      (write-position owner pool total)
      (print {
        notification: "deposit",
        payload: {
          owner: owner,
          pool: pool,
          amount: amount,
          unsold-mia: total,
          claimed-ustx: (get ustx held),
        },
      })
      (ok total)
    )
  )
)

(define-public (withdraw (amount uint))
  (let ((owner tx-sender))
    (asserts! (> amount u0) ERR_INVALID_AMOUNT)
    (asserts! (is-some (map-get? positions owner)) ERR_NO_POSITION)
    (asserts! (or (var-get paused) (not (is-frozen))) ERR_FROZEN)
    (let (
        (held (try! (settle owner)))
        (pool (get pool held))
      )
      (asserts! (<= amount (get mia held)) ERR_INVALID_AMOUNT)
      (let ((total (- (get mia held) amount)))
        (try! (as-contract? ((with-ft MIA_TOKEN_V2 "miamicoin" amount))
          (try! (contract-call? MIA_TOKEN_V2 transfer amount current-contract owner
            none
          ))
        ))
        (sub-pool-mia pool amount)
        (write-position owner pool total)
        (print {
          notification: "withdraw",
          payload: {
            owner: owner,
            pool: pool,
            amount: amount,
            unsold-mia: total,
            claimed-ustx: (get ustx held),
          },
        })
        (ok total)
      )
    )
  )
)

(define-public (move (pool uint))
  (let ((owner tx-sender))
    (asserts! (not (var-get paused)) ERR_PAUSED)
    (asserts! (< pool POOL_COUNT) ERR_INVALID_POOL)
    (asserts! (is-some (map-get? positions owner)) ERR_NO_POSITION)
    (let (
        (held (try! (settle owner)))
        (from (get pool held))
        (mia (get mia held))
      )
      (asserts! (> mia u0) ERR_NO_POSITION)
      (asserts! (not (is-eq pool from)) ERR_SAME_POOL)
      (asserts! (or (not (is-frozen)) (> pool from)) ERR_FROZEN)
      (sub-pool-mia from mia)
      (add-pool-mia pool mia)
      (write-position owner pool mia)
      (print {
        notification: "move",
        payload: {
          owner: owner,
          from: from,
          pool: pool,
          amount: mia,
          claimed-ustx: (get ustx held),
        },
      })
      (ok mia)
    )
  )
)

(define-public (claim)
  (claim-for tx-sender)
)

(define-public (claim-for (owner principal))
  (begin
    (asserts! (is-some (map-get? positions owner)) ERR_NO_POSITION)
    (let ((held (try! (settle owner))))
      (write-position owner (get pool held) (get mia held))
      (print {
        notification: "claim",
        payload: {
          owner: owner,
          claimed-ustx: (get ustx held),
          unsold-mia: (get mia held),
          caller: tx-sender,
        },
      })
      (ok (get ustx held))
    )
  )
)

(define-public (claim-many (owners (list 50 principal)))
  (ok (fold claim-step owners u0))
)

(define-public (pay-devs)
  (let (
      (held (var-get dev-held))
      (half (/ held u2))
      (rest (- held half))
    )
    (asserts! (>= burn-block-height DEV_VESTS_AT) ERR_DEV_LOCKED)
    (asserts! (> half u0) ERR_DEV_LOCKED)
    (try! (as-contract? ((with-ft MIA_TOKEN_V2 "miamicoin" held))
      (try! (contract-call? MIA_TOKEN_V2 transfer half current-contract DEV_RAPHA none))
      (try! (contract-call? MIA_TOKEN_V2 transfer rest current-contract DEV_FRIEDGER
        none
      ))
    ))
    (var-set dev-held u0)
    (ok (print {
      notification: "pay-devs",
      payload: {
        rapha: half,
        friedger: rest,
      },
    }))
  )
)

(define-public (clear)
  (let ((budget (get-budget)))
    (asserts! (not (var-get paused)) ERR_PAUSED)
    (asserts! (> (var-get epoch) u0) ERR_PAR_NOT_SET)
    (asserts! (>= burn-block-height (var-get closes-at)) ERR_WINDOW_OPEN)
    (let (
        (found (find-level budget))
        (res (match (get level found)
          level (fold fill-step POOLS_CHEAPEST_FIRST {
            level: level,
            fill: (get fill found),
            price: (pool-price level),
            acquired: u0,
            spent: u0,
          })
          {
            level: u0,
            fill: u0,
            price: u0,
            acquired: u0,
            spent: u0,
          }
        ))
        (acquired (get acquired res))
        (spent (get spent res))
        (closed (var-get epoch))
        (dev-room (- DEV_MIA_TOTAL (var-get dev-total)))
        (to-dev (if (< acquired dev-room)
          acquired
          dev-room
        ))
        (burned (- acquired to-dev))
      )
      (and
        (> to-dev u0)
        (begin
          (var-set dev-total (+ (var-get dev-total) to-dev))
          (var-set dev-held (+ (var-get dev-held) to-dev))
        )
      )

      (and
        (> burned u0)
        (try! (as-contract? ((with-ft MIA_TOKEN_V2 "miamicoin" burned))
          (try! (contract-call? MIA_TOKEN_V2 burn burned current-contract))
        ))
      )
      (var-set owed-ustx (+ (var-get owed-ustx) spent))
      (var-set total-burned-mia (+ (var-get total-burned-mia) burned))
      (var-set total-spent-ustx (+ (var-get total-spent-ustx) spent))
      (var-set epoch (+ closed u1))
      (var-set closes-at (+ burn-block-height EPOCH_LENGTH))
      (print {
        notification: "clear",
        payload: {
          epoch: closed,
          budget: budget,
          clearing-pool: (get level found),
          price-scaled: (get price res),
          acquired: acquired,
          burned: burned,
          to-dev: to-dev,
          spent: spent,
          next-closes-at: (var-get closes-at),
        },
      })
      (ok {
        acquired: acquired,
        spent: spent,
        price-scaled: (get price res),
      })
    )
  )
)

(define-read-only (pool-price (pool uint))
  (if (< pool POOL_COUNT)
    (/ (* (var-get par-scaled) (- BPS (* pool STEP_BPS))) BPS)
    u0
  )
)

(define-read-only (get-par-ustx (amount uint))
  (/ (* amount (var-get par-scaled)) PAR_SCALE)
)

(define-read-only (get-par-ustx-per-1m-mia)
  (/ (* ONE_MILLION_MIA (var-get par-scaled)) PAR_SCALE)
)

(define-read-only (get-par-scaled)
  (var-get par-scaled)
)

(define-read-only (get-budget)
  (let (
      (balance (stx-get-balance current-contract))
      (owed (var-get owed-ustx))
    )
    (if (> balance owed)
      (- balance owed)
      u0
    )
  )
)

(define-read-only (is-frozen)
  (and
    (> (var-get epoch) u0)
    (>= (+ burn-block-height FREEZE_LENGTH) (var-get closes-at))
  )
)

(define-read-only (get-pool (pool uint))
  (let ((state (get-pool-state pool)))
    (merge state { price-scaled: (pool-price pool) })
  )
)

(define-read-only (get-pools)
  (map get-pool-mia POOLS_CHEAPEST_FIRST)
)

(define-read-only (get-position (owner principal))
  (match (map-get? positions owner)
    pos (some {
      pool: (get pool pos),
      mia: (compounded pos),
      ustx: (gain-of pos),
    })
    none
  )
)

(define-read-only (preview-clear)
  (let (
      (budget (get-budget))
      (found (find-level budget))
    )
    {
      budget: budget,
      clearing-pool: (get level found),
      acquired: (get cum found),
      price-scaled: (match (get level found)
        level (pool-price level)
        u0
      ),
    }
  )
)

(define-read-only (calculate-par)
  (let (
      (treasury-ustx (get-treasury-balance))
      (supply (get-mia-total-supply))
    )
    (if (or (is-eq supply u0) (is-eq treasury-ustx u0))
      none
      (some (/ (* treasury-ustx PAR_SCALE) supply))
    )
  )
)

(define-read-only (get-treasury-balance)
  (let (
      (mining-v3 (stx-account MINING_TREASURY))
      (staked (stx-account POX5_STAKING))
    )
    (+ (get locked mining-v3) (get unlocked mining-v3) (get locked staked)
      (get unlocked staked)
    )
  )
)

(define-read-only (get-mia-total-supply)
  (+
    (* MICRO_CITYCOINS
      (unwrap-panic (contract-call? 'SP466FNC0P7JWTNM2R9T199QRZN1MYEDTAR0KP27.miamicoin-token
        get-total-supply
      ))
    )
    (unwrap-panic (contract-call? 'SP1H1733V5MZ3SZ9XRW9FKYGEZT0JDGEB8Y634C7R.miamicoin-token-v2
      get-total-supply
    ))
  )
)

(define-read-only (get-info)
  {
    paused: (var-get paused),
    min-deposit: (var-get min-deposit),
    par-scaled: (var-get par-scaled),
    calculated-par: (calculate-par),
    budget-ustx: (get-budget),
    owed-ustx: (var-get owed-ustx),
    epoch: (var-get epoch),
    closes-at: (var-get closes-at),
    frozen: (is-frozen),
    total-burned-mia: (var-get total-burned-mia),
    total-spent-ustx: (var-get total-spent-ustx),
  }
)

(define-private (claim-step
    (owner principal)
    (total uint)
  )
  (match (claim-for owner)
    paid (+ total paid)
    failed total
  )
)

(define-private (max-of
    (a uint)
    (b uint)
  )
  (if (> a b)
    a
    b
  )
)

(define-private (get-pool-state (pool uint))
  (default-to {
    mia: u0,
    p: PRECISION,
    gen: u0,
    scale: u0,
  }
    (map-get? pools pool)
  )
)

(define-private (get-pool-mia (pool uint))
  (get mia (get-pool-state pool))
)

(define-private (get-sellable-mia (pool uint))
  (let ((mia (get-pool-mia pool)))
    (if (< mia MIN_POOL_MIA)
      u0
      mia
    )
  )
)

(define-private (get-sum
    (pool uint)
    (gen uint)
    (scale uint)
  )
  (default-to u0
    (map-get? sums {
      pool: pool,
      gen: gen,
      scale: scale,
    })
  )
)

(define-private (add-pool-mia
    (pool uint)
    (amount uint)
  )
  (let ((state (get-pool-state pool)))
    (map-set pools pool (merge state { mia: (+ (get mia state) amount) }))
  )
)

(define-private (sub-pool-mia
    (pool uint)
    (amount uint)
  )
  (let (
      (state (get-pool-state pool))
      (mia (get mia state))
    )
    (map-set pools pool
      (merge state {
        mia: (if (> mia amount)
          (- mia amount)
          u0
        ),
      })
    )
  )
)

(define-private (compounded (pos {
  pool: uint,
  amount: uint,
  p: uint,
  s: uint,
  gen: uint,
  scale: uint,
}))
  (let ((state (get-pool-state (get pool pos))))
    (if (not (is-eq (get gen pos) (get gen state)))
      u0
      (let ((diff (- (get scale state) (get scale pos))))
        (if (is-eq diff u0)
          (/ (* (get amount pos) (get p state)) (get p pos))
          (if (is-eq diff u1)
            (/ (/ (* (get amount pos) (get p state)) (get p pos)) SCALE_FACTOR)
            u0
          )
        )
      )
    )
  )
)

(define-private (gain-of (pos {
  pool: uint,
  amount: uint,
  p: uint,
  s: uint,
  gen: uint,
  scale: uint,
}))
  (let (
      (pool (get pool pos))
      (first-part (- (get-sum pool (get gen pos) (get scale pos)) (get s pos)))
      (second-part (/ (get-sum pool (get gen pos) (+ (get scale pos) u1)) SCALE_FACTOR))
    )
    (/ (* (get amount pos) (+ first-part second-part)) (get p pos))
  )
)

(define-private (settle (owner principal))
  (match (map-get? positions owner)
    pos (let (
        (mia (compounded pos))
        (pay (gain-of pos))
      )
      (and
        (> pay u0)
        (begin
          (var-set owed-ustx (- (var-get owed-ustx) pay))
          (sub-pool-owed (get pool pos) pay)
          (try! (as-contract? ((with-stx pay))
            (try! (stx-transfer? pay current-contract owner))
          ))
        )
      )
      (ok {
        pool: (get pool pos),
        mia: mia,
        ustx: pay,
      })
    )
    (ok {
      pool: u0,
      mia: u0,
      ustx: u0,
    })
  )
)

(define-private (write-position
    (owner principal)
    (pool uint)
    (amount uint)
  )
  (let (
      (from (get pool (map-get? positions owner)))
      (to (if (is-eq amount u0)
        none
        (some pool)
      ))
    )
    (and
      (not (is-eq from to))
      (begin
        (match from
          old (leave-pool old)
          true
        )
        (match to
          new (join-pool new)
          true
        )
      )
    )
    (if (is-eq amount u0)
      (map-delete positions owner)
      (let ((state (get-pool-state pool)))
        (map-set positions owner {
          pool: pool,
          amount: amount,
          p: (get p state),
          s: (get-sum pool (get gen state) (get scale state)),
          gen: (get gen state),
          scale: (get scale state),
        })
      )
    )
  )
)

(define-private (get-pool-dues (pool uint))
  (default-to {
    sellers: u0,
    owed: u0,
  }
    (map-get? pool-dues pool)
  )
)

(define-private (add-pool-owed
    (pool uint)
    (ustx uint)
  )
  (let ((dues (get-pool-dues pool)))
    (map-set pool-dues pool (merge dues { owed: (+ (get owed dues) ustx) }))
  )
)

(define-private (sub-pool-owed
    (pool uint)
    (ustx uint)
  )
  (let ((dues (get-pool-dues pool)))
    (map-set pool-dues pool (merge dues { owed: (- (get owed dues) ustx) }))
  )
)

(define-private (join-pool (pool uint))
  (let ((dues (get-pool-dues pool)))
    (map-set pool-dues pool (merge dues { sellers: (+ (get sellers dues) u1) }))
  )
)

(define-private (leave-pool (pool uint))
  (let (
      (dues (get-pool-dues pool))
      (sellers (- (get sellers dues) u1))
      (crumbs (get owed dues))
    )
    (if (is-eq sellers u0)
      (begin
        (and
          (> crumbs u0)
          (begin
            (var-set owed-ustx (- (var-get owed-ustx) crumbs))
            (var-set total-spent-ustx (- (var-get total-spent-ustx) crumbs))
          )
        )
        (map-delete pool-dues pool)
      )
      (map-set pool-dues pool (merge dues { sellers: sellers }))
    )
  )
)

(define-private (find-level (budget uint))
  (fold find-step POOLS_CHEAPEST_FIRST {
    budget-scaled: (* budget PAR_SCALE),
    cum: u0,
    level: none,
    fill: u0,
    done: false,
  })
)

(define-private (find-step
    (pool uint)
    (acc {
      budget-scaled: uint,
      cum: uint,
      level: (optional uint),
      fill: uint,
      done: bool,
    })
  )
  (let (
      (q (get-sellable-mia pool))
      (price (pool-price pool))
      (cum (get cum acc))
    )
    (if (or
        (get done acc)
        (is-eq q u0)
        (is-eq price u0)
      )
      acc
      (if (<= (* (+ cum q) price) (get budget-scaled acc))
        (merge acc {
          cum: (+ cum q),
          level: (some pool),
          fill: q,
        })

        (let ((cap (/ (get budget-scaled acc) price)))
          (if (> cap cum)
            (merge acc {
              cum: cap,
              level: (some pool),
              fill: (- cap cum),
              done: true,
            })
            (merge acc { done: true })
          )
        )
      )
    )
  )
)

(define-private (fill-step
    (pool uint)
    (acc {
      level: uint,
      fill: uint,
      price: uint,
      acquired: uint,
      spent: uint,
    })
  )
  (if (< pool (get level acc))
    acc
    (let (
        (q (get-sellable-mia pool))
        (f (if (is-eq pool (get level acc))
          (get fill acc)
          q
        ))
        (ustx (/ (* f (get price acc)) PAR_SCALE))
      )
      (if (is-eq f u0)
        acc
        (begin
          (apply-fill pool f ustx)
          (add-pool-owed pool ustx)
          (merge acc {
            acquired: (+ (get acquired acc) f),
            spent: (+ (get spent acc) ustx),
          })
        )
      )
    )
  )
)

(define-private (apply-fill
    (pool uint)
    (f uint)
    (ustx uint)
  )
  (let (
      (state (get-pool-state pool))
      (q (get mia state))
      (p (get p state))
      (gen (get gen state))
      (scale (get scale state))
    )
    (map-set sums {
      pool: pool,
      gen: gen,
      scale: scale,
    }
      (+ (get-sum pool gen scale) (/ (* ustx p) q))
    )
    (if (is-eq f q)
      (map-set pools pool {
        mia: u0,
        p: PRECISION,
        gen: (+ gen u1),
        scale: u0,
      })
      (let (
          (factor (/ (* (- q f) PRECISION) q))
          (next (/ (* p factor) PRECISION))
        )
        (if (>= next SCALE_FACTOR)
          (map-set pools pool {
            mia: (- q f),
            p: next,
            gen: gen,
            scale: scale,
          })
          (let ((rescaled (/ (* p factor SCALE_FACTOR) PRECISION)))
            (if (>= rescaled SCALE_FACTOR)
              (map-set pools pool {
                mia: (- q f),
                p: rescaled,
                gen: gen,
                scale: (+ scale u1),
              })

              (map-set pools pool {
                mia: (- q f),
                p: PRECISION,
                gen: (+ gen u1),
                scale: u0,
              })
            )
          )
        )
      )
    )
  )
)
