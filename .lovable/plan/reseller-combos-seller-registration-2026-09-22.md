# Reseller combos + seller registration

Turn KnL Mall into a reselling platform: the admin lists wholesale combos, people register, buy a combo, and then list the single units in their own store at their own price.

## 1. Seller registration (replaces plain sign-up)

- New public page **Register as a seller** with a real application form: full name, business name, phone, region/city, what they sell, ID/business document upload, and the login email + password.
- Submitting creates the login and a pending application — no store yet.
- The applicant sees a "waiting for approval" screen when they sign in.
- Admin gets a **Seller applications** page: review details and document, then Approve (store is created, they get an email) or Decline with a reason.
- The old "Sell on KnL" link points to registration; existing accounts are untouched.

## 2. Admin combo builder

New **Combos** section in the admin:

- Build a combo from several shop products, or as a pack of one product (e.g. 12 bedsheets).
- Set: combo name, photo, contents and quantities, wholesale price, suggested resale price per unit, stock of combos available, active on/off.
- Shows the reseller's expected profit per combo.

## 3. Combo shop + Paystack checkout

- Public **Wholesale / Combos** page listing active combos with contents, price and profit per unit. Buying requires being a registered, approved seller.
- Checkout uses Paystack (mobile money + card, cedis). On a verified payment the combo order is marked paid and the units are released to the buyer.
- If payment fails or is abandoned, nothing is released.

## 4. Reseller stock and listing

- New **My stock** page in the seller area: every unit bought, how many are unlisted, how many listed, how many sold.
- "List this item" pre-fills the suggested resale price and the product photo/description; the seller edits price and publishes it to their own storefront.
- Stock counts go down as they list and sell; they cannot list more units than they own.

## 5. Technical notes

- New tables: `seller_applications`, `combos`, `combo_items`, `combo_orders`, `reseller_inventory` — all with row-level security so a seller only ever sees their own stock and orders; admin-only writes for combos.
- Paystack: initialise transaction from a server function, verify through a signed webhook at `/api/public/paystack/webhook`; inventory is only released inside the verified webhook.
- Listing a unit creates a normal `store_services` row linked back to the source inventory row, so the existing storefront, cart, share and request flows work unchanged.

## What I need from you

- A **Paystack secret key** (and public key) from your Paystack dashboard — without it checkout stays in a "pay on confirmation" mode.
