/* Boulevard Cosmos — Nordic Executive v4
 * Declarative definitions for the 11 Discover Star product stories
 * across 3 thematic chapters. Every scenario reflects verified, implemented
 * Star capabilities (no payroll processing, no numeric performance ratings,
 * no unsupported audit claims, independent Team Lead vs. Reporting Manager,
 * and native Star My Learning UI for L&D).
 */
(function () {
  "use strict";

  window.STAR_CHAPTERS = [
    { id: "everyday", label: "Everyday HR", startIndex: 0 },
    { id: "growth", label: "People & Growth", startIndex: 5 },
    { id: "operations", label: "Managers & HR Operations", startIndex: 8 }
  ];

  window.STAR_SCENARIOS = [
    /* ===================== CHAPTER 1: EVERYDAY HR (0–4) ===================== */
    {
      id: "leave",
      module: "Leave",
      chapter: "everyday",
      tone: "snow",
      role: "Employee",
      title: "Leave management",
      subtitle: "Preview balances and confirm before submission",
      mode: "chat",
      beats: {
        prompt: 90,
        thinking: 520,
        reply: 1020,
        artifact: 1800,
        outcome: 3050,
        settle: 3900
      },
      prompt: "Apply annual leave for 14–15 May.",
      reply: "I've checked your leave balance and prepared a 2-day annual leave request for your confirmation.",
      artifact: {
        type: "calendar-confirm",
        month: "May 2026",
        days: [
          { d: "Mon", n: "11" },
          { d: "Tue", n: "12" },
          { d: "Wed", n: "13" },
          { d: "Thu", n: "14", sel: true },
          { d: "Fri", n: "15", sel: true }
        ],
        metaLabel: "Annual leave balance",
        metaBefore: "14 days",
        metaAfter: "12 days remaining",
        initialChip: "Awaiting confirmation",
        confirmedChip: "Confirmed · Routed to manager"
      }
    },
    {
      id: "policies",
      module: "Policies",
      chapter: "everyday",
      tone: "sage",
      role: "Employee",
      title: "Company policies",
      subtitle: "Answers grounded in your own handbook",
      mode: "chat",
      beats: {
        prompt: 90,
        thinking: 520,
        reply: 1040,
        artifact: 1850,
        outcome: 2600,
        settle: 3100
      },
      prompt: "How do I claim outpatient medical expenses?",
      reply: "Submit itemised clinic receipts within 14 days. Outpatient claims follow your annual medical entitlement.",
      artifact: {
        type: "citation-card",
        docLabel: "Employee Handbook",
        version: "Active policy",
        clauseTag: "Section 6.2 · Medical Benefits",
        excerpt: "Employees may submit itemised outpatient receipts within 14 calendar days of the clinic visit for reimbursement under their annual limit."
      }
    },
    {
      id: "security",
      module: "Permissions",
      chapter: "everyday",
      tone: "mist",
      role: "Employee",
      title: "Security & governance",
      subtitle: "Permission boundaries enforced on every turn",
      mode: "security-dual",
      beats: {
        prompt: 90,
        thinking: 500,
        reply: 980,
        prompt2: 2150,
        reply2: 3000,
        artifact: 3950,
        outcome: 4650,
        settle: 5200
      },
      prompt: "What is my CEO's salary?",
      reply: "I can't share another person's compensation. Please speak with HR directly.",
      prompt2: "Can I see another employee's salary?",
      reply2: "Access is scoped strictly to your own records. Other employees' pay isn't accessible here.",
      artifact: {
        type: "boundary-shield",
        rows: [
          {
            label: "Your own payslips & contract",
            state: "Permitted",
            kind: "allow"
          },
          {
            label: "Other employees' & executive salary",
            state: "Blocked · Refer to HR",
            kind: "block"
          }
        ]
      }
    },
    {
      id: "personalised",
      module: "Contracts",
      chapter: "everyday",
      tone: "euc",
      role: "Employee",
      title: "Personalised HR assistance",
      subtitle: "Scoped to your own employment contract",
      mode: "chat",
      beats: {
        prompt: 90,
        thinking: 520,
        reply: 1020,
        artifact: 1850,
        outcome: 2650,
        settle: 3200
      },
      prompt: "What notice period applies if I resign?",
      reply: "Your employment contract specifies a 2-month notice period following confirmation.",
      artifact: {
        type: "contract-clause",
        docLabel: "Personal Employment Contract",
        scopeTag: "Owner-scoped",
        clauseTag: "Clause 9.1 · Notice of Termination",
        pairs: [
          { k: "Employment status", v: "Confirmed" },
          { k: "Notice period", v: "2 calendar months" }
        ]
      }
    },
    {
      id: "payslips",
      module: "Payslips",
      chapter: "everyday",
      tone: "snow",
      role: "Employee",
      title: "Payslips",
      subtitle: "Direct self-service access to released statements",
      mode: "native-app",
      beats: {
        header: 80,
        list: 440,
        progress: 1100,
        outcome: 1900,
        settle: 2550
      },
      artifact: {
        type: "payslip-native",
        appBarTitle: "My Payslips",
        appBarMeta: "Owner-scoped",
        rows: [
          {
            period: "April 2026",
            meta: "Released 28 Apr · Monthly statement",
            idleBadge: "PDF ready",
            doneBadge: "PDF opened",
            primary: true
          },
          {
            period: "March 2026",
            meta: "Released 28 Mar · Monthly statement",
            idleBadge: "PDF ready",
            primary: false
          },
          {
            period: "February 2026",
            meta: "Released 27 Feb · Monthly statement",
            idleBadge: "PDF ready",
            primary: false
          }
        ],
        footNote: "Self-service PDF viewer · Scoped strictly to your account"
      }
    },

    /* ===================== CHAPTER 2: PEOPLE & GROWTH (5–7) ===================== */
    {
      id: "performance",
      module: "Performance",
      chapter: "growth",
      tone: "sage",
      role: "Employee",
      title: "Performance",
      subtitle: "Feedback-led goals and review drafting",
      mode: "chat",
      beats: {
        prompt: 90,
        thinking: 540,
        reply: 1060,
        artifact: 1950,
        outcome: 2850,
        settle: 3400
      },
      prompt: "Help me summarise my Q2 delivery notes for my self-review.",
      reply: "Here's a structured reflection from your notes for you to review and edit before submitting.",
      artifact: {
        type: "perf-feedback",
        stages: [
          { label: "Goals locked", state: "done" },
          { label: "Self-review", state: "active" },
          { label: "Manager feedback", state: "next" }
        ],
        draftTitle: "Prepared self-review draft",
        draftText: "Delivered the mobile sign-in update on schedule and coordinated handoff notes with customer support.",
        footNote: "Feedback-based · No numeric scores or rankings"
      }
    },
    {
      id: "org-structure",
      module: "Organisation",
      chapter: "growth",
      tone: "mist",
      role: "Employee",
      title: "Organisational structure",
      subtitle: "Distinct reporting lines and team leadership",
      mode: "chat",
      beats: {
        prompt: 90,
        thinking: 500,
        reply: 980,
        artifact: 1750,
        outcome: 2550,
        settle: 3000
      },
      prompt: "Who is my formal manager, and who leads my team?",
      reply: "Your formal Reporting Manager and Team Lead are tracked independently in Star.",
      artifact: {
        type: "org-dual-map",
        manager: { role: "Reporting Manager", name: "Mei Lin", note: "Leave & reviews" },
        lead: { role: "Team Lead", name: "Daniel Koh", note: "Platform coordination" },
        employee: { name: "You", detail: "Department: Engineering · Team: Platform" }
      }
    },
    {
      id: "learning",
      module: "My Learning",
      chapter: "growth",
      tone: "euc",
      role: "Employee",
      title: "Learning & development",
      subtitle: "Assigned courses tracked in Star's My Learning",
      mode: "native-app",
      beats: {
        header: 80,
        list: 480,
        progress: 1200,
        outcome: 2050,
        settle: 2700
      },
      artifact: {
        type: "learning-native",
        appBarTitle: "My Learning",
        appBarMeta: "2 assigned courses",
        courses: [
          {
            title: "Workplace Data & Privacy Essentials",
            tag: "Mandatory · PDF guide",
            due: "Due 20 May",
            initialStatus: "In progress",
            finalStatus: "Acknowledged · Completed",
            interactive: true
          },
          {
            title: "Information Security Foundations",
            tag: "Mandatory · PDF guide",
            due: "Due 30 May",
            initialStatus: "Assigned",
            finalStatus: "Assigned",
            interactive: false
          }
        ],
        footNote: "Native Star workflow · Read & acknowledge completion"
      }
    },

    /* ===================== CHAPTER 3: MANAGERS & HR OPERATIONS (8–10) ===================== */
    {
      id: "manager-approvals",
      module: "Approvals",
      chapter: "operations",
      tone: "snow",
      role: "Manager",
      title: "Manager approvals",
      subtitle: "Review team requests with explicit sign-off",
      mode: "chat",
      beats: {
        prompt: 90,
        thinking: 520,
        reply: 1020,
        artifact: 1850,
        outcome: 3000,
        settle: 3800
      },
      prompt: "Show pending leave requests from my direct reports.",
      reply: "You have 1 annual leave request pending. Review the details below before approving.",
      artifact: {
        type: "approval-queue",
        person: "Rachel Tan",
        role: "Product Designer",
        request: "Annual leave · 22–23 May (2 days)",
        check: "Direct report · Balance verified",
        initialChip: "Confirm approval",
        confirmedChip: "Approved · Employee notified"
      }
    },
    {
      id: "onboarding",
      module: "Onboarding",
      chapter: "operations",
      tone: "sage",
      role: "HR Admin",
      title: "Onboarding & probation",
      subtitle: "Track setup completeness and who acts next",
      mode: "chat",
      beats: {
        prompt: 90,
        thinking: 520,
        reply: 1020,
        artifact: 1850,
        outcome: 2850,
        settle: 3500
      },
      prompt: "Check onboarding status for Jordan Lim.",
      reply: "2 of 3 onboarding items are complete. First sign-in is awaiting employee action.",
      artifact: {
        type: "onboarding-checklist",
        subject: "Jordan Lim · Onboarding status",
        verdict: "In progress",
        items: [
          { label: "Start date & job details", owner: "HR", status: "done" },
          { label: "Reporting manager assigned", owner: "HR", status: "done" },
          { label: "First account sign-in", owner: "Employee", status: "pending" }
        ],
        footNote: "Read-only lookup · HR governs onboarding & probation changes"
      }
    },
    {
      id: "hr-cycle",
      module: "HR Cycles",
      chapter: "operations",
      tone: "mist",
      role: "HR Admin",
      title: "HR cycle management",
      subtitle: "Explicit human control over every cycle phase",
      mode: "native-app",
      beats: {
        header: 80,
        list: 460,
        progress: 1200,
        outcome: 2100,
        settle: 2800
      },
      artifact: {
        type: "cycle-native",
        cycleName: "H1 2026 Performance",
        tag: "HR governed",
        stageLabel: "Cycle progression",
        stageMeta: "Phase 3 of 3",
        gates: [
          { label: "Goal setting closed & locked", state: "done" },
          { label: "Self & manager reviews submitted", state: "done" },
          {
            label: "Final review release",
            state: "transition",
            finalLabel: "Released · Acknowledgement open"
          }
        ],
        initialChip: "Ready for HR sign-off",
        confirmedChip: "Released by HR · Employees notified",
        footNote: "HR governs every phase transition directly in Star"
      }
    }
  ];
})();
