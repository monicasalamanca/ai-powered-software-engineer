# 🐞 BILL-212: "Split is a cent short"

**Reported by:** a support agent, forwarding a customer email
**Severity:** Medium (customers notice, servers get short-tipped)

> We split a $100.00 dinner between 3 of us with a 15% tip in the app. It showed
> $38.33 each. My friend checked: 3 × $38.33 = $114.99, but the total with tip is $115.00.
> Where did the cent go?

**Repro:** `splitBill(10000, 3, 15)`
**Expected:** shares that add up to `11500`
**Actual:** `[3833, 3833, 3833]` (sum `11499`)
