# Vendor billing and business modules

## Control module access

In SaaS Admin > Billing > Accounts, search for a vendor and choose **Module access**. Set each module independently and select **Save access**. The screen shows how many linked businesses would have access and the monthly price per business.

| Setting | Effect across the vendor account |
| --- | --- |
| Owner decides (default) | Each business uses its owner's saved selection or the module defaults. |
| Enabled | All linked businesses have the module. Staff permissions still apply. |
| Disabled | No linked business can use the module or incur new charges for it. |

Admin settings apply on the next server request, including during a billing pause. Refresh an open dashboard to see the changes. Disabled modules retain their records, saved selections and custom prices. Returning to Owner decides restores each business's choices. Only enabled modules contribute to new invoices. Existing invoices, plan fees and SMS balances are unchanged. Sync pending offline work before changing access.

## Configure monthly prices

Under SaaS Admin > Plans, set the TZS amount for each module and save module prices. All module prices initially default to zero. Each enabled module is charged once per linked business. Owners select modules on Dashboard > Modules. Buying & Selling and Real Estate are enabled where a business has no saved selection. Review that default before setting nonzero prices.

For an individual vendor, open SaaS Admin > Billing > Accounts, search for the vendor and choose **Module prices**. Enter the monthly TZS rate for each module you want to customize. Leave a field blank to follow the current platform price, including future changes. Enter 0 to waive a module charge. Clear a field to restore the platform price or choose **Use platform prices for all modules**, then **Save prices**. Custom rates apply once per linked business using the module. Saving prices leaves module access, billing enforcement, the SMS wallet and previously issued invoices unchanged.

The monthly invoice combines the account plan, modules, extra businesses above the plan allowance, and extra registered users above the plan allowance. The owner counts once across businesses. All registered staff count, including inactive staff. A user or business allowance is a pricing threshold. Set the corresponding extra price to zero for unlimited use without a surcharge.

An account with two businesses on a TZS 25,000 plan including both businesses, Buying & Selling at TZS 5,000 on both, and Laundry at TZS 3,000 on one, pays TZS 38,000 before user charges. Open invoices retain their price breakdown. Changes to selections take effect immediately for access and on the next invoice for pricing. There is no proration. Use the subscription in SaaS Billing as the source of truth. The legacy business profile plan label does not change a subscription.

Create additional plans such as Enterprise in Plan Setup. Included SMS are credited to the account wallet once per confirmed paid invoice with a pricing snapshot. Existing invoices without a snapshot retain the original total and do not create retroactive credits. For a switch to a zero-total plan, support must handle the change. No zero-value payment is requested.

## Renewal and access

**Automatic billing starts paused.** In SaaS Admin > Billing, choose Enable billing or Pause billing to change the platform default. In Accounts, search by account name, owner or phone. The selector applies to all businesses and staff on that billing account.

| Vendor setting | Platform paused | Platform on |
| --- | --- | --- |
| Follow platform (default) | Off | On |
| Always on | On | On |
| Always off | Off | Off |

Choose Follow platform to remove an override. The database stores these settings for both vendor access and scheduled renewals. When billing is off, overdue vendors can work, automatic invoicing stops and the SMS wallet remains available. Manual suspensions and cancellations still apply. Existing invoices and due dates stay unchanged.

Run the renewal preview and review existing holds before enabling billing. Accounts already past the grace period may lose access immediately. The rules below apply when automatic billing is on.

A trial lasts 30 days. Payment extends coverage by a calendar month from the later of the due date or today, preserving the original day through short months. Payment against a new plan activates it immediately.

The server uses the database calendar. For a bill due March 1, the seven grace days are March 2–8. Access is suspended on March 9 if payment is still outstanding. A submitted reference, underpayment or pending review is not confirmation. The dashboard shows the grace deadline. A suspended owner can sign in to Billing, submit a payment reference and see the invoice. Staff are blocked. Both Lipa reconciliation and manual confirmation clear billing suspensions. Separate account and subscription holds remain in effect. Zero-total renewals advance without an invoice or suspension.

Operational APIs check on access, including existing sessions. The daily command updates idle accounts. Previously cached data can still exist on offline devices. Queued operations wait when the server signals suspension. There is no automatic bank or mobile-money debit.

## Deployment

1. Back up the database and verify its timezone. Open SaaS Plans once to install the new billing columns and module tables before the first preview. Review legacy overdue dates, multiple open invoices and default module selections. Old unpaid accounts already beyond grace can be suspended on their first request.
2. Run the preview from the project root with `C:\xampp\php\php.exe api\billing-renewals.php`. It prints projected invoices and states without applying them. For paused accounts, it shows what would happen if billing were enabled. Preview again after changing rates.
3. On the host connected to the intended database, run `C:\xampp\php\php.exe C:\xampp\htdocs\zipoo\api\billing-renewals.php --apply` daily via Task Scheduler or use the equivalent PHP CLI path in cron. Capture output and investigate nonzero exits. Repeated runs reuse open invoices. Cancelling a due invoice allows a replacement at current prices.
4. Verify payment details against the provider before approving manually. Keep SMS ingestion limited to trusted devices and senders. Review unmatched transactions and invoice discrepancies.

## Adding modules

Register a stable key, name, routes and default flag in `api/modules_lib.php`. The pricing form and invoice engine read this catalog. Add the work area and server-side permissions. Operational endpoints should load `api/vendor_access.php`, use `vendor_db()` and enforce the module and staff permissions for the requested business. Keep billing, login, logout, admin and payment callbacks accessible for recovery.

Owners can change selections for modules set to Owner decides. Laundry staff need the `laundry.manage` role permission. Test access with a second business, a restricted staff user, a suspended account and a confirmed renewal.


## Dry Cleaning & Laundry

Enable the module in Dashboard > Modules. Open Laundry orders or use New order. Owners can set common per-piece or per-kilogram rates under Price list. Order lines retain their original price and can also be entered manually. Customer lookup uses the shared customer directory. A new phone number creates a customer when the order is saved.

Enter pickup date, time, care notes and rack or bag number. Record the deposit in the actual receiving account. The order detail has a printable customer receipt and separate garment tags. Mark the order Cleaning and then Ready. A pickup message is also available to copy manually. Record the outstanding balance before collection and enter the collector's name. Look up completed orders under Collected. Only unpaid orders can be cancelled. Recording a payment does not transfer money.

Payments post to Bank & Cash with reference type LAUNDRY. Laundry orders are separate from POS stock sales. Daily payment totals and outstanding balances are on the laundry board. The workspace requires connectivity. Upgrade existing unpriced tickets with Edit order to enter their garment details and prices.

## Automatic laundry SMS

Use a working MegaSMS key and sender ID under the business SMS settings or SaaS Settings. Business credentials take priority. The SMS wallet of the billing account linked to the business pays for each message. Fund it under SaaS Billing. The laundry board shows the remaining credits.

The customer SMS checkbox is on for new orders. Clear it when a customer does not want texts. Each accepted notification uses one credit. A normal order uses three. Messages are sent only after a successful order transaction. There is no separate scheduler to configure.

- Received includes the ticket number, expected pickup date and time, and unpaid balance.
- Ready for collection includes the ticket number and current balance.
- Collected confirms the handover and thanks the customer.

The Customer SMS section on the ticket shows each attempt's latest status. Gateway acceptance is not handset delivery confirmation. Missing phone numbers, missing gateway settings and empty wallets do not debit a credit. Fix the issue and use Retry SMS while the order is still at the same stage. Rejected messages return the reserved credit. Replaying an order request does not send a duplicate. No historical stages are backfilled.

If MegaSMS does not give a definite result, one credit remains reserved. Under SaaS Billing > Accounts, check the provider log against the number, time, order and request ID before confirming acceptance or refunding the credit. Interrupted submissions appear there after five minutes. Retrying an uncertain submission is blocked until a reviewer confirms rejection.

Run `php tests/laundry_sms.php` for formatting and gateway checks. With ZIPOO_TEST_MARIADB_PORT set to the port of a disposable local MariaDB test instance, the same command creates a fresh test database and exercises orders, wallet debits, refunds and replay protection through a simulated gateway.

## Bills by month and SMS purchases

The vendor Billing page has two tabs. **Subscription** lists the months of the selected year by invoice due date, newest first; each month opens its own page with the bill and payment steps. Plan changes are on the current month. **SMS** shows the wallet balance, the bundles on sale and past purchases.

SMS purchases are separate orders (`tbl_sms_orders`). An unpaid SMS order never blocks a plan change, suspends an account or renews a subscription. Payment uses the same Lipa numbers and automatic matching as subscriptions, and one transaction reference can pay only one of the two. Manage prices and confirm or cancel orders under SaaS Billing > Invoices. SMS purchases are not counted in the subscription collections report.

Run `php tests/sms_orders.php` with `ZIPOO_TEST_MARIADB_PORT` set to a disposable local MariaDB instance.
