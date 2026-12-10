# OpsDesk Prototype — Reviewer Walkthrough

## About this prototype

OpsDesk is an internal dashboard for support and operations staff to manage orders, customers, refunds, support notes and an audit log. This is a clickable Figma prototype, not working software: nothing you type is saved, and only the actions described below respond to clicks. (The working app is at [opsdesk-roan.vercel.app](https://opsdesk-roan.vercel.app).)

The walkthrough takes about 12 minutes and covers five short flows. They all centre on one business rule:

> **Agents can issue refunds up to $200.00 on their own. Anything over $200.00 goes to a Supervisor for approval.**

## Before you start

1. Open the [prototype link](https://www.figma.com/proto/G85oQFW3hbcKj5eL4d21x7/OpsDesk-%E2%80%94-Prototype?node-id=1-11212&starting-point-node-id=1%3A11212&scaling=min-zoom&show-proto-sidebar=1). It opens in Figma's presentation view in your browser or the Figma app. You don't need to sign in to view it.
2. If the screen doesn't fit your window, click the **Options** button (sliders icon, top right) and choose **Fit width and height**. The screens are designed for a 1440 × 900 desktop.
3. Pick a flow from the **Flows** list on the left (Flow 0, A, B, C or D). If the list is hidden, click the panel icon at the top left.
4. Click where the steps below tell you to. Not sure what's clickable? Click any empty area and the clickable spots flash blue.
5. To start a flow again, press **R** or click **Restart** at the bottom right.

Use clicks rather than the arrow keys. The arrow keys move through screens in file order and can skip steps in a flow.

## Who you'll be and the sample data

The prototype has two roles. The **Viewing as** switch in the top bar shows which one you're in.

| Role | Person | What they can do |
|---|---|---|
| Agent | Maya Patel | View orders and customers, add notes, issue refunds up to $200.00, request approval for larger refunds |
| Supervisor | Daniel Brooks | Everything an Agent can do, plus approve or reject refunds over $200.00 |

Most flows use the same order: **ORD-10427** for **Sarah Chen**, total **$312.40** (an office chair, a monitor arm and a docking station). All names, emails and amounts are made up.

## Flow 0: Sign in and sign out

You arrive at OpsDesk signed out, sign in as Maya, then sign out again.

1. Pick **Flow 0 — Sign In & Sign Out**. The sign-in screen offers two demo accounts, **Maya Patel (Agent)** and **Daniel Brooks (Supervisor)**, and an email and password form below them.
2. Click **Sign in** (Maya's email is already filled in), or click Maya's card. You land on the **Orders** list as Maya. Clicking Daniel's card instead takes you to Orders as the Supervisor.
3. Click **Maya Patel** at the top right. A menu opens with her email, her $200.00 refund limit, **Switch to Daniel Brooks (Supervisor)** and **Sign out**.
4. Click **Sign out**. You're back on the sign-in screen.

The wrong-password state of the sign-in screen is on the **03 Core Screens** page.

**What to notice:** is it clear which account to pick, and what each one is allowed to do?

## Flow A: Look up an order and add a support note

You're Maya, the Agent. You open an order, check its details and leave a note for the team.

1. You start on the **Orders** list. Click the first row, **ORD-10427 · Sarah Chen** (or its **View** button).
2. The order slides in from the right. Look over the customer card, the line items and the earlier $12.00 refund.
3. Under **Support notes**, click **Add Note**.
4. Your new note appears at the top of the list, highlighted and marked "Just now".

Also try: on the Orders list, click the **Status** filter to see only Pending orders. Click it again to go back to all orders.

**What to notice:** can you find what you need about the order without leaving the list?

## Flow B: Issue a refund of $200.00 or less

You're Maya again. A monitor arm arrived damaged, so you refund it straight away.

1. You start with order ORD-10427 open. Under **Refunds**, click **Issue Refund**.
2. The Issue Refund form opens, already filled in: **$79.90**, reason "Damaged on arrival", and a short note. A green check confirms the amount is within your $200.00 limit.
3. Click **Approve & Issue Refund**.
4. The form closes. The order now lists refund **RF-3017 · $79.90** as **Approved**, and a green message confirms it was issued to Sarah Chen.

**What to notice:** is it clear before you click that the refund will go out immediately?

## Flow C: Request a refund over $200.00

You're Maya. The chair arrived cracked, and the refund is more than you're allowed to approve on your own.

1. You start with order ORD-10427 open. Click **Issue Refund**.
2. The form opens at $79.90. Click the **Refund amount** field to change it to **$245.00**. (In this prototype, clicking the field switches between the two amounts; there's no typing.)
3. An orange **Supervisor approval required** warning appears. The field shows you're over the limit by $45.00, and the button now reads **Submit for Supervisor Approval**.
4. Click **Submit for Supervisor Approval**.
5. The order now lists refund **RF-3018 · $245.00** as **Pending Approval**, and a blue message confirms it was sent to a Supervisor.

**What to notice:** is the warning hard to miss, and is it clear what happens next?

## Flow D: Approve the refund as a Supervisor

You switch to Daniel, the Supervisor, approve Maya's $245.00 request and check that it was recorded.

1. You start on the Orders list as Maya. In the top bar, next to **Viewing as**, click **Supervisor**.
2. The badge at the top right now shows Daniel Brooks. In the left menu, click **Refunds Queue**.
3. Three refunds over $200.00 are waiting, each marked with an orange edge and a warning icon. Find **RF-3018 · $245.00** (the first row) and click **Approve**.
4. The row turns green and shows **Approved by Daniel Brooks**, and a green message confirms the approval.
5. In the left menu, click **Audit Log**.
6. The top entry, highlighted in green, reads **Refund Approved · RF-3018**. Below it you can see Maya's original request.

**What to notice:** could a Supervisor work through this queue quickly, and does the audit log tell the full story?

## Exploring on your own

The left menu works on every screen except when a panel or form is open. Worth a look:

- **Customers:** click **Sarah Chen** to open her order history and support notes. Click **Open in Orders** to jump back to the orders list.
- **Refunds Queue as an Agent:** the same queue shows in view-only mode, with a note that only Supervisors can approve.
- **Audit Log:** a read-only history of who did what, for either role.
- **Closing panels:** close an order or customer panel with the **×** at its top right, or by clicking the dimmed area beside it.

## Trying the working app

The same screens are built and running at [opsdesk-roan.vercel.app](https://opsdesk-roan.vercel.app), with real data that changes when you act on it. Sign in with one click as Maya or Daniel, or with `maya.patel@opsdesk.dev` and the password `opsdesk-demo`. Flows B, C and D work there end to end, and the Audit Log records what you did. It's a shared demo, so you may also see other visitors' refunds.

## What doesn't work yet

Because this is a prototype, some things look real but don't respond:

- You can't type in search boxes, filters or form fields. The prototype fills in sample values for you.
- Only the actions in Flows 0–D change anything. Other rows, **Reject**, **Export CSV**, page controls and **Add customer** do nothing.
- Each flow shows one path with fixed data. Doing something in one flow doesn't carry into another, and restarting resets everything.
- It's designed for desktop only. There are no mobile or tablet layouts yet.

## Sharing your feedback

We're most interested in four questions:

1. Is the $200.00 limit clear to an Agent **before** they submit a refund?
2. Does anything you'd expect to see on the order panel feel missing?
3. Would you trust the Refunds Queue and Audit Log for real approvals?
4. Was any label, status or message confusing?

To leave a comment on a specific spot, press **C** in the prototype (or click the speech-bubble icon), click where you want it, then type. You'll need to be signed in to Figma. Otherwise, reply to whoever sent you this link with the flow letter and step number, for example "Flow C, step 3".
