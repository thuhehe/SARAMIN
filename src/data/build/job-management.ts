import type { BuildModule } from './types'

/*
 * TEMPLATE MODULE — this is the depth bar for every other module.
 * Each feature carries a full `detail`: overview, user story, UI fields,
 * behaviours, rules, states, backend contract, acceptance criteria and open
 * questions. Authored against VN-market standards (VietnamWorks / TopCV).
 */

export const jobManagement: BuildModule = {
  id: 'job-management',
  title: 'Job management',
  owner: 'Luong',
  requirements: [
    {
      label: 'Jobs are posted from Admin AND the Company site',
      text: 'Company users can now post jobs themselves (previously draft-only). One shared Job entity and one status lifecycle across all three surfaces.',
      table: {
        cols: ['Surface', 'Company field', 'Sees'],
        rows: [
          ['Admin', 'Selected via the Company API (company ID)', 'All jobs'],
          ['Company site', 'Fixed to the user’s own company', 'Own jobs only'],
          ['Jobseeker', '—', 'Homepage + search results + job detail'],
        ],
      },
      warn: 'No HQ approval gate — company posts go live directly, exactly like Admin posts.',
    },
    {
      label: 'What each surface may post FROM',
      text: 'Posting rights differ even though the Job entity is shared. Which products a surface may draw on comes from the product’s entitlementSource flag (Products & Packages) — never from the product name.',
      table: {
        cols: ['Surface', 'May post from', 'Rule'],
        rows: [
          ['Admin (HQ)', 'Any product — the Admin-only free tier, or any line on the company’s active POs', 'The free tier needs no PO and has NO limit: HQ can post it for any company at any time, with no preconditions.'],
          ['Company site', 'Only the products the company bought (active PO lines)', 'An employer can NEVER post a free job — the free tier is not offered on the Company site at all.'],
        ],
      },
      warn: 'A free job links to no PO, consumes no quota, is excluded from revenue reporting, cannot be upgraded to a paid tier later, and gets no premium placement slots (default listing only).',
    },
    {
      label: 'Job status lifecycle',
      table: {
        cols: ['Status', 'Means', 'Moves on when'],
        rows: [
          ['Draft', 'Not published', 'Publish is pressed'],
          ['Schedule', 'Will publish at a future time', 'Auto-publishes to Open at the chosen time'],
          ['Open', 'Live on the jobseeker site', 'Auto-moves to Closed at the deadline'],
          ['Closed', 'Post expired', '—'],
        ],
      },
      items: ['The Publish action offers “Post now” (→ Open) or “Schedule for later…” (→ Schedule, with a date/time picker).'],
    },
    {
      label: 'Exposure is a SEPARATE On / Off switch',
      text: 'Independent of status: an Open job can be hidden from jobseekers by turning Exposure Off, without changing its status.',
      warn: 'Only Open + Exposure On is publicly visible.',
    },
    {
      label: 'Editing an OPEN job is free — EXCEPT the job title after 72 hours (employer only)',
      text: 'Once a job is Open the EMPLOYER keeps editing it as much as they like; there is no re-approval and the status stays Open. The single exception is the JOB TITLE, which locks 72 hours after the job went live. HQ Admin is not restricted at all — it can edit any field of any posting at any time.',
      table: {
        cols: ['Field', 'Employer (Company site)', 'HQ Admin'],
        rows: [
          ['Job title', 'Editable for the first 72 HOURS after it went live; read-only afterwards. Typos must be fixed inside that window — after it, the posting keeps the title candidates applied to.', 'Always editable, no time limit. HQ correcting a bad posting is the point of the Admin screen; the change is audited.'],
          ['Everything else — description, requirements, benefits, salary, skills, locations, deadline, headcount, recipients…', 'Freely editable for the whole life of the posting. No limit, no re-approval; the job stays Open.', 'Same — freely editable.'],
        ],
      },
      items: [
        'THE WINDOW IS 72 HOURS, COUNTED IN HOURS — not 3 calendar days. A job published at 17:00 on Monday locks at 17:00 on Thursday, regardless of date boundaries. Store `publishedAt` as a timestamp and compare against it; do not truncate to a date, or a job posted late in the evening silently loses most of a day.',
        'THE CLOCK RUNS FROM WHEN THE JOB WENT OPEN (`publishedAt`), not from when the Draft was created and not from the last edit. Editing or refreshing the posting never restarts it. A Scheduled job starts its 72 hours when it auto-publishes, not when it was scheduled.',
        'WHY THE TITLE IS THE ONE LOCKED FIELD: it is the identity of the posting everywhere it has already travelled — search results, the applications already received, job alerts already emailed, and any external index. Renaming a live job on day 20 silently turns it into a different job, and every candidate who applied did so to a title that no longer exists.',
        'The employer form shows the remaining window rather than a bare disabled input — hours while it is short (“Còn 8 giờ để sửa tiêu đề”), then the locked reason (“Tiêu đề đã khoá — tin đã đăng hơn 72 giờ”). A greyed field with no explanation reads as a bug and generates a support ticket.',
        'Draft and Schedule are unaffected: the title is freely editable until the job actually goes live, because nothing has been shown to a candidate yet.',
        'To genuinely change the role, the employer closes this posting and creates a new one (Duplicate on the job detail copies it into a Draft) — a different job gets its own posting and its own applicant list.',
      ],
      warn: 'The lock is a COMPANY-SITE rule, enforced server-side on the employer’s own edit endpoint — not a UI-only disable, or it is bypassed by anyone posting the request directly. HQ Admin edits bypass it by design, and every title change (either surface) is audited with before → after.',
    },
    {
      label: 'Bilingual content, per-field language tab',
      text: 'VI / EN / KO tabs sit on the same row as the field, for job title, role & responsibility, skills & qualifications and benefits.',
      table: {
        cols: ['Language', 'Required?', 'Behaviour'],
        rows: [
          ['Vietnamese', 'Always required', 'The default AND the fallback'],
          ['English / Korean', 'Optional', 'If a translation is missing, the Vietnamese value is shown'],
        ],
      },
    },
    {
      label: 'Structured job fields',
      table: {
        cols: ['Field', 'Values'],
        rows: [
          ['Posting package', 'Free · Basic · Basic Plus · Distinction · Top Job — drives visibility / ranking (see Products & Packages)'],
          ['Job level', 'Intern/Student · Fresher/Entry · Experienced (non-manager) · Manager · Director and above'],
          ['Work type (job_type)', 'In office · Remote · Hybrid · Oversea — WHERE and HOW the work happens'],
          ['Contract type (contract_type)', 'Fulltime · Part-time · Fixed-term contract · Internship · Probation · Freelance · Seasonal — the EMPLOYMENT RELATIONSHIP'],
          ['Other', 'Experience range · skills · salary (from–to + currency)'],
        ],
      },
    },
    {
      label: 'WORK TYPE and CONTRACT TYPE are TWO fields — keep the client’s two tables',
      text: 'DECIDED: two lists, not one. Our earlier single “Job type” field (Full-time · Part-time · Internship · Online Jobs · Freelancer · Seasonal · Other) conflated two independent axes, and the client’s backend already models them correctly as `job_type` (4 values) and `contract_type` (7 values). Collapsing them would destroy information that already exists.',
      table: {
        cols: ['', 'Work type — `job_type`', 'Contract type — `contract_type`'],
        rows: [
          ['Answers', 'WHERE and HOW the work happens', 'What the EMPLOYMENT RELATIONSHIP is'],
          ['Values', 'in-office · remote · hybrid · oversea', 'fulltime · part-time · contract · internship · probation · freelance · seasonal'],
          ['Candidate side', '`desiredWorkTypes` — multi-select on the same 4 values', 'NOT collected — asking every candidate to serve a fulltime-dominated minority costs more than it returns.'],
          ['Collected at', 'Onboarding step 2, then editable in My CVs → Desired work condition', 'Nowhere on the jobseeker side. It is a SEARCH FILTER on the job list instead.'],
          ['Scored as', 'folded into Location + work type (17)', 'NOT scored — nothing to match against.'],
        ],
      },
      items: [
        'THEY COMBINE FREELY, which is the definition of two axes rather than one list: “Fulltime + Remote”, “Internship + In office”, “Freelance + Oversea” are all real postings. One field forces the employer to pick a side and lose the other half.',
        'THE FAILURE IS CONCRETE, not theoretical. A full-time remote developer role on a single list means the employer picks “Online Jobs” — and the posting no longer says it is full-time — or picks “Full-time”, and it no longer says it is remote. Either way a candidate filtering on the other one never sees the job, and nothing on screen shows what was lost.',
        '“OTHER” WAS THE TELL. A catch-all value in an enum means the enum does not fit the domain. With two clean axes nothing needs an escape hatch, and “Other” is dropped from both lists.',
        'PROBATION (Thử việc) is a genuinely Vietnamese contract type and our single list did not have it. That is a second reason to take the client’s tables rather than reconcile them to ours: their list was built for this market.',
        'THE LABEL NEEDS FIXING EVEN THOUGH THE COLUMN DOES NOT — `job_type` reads like “contract type” to anybody who has not seen the table, which is very likely how the two got merged in the first place. Keep the column name (no schema churn), but label it “Work type / Hình thức làm việc” everywhere a human sees it.',
        'MASTER-DATA QUALITY, worth fixing while the list is small: the codes mix conventions (`fulltime` vs `part-time`), `oversea` should be `overseas`, and the Vietnamese names for freelance / fulltime / part-time are still the English words — they need real VN labels (Toàn thời gian · Bán thời gian · Tự do) since these are what a candidate reads.',
      ],
    },
    {
      label: 'Job taxonomy is MASTER DATA, not free text',
      text: 'A two-level Job Category → Role (job title) list, maintained on Admin (System → Job categories & roles). The job form’s dropdowns and the jobseeker search filters both read this list, so adding a role is a data change, not a code change.',
      warn: 'A job “Role” (e.g. Software Developer) is a job TITLE — unrelated to the admin RBAC roles in Admin roles & operators.',
    },
    {
      label: 'BENEFITS are a picked LIST, not a paragraph',
      text: 'A benefit is a fixed TYPE (icon + bilingual label, from Master data → Benefits) plus a DESCRIPTION the company writes for that job. The type is what gives each benefit an icon on the jobseeker page, a translation, and — the reason this is worth doing at all — a SEARCH FILTER. A free-text welfare paragraph can never answer “show me jobs with a shuttle bus”; a typed list can.',
      table: {
        cols: ['', 'Type', 'Description'],
        rows: [
          ['Comes from', 'Master data → Benefits — the client’s `benefit` list, 11 fixed codes', 'Written per job by the employer'],
          ['Editable by the employer?', 'No — picked from the list', 'Yes, free text'],
          ['Gives you', 'Icon · vi/en/ko label · search filter · consistency across 500 companies', 'The specifics: amounts, days, routes, conditions'],
        ],
      },
      items: [
        'ELEVEN TYPES — THE CLIENT’S OWN `benefit` MASTER DATA, taken verbatim: insurance · health · bonus · salary-13th · allowance · paid-leave · training · laptop · remote-support · company-trip · stock-esop. The CODES are theirs and must not be renamed: they are the stored value and what the search filter joins on. Our earlier 12-type draft is superseded.',
        'WHAT WE ADD ON TOP OF THE CODE — an ICON and a suggested DESCRIPTION per type. A code alone cannot make a benefit read at a glance on a job card, and a blank description box gets skipped. Neither addition changes the stored data.',
        'THE WHOLE LIST FITS ONE SCREEN, so no accordion and no search box — those exist to cope with a list too long to show. An early draft of ours ran to 66 types across 9 groups, at which size an employer scrolls instead of choosing.',
        'A DESCRIPTION CARRIES THE DETAIL THE CODE CANNOT: one “Phụ cấp” covers ăn trưa / xăng xe / điện thoại / chuyên cần, which is why the list needs no separate code for each.',
        'THE DESCRIPTION IS RICH TEXT — bold, italic, bulleted and numbered lists. A benefit description is naturally a LIST (“15 ngày phép · nghỉ sinh nhật · company trip”); a plain textarea forces it into a run-on sentence, or into whatever dash the writer happens to type that day. Storing the list structure is what lets the jobseeker page render an actual list.',
        'WHATEVER THE EDITOR CAN EMIT, THE READER MUST RENDER. The jobseeker card and the company page both parse the same markup — the moment an editor can produce bullets and the reader prints a raw “•” or “**”, every description written as a list looks broken. Editor and renderer ship together, never one before the other.',
        'NO MAXIMUM per job. Each type can be picked once, so the list is self-limiting at the size of the taxonomy; a hard cap only ever blocked a benefit the employer genuinely offers. Ranking, not truncation, is what keeps a long list readable — selection order is display order, so the employer leads with their strongest benefit.',
        'Selection ORDER is display order on the jobseeker page, so an employer can lead with their strongest benefit.',
        'Each type carries a suggested description that is PREFILLED when it is picked. An employer given a blank box writes nothing or one dead word; given a sentence to edit, they edit it — and the edited version is always better than the empty one. This is the single biggest lever on benefit-content quality.',
        'THERE IS NO “KHÁC” CODE, and no free-text benefit name. The client’s list has no catch-all, so nothing can be typed as a benefit title — which is exactly what keeps every company’s benefits comparable and filterable. Anything unusual goes in the DESCRIPTION of the nearest type.',
        'Same picker on BOTH surfaces (HQ Admin job form and the Company site job form), so the two produce identical structured data.',
      ],
      warn: 'Do not keep the old free-text Benefits field alongside this. Two places to write welfare means every job eventually has two versions that disagree, and the search filter silently reads only one of them.',
    },
    {
      label: 'A job’s benefits START as a copy of the company set — then edited freely per job',
      text: 'The company page declares the default welfare set (see Account management → company page). A NEW job form opens with its benefits PREFILLED from that set — a copy, not a live link — and the editor (HQ or the employer) adds, removes, rewords and reorders freely for that posting. Two safety valves sit beside the picker: “↺ Reset to company default” and a read-only “View full company benefits” preview.',
      table: {
        cols: ['Moment', 'What happens', 'Rule'],
        rows: [
          ['Create job', 'Picker is prefilled with the company set, whole, in the company’s display order', 'A DEFAULT, not a restriction — the picker still offers all 11 types, and there is no cap, so nothing is ever truncated or greyed out'],
          ['Editing the job', 'Add / remove / reword / reorder freely — the full 11-type picker, including types the company never declared', 'Per-job curation is the point: a remote role drops “Trang bị laptop” in favour of “Hỗ trợ làm từ xa”, a night-shift role adds its allowance even though no company-level entry exists for it'],
          ['Reset', 'One click returns the job’s list to the current company default', 'REPLACES, never merges — confirm before discarding per-job edits'],
          ['Company set changes later', 'Existing jobs are untouched; new jobs prefill from the new set', 'An old job adopts the new set only by pressing Reset — a company-page edit must not silently undo per-job curation'],
        ],
      },
      items: [
        'THE COMPANY SET NEVER NARROWS THE PICKER. All 11 types stay selectable on every job, including ones the company page does not list — the company set only decides what is PREFILLED. Nothing in the grid is ever disabled, so it can never read as “you may only use the company’s benefits”.',
        'One taxonomy (the shared 11 codes) is what makes Reset and the preview possible — the two surfaces stay mutually convertible even when their content diverges.',
        'The prefill means the form is STILL not retyping: the employer starts from the company set and only touches what differs for the position.',
        'The jobseeker job page renders ONE benefits list — the job’s own. There is no separate read-only company block on the posting; the company page remains one click away for the full picture.',
      ],
      warn: 'Accepted trade-off: a job CAN drift from the company page (e.g. “15 ngày phép” vs “12 ngày phép”). That flexibility is deliberate — the Reset button and the preview are the guardrails, not a hard lock.',
    },
    {
      label: 'A WORKING LOCATION is a NAMED office, saved on the company',
      text: 'A location is not typed into the job form. The company keeps an OFFICE BOOK — each entry is Office name + City/Province + Office address — and a job picks up to 3 of them. The new part is the NAME: a location used to be city + address, and neither works as a label. A company with three sites in Hồ Chí Minh gets three identical-looking rows, and a full street address is too long to read inside a dropdown. “Trụ sở chính”, “Nhà máy Bình Dương” is what an HR user actually recognises.',
      table: {
        cols: ['Field', 'Required', 'Why it exists'],
        rows: [
          ['Office name', 'No · max 50', 'The label in every list, dropdown and job card. The only thing that separates two offices in the same province — strongly recommended, never enforced.'],
          ['City / Province', 'No · Master data enum', 'The filterable half — jobseeker search filters on province, never on the address string. The picker opens on a province rather than blank, so in practice it is always set.'],
          ['Office address', 'No · max 120', 'Street · building. Shown on the job detail and the company page; never parsed for search.'],
          ['Coordinates (lat / lng)', 'Derived on save', 'Geocoded from the address so the company page can render a map and a distance ("cách ga Cát Linh 600 m"). Nullable — a failed geocode never blocks saving, the map simply does not render.'],
        ],
      },
      items: [
        'SAVED ON THE COMPANY, NOT THE JOB. A company posts from the same two or three sites all year; retyping the address on every posting is exactly where “Q.1” / “Quận 1” / “District 1” duplicates come from. Create once, reuse afterwards — and when an office moves, ONE edit corrects every live job.',
        'The picker offers the saved offices plus a “＋ Create a new location” row that opens the create modal inline. An employer who is missing an office must not have to abandon a half-filled job form to go and add one.',
        'NONE OF THE THREE FIELDS IS REQUIRED — decided by the BA. The create modal shows no asterisks and blocks nothing; the only two refusals left are a completely EMPTY record (which would put a blank row in the office book permanently) and a DUPLICATE NAME. The consequence to accept: an office saved without a name is harder to tell apart in the picker, so the UI falls back to the address and then the province as its label. The name is advice, not a gate.',
        'THE NAME IS UNIQUE per company, checked in the modal, and the check only runs once a name has actually been typed — several unnamed offices are allowed, two called “Văn phòng” are not. A duplicate name defeats the entire reason the field exists.',
        'MAX 3 per job, and the SAME office cannot be picked twice on one job — blocked in the dropdown rather than caught on save, because a silent duplicate row reads as a UI glitch.',
        'ONLY City/Province is filterable. Search facets, the match score’s location component and the jobseeker Location filter all read the province enum — never the address string and never the coordinates.',
        'The address IS geocoded on save, but for DISPLAY only: it powers the map on the company page and a distance line, and it is re-run when the address changes. Geocoding is charged per save, not per page view, because the public page renders a static map image rather than loading a map SDK.',
        'Same field on BOTH surfaces (HQ Admin job form and the Company site job form) writing the same company-level record — otherwise HQ posting on a customer’s behalf silently creates a second, divergent office list.',
        'Deleting an office that is used by a live job must be BLOCKED (or soft-deleted and hidden from the picker). A hard delete leaves published jobs pointing at nothing.',
      ],
      warn: 'The old shape — `locations: jsonb` holding a city list — cannot express this and must not survive. A job needs a foreign key to a company location row; a JSON city list has no name, no id, and no way to be corrected in one place when an office moves.',
    },
    {
      label: 'SALARY CURRENCY (decided 2026-08-13) — VND and USD, and USD is a DISPLAY denomination',
      text: 'Both sides of the market may state salary in VND or USD. This is a marketing decision, not a payroll one: employment for work in Vietnam settles in VND regardless, and the number on a job ad is a market SIGNAL aimed at the audience that shops in that unit — “40–75 triệu” and “$1,700–3,200” describe the same job to two different readers.',
      table: {
        cols: ['Where', 'Field', 'Rule'],
        rows: [
          ['Job posting', '`salaryCurrency` enum VND · USD, default VND', 'NEW. Required in range mode; irrelevant when salaryType = negotiable.'],
          ['Candidate expected salary', '`expectedSalary { kind, currency, min, max }`', 'Already carried VND · USD — no data work, see Resume management.'],
          ['Master data', '`currency` list', 'CUT from 9 entries to 2. No “create currency” affordance on the job form.'],
        ],
      },
      items: [
        'THE BUSINESS ARGUMENT IN ONE LINE — the alternative to a USD field is not a VND field, it is an EMPTY one. An employer who thinks in USD and cannot say so selects “Thỏa thuận”, and we lose the salary data entirely on exactly the jobs where salary transparency drives the most applications. The same holds for the candidate: a senior IT candidate who cannot express “$3,000” leaves the field blank.',
        'WHY THE HIGH-VALUE SEGMENT — IT and foreign-invested employers are the high-ARPU buyers (CV unlocks, Top Job, Distinction), they advertise in USD today on ITviec / TopDev / VietnamWorks, and forcing VND reads as “local-only” to precisely the clients being pitched hardest.',
        'TWO CURRENCIES, THE LIST NEVER GROWS — a JPY, RUB or SGD salary is unfilterable, unrankable and unmaintainable here. Do NOT reuse the billing BC’s currency table: what you invoice a customer in has nothing to do with what a job pays.',
        'NEVER CONVERT FOR DISPLAY — show the figure that was written, in the currency it was written in. A converted salary is a number nobody stated, and it silently changes as the rate moves, so the same posting implies a different figure next month.',
        'THE SETTLEMENT LINE on a USD job: “Lương thỏa thuận và chi trả bằng VND theo tỷ giá tại thời điểm ký hợp đồng.” It is accurate, it sets expectations before the interview, and it answers the legal question before anyone asks it.',
        'FOR LEGAL TO CONFIRM, not for us to assert — Vietnam’s foreign-exchange rules restrict quoting and settling in foreign currency for domestic transactions. Agreeing a figure in USD and paying the VND equivalent is standard practice, especially for FDI employers and foreign nationals, and every major VN board quotes USD today. But “everyone does it” is a commercial observation, not a legal opinion: get the client’s counsel to confirm a public advertisement may quote USD before this ships.',
        'SORTING: “Thỏa thuận” stays unranked / last, unchanged. Cross-currency sorting has no defined order without a rate — sort WITHIN a currency, or sort on the requested currency and place the others after, never interleave raw numbers.',
      ],
      warn: 'THE FAILURE THIS PREVENTS — comparing raw numbers across currencies produces FALSE POSITIVES, not misses. A candidate asking $3,000/mo against a job whose maximum is 30,000,000 ₫ evaluates as `3000 ≤ 30000000` → “ranges overlap” → full salary marks, when the candidate is really asking ≈2.5× the job’s maximum. See Resume management → match weights for the cross-currency rule that closes this.',
    },
    {
      label: 'A SALARY BAND MAY BE ONE-SIDED — “Từ 15 triệu” is a legal posting',
      text: 'CANONICAL RULES live in Resume management → CV data & matching architecture → “★ SALARY — the one contract”, which now carries the shapes, the display strings, the validation and the sort rule. Repeated here only as the JOB-FORM behaviour, because the form is where the rule is enforced.',
      table: {
        cols: ['What the employer enters', 'Stored', 'Form behaviour'],
        rows: [
          ['Both bounds', 'salaryMin + salaryMax', 'Normal case. `max ≥ min` checked on save, within one currency.'],
          ['Minimum only', 'salaryMin, salaryMax NULL', 'Accepted. The To field carries a hint saying a blank To means “Từ …”.'],
          ['Maximum only', 'salaryMax, salaryMin NULL', 'Accepted. The From field says a blank From means “Lên đến …”.'],
          ['Neither', '— rejected on save', 'An empty band IS “Thỏa thuận”: the form makes the employer switch salaryType rather than saving an infinite band.'],
        ],
      },
      items: [
        'THE READ SIDE NEEDS NO NEW BRANCH — the canonical comparison is already `band.from ≤ figure ≤ band.to` with an unset from meaning 0 and an unset to meaning +∞, so the job-search salary filter and the match score are unchanged.',
        'THE FORM MUST SHOW THE OPTIONALITY, not just permit it. Two empty number boxes under a required label read as “both required”; the hint on each bound is what turns a rule nobody can see into one an employer can use.',
      ],
      warn: 'Do NOT restate the display strings or the sort rule here. They are specified once in the canonical contract — a salary rule written in two modules is exactly the scatter that block was created to end, and it is how the candidate form once came to take one number while its own requirement said “range”.',
    },
    {
      label: 'JOB SKILLS — the employer half of the match',
      text: 'A job’s skills and a CV’s skills are the SAME master rows seen from two sides — that identity is the entire reason matching works, and it only holds because neither side can type free text. The taxonomy rules (master data, aliases, the request-a-skill loop, curation) are shared and live in Resume management → SKILLS on the CV; this block covers only what is specific to the JOB side.',
      table: {
        cols: ['', 'CV skills', 'Job skills'],
        rows: [
          ['Entity', '`CvSkill` — cvId · skillId', '`JobSkill` — jobId · skillId'],
          ['Cap', '**none** — uncapped (2026-09-02)', '**10** per job'],
          ['Written by', 'the candidate', 'the employer (Admin or Company site)'],
          ['How they are added', 'autocomplete · role suggestions · AI extraction from an uploaded PDF', 'autocomplete only'],
          ['What they do', 'make the candidate findable', 'rank the candidate pool'],
        ],
      },
      items: [
        'NEVER `text[]` — a free-text job skill cannot join to a CV skill, and the failure is SILENT: matching returns nothing and reads as a ranking bug rather than a data bug. Autocomplete against the taxonomy is the only input path on the job form.',
        'ONLY THE JOB SIDE IS CAPPED, and the asymmetry is the point. A job’s list is a REQUIREMENT SET — it has to stay tight to mean anything, and 10 is already twice the 4–8 a real role differentiates on. A CV’s list is a DESCRIPTION of a person; capping it caps what someone may say about themselves, and an uploaded PDF can carry more than any number we pick. So the CV side is UNCAPPED (2026-09-02) and its abuse case is handled inside the score instead — see Resume management → SKILLS on the CV.',
        'YES, CAP BOTH SIDES — unlimited is wrong on both, but for OPPOSITE reasons, and that asymmetry is what sets the numbers. On the JOB side the cap USED to be mostly self-enforcing, because the old ratio meant more skills lowered everyone’s score. The score now counts matched skills and caps the count at 4, so padding a job neither deflates nor helps — past about 4 differentiating skills the extra entries change nobody’s score at all. That makes the cap of 10 pure input hygiene, and it kills the paid-slot idea outright: there is nothing left to sell, because the points stop at 4. On the CV side more skills is strictly BETTER — the candidate’s own list never enters the denominator, so a 50-skill CV weakly dominates a 10-skill one and the only thing standing between us and skill spam is the cap itself. The CV cap is the load-bearing one: job 10, CV 20.',
        'WHY 10 ON THE JOB SIDE — a real job has 4–8 genuinely differentiating requirements, so 10 is headroom rather than a squeeze, and it sits comfortably above the 4 the score actually reads. Deliberately generous: a cap that bites in normal use generates support tickets, and a cap that never bites in normal use only ever stops abuse.',
        'MEASURE BEFORE CHANGING THE NUMBER — track the distribution of skills-per-job, and skills-per-CV against the soft 25 threshold on the CV side. If a mass of jobs sit exactly AT 10 the cap has become a target and the honest fix is lowering it, not raising it.',
        'SKILL SLOTS ARE NOT SELLABLE, and after 2026-09-02 the reason is arithmetic rather than judgement. The skills component is **1 point per matched skill, capped at 4** (weights v4, 2026-09-19; it was 5 per skill capped at 20 from 2026-09-02) — four matched skills is full marks. An employer who buys the right to list 25 skills instead of 10 gains NOTHING: no candidate can score above the cap, and the extra entries are the universal ones (Excel, Word, Teamwork) that almost everyone holds, so they lift the bottom of the shortlist toward the middle and make it sort worse. There is no version of this that is worth money to a customer, and selling it would be selling a downgrade.',
        'AND THE RANKING GETS NOISIER, not just lower. Skills past the first handful are the universal ones — Excel, Word, Teamwork, communication — which almost every candidate has. They lift the numerator by roughly the same amount for everybody, so they add no discrimination at all: pure noise bought at a premium. Beyond about 8 skills an employer is no longer describing a role, they are describing a team.',
        'WHAT WAS ADOPTED IS A **BOUNDED** COUNT, AND THE BOUND IS THE WHOLE POINT. A count with no ceiling would make more skills always better, let a job with 30 skills outrank every well-specified posting in every candidate’s feed, and make scores incomparable between postings — that version stays rejected. Capping the count at 4 keeps the honest incentive (describe the role properly, up to about 8) while removing the perverse one the ratio created (describe it as thinly as possible, so the denominator stays small). See Resume management → MATCH SCORE for the defect this fixed and the worked numbers.',
        'WHAT TO SELL INSTEAD, since none of this leaves a revenue hole: the catalogue already monetises the things where more genuinely IS more — number and duration of postings, refresh and bump, placement and banner visibility, CV-search unlock credits, recruiter seats. Every one of those grows reach without touching match quality. Skill count is the one lever where the customer pays to make their own result worse.',
        'IF THE COMMERCIAL SIDE WILL NOT LET GO, sell PRECISION rather than QUANTITY — a paid tier that lets an employer mark up to 3 skills as MUST-HAVE, weighted ×3 in the ratio. It sharpens the shortlist instead of blurring it, it is a genuine product difference worth paying for, and it is defensible in a support call. Note it reopens the must-have / nice-to-have split that Phase-1 deliberately parked, so it is a Phase-2 conversation, not a quiet config change.',
        'SKILLS RANK, THEY NEVER EXCLUDE — a flat list where every entry filtered would narrow the pool to nothing by the fourth or fifth pick. Ranking reads skill overlap plus the profile fields (total years, level, location).',
        'THE LIVE POOL LINE — “≈ 224 candidates have all of these”, shown under the field so an employer sees how rare their combination is BEFORE publishing. Informational, never a gate.',
        'DO NOT SHIP THE POOL FORMULA — the prototype multiplies per-skill selectivity rates against a base pool, which assumes skills are INDEPENDENT — they are not: React and TypeScript co-occur heavily, so the product understates the true count, and the error compounds with every skill added. Production must COUNT THE INDEX, not multiply rates.',
        'NO must-have / nice-to-have SPLIT — Phase-1 is one flat list, no per-skill weight, no required flag. This was discussed and parked, then lost when an earlier warn block was removed; recording it here so it is a decision rather than an omission. Revisit when ranking quality is measurable: a required flag that EXCLUDES contradicts the rule above, so any Phase-2 version must weight, not filter.',
        'SUGGESTIONS, keyed on the job’s own ROLE — under the field: “Common for Software Developer · essential first” with one-tap chips. Read from the SAME `occupation_skill` map the candidate side uses; the only difference is which end it is entered from — the JOB keys on its own `job_role` and needs nothing else, while the CANDIDATE side reads their work experience first and falls back to their desired role (see Resume management → Skills). A job has no history to read, so there is no experience source here and no fallback chain. No new table, no demand data.',
        'THE ROLE SUGGESTS, IT NEVER RESTRICTS — this is the distinction to hold. `job_role` decides which 6 skills appear without typing; the autocomplete still reaches EVERY row in the master list. Restricting a job to its role’s skills would break real postings on day one: a Software Developer job at a Japanese outsourcer needs Japanese, at a studio needs Figma, at an ERP shop needs SAP. And `occupation_skill` currently holds ~4 skills per role, so a restriction would make most jobs unpostable. Same rule on the candidate side — desired role drives suggestions, never permission.',
        'MULTIPLE ROLES UNION their suggestions — the job form accepts more than one role, so a job tagged “Software Developer + DevOps Engineer” draws from both maps, de-duplicated. A skill that is ESSENTIAL for ANY of the roles counts as essential. Matches the candidate-side rule for someone with several desired roles; reading only the first role would silently drop half the advice.',
        'ESSENTIAL BEFORE OPTIONAL, and the ordering IS the advice — `occupation_skill` already carries that flag, so “Git and TypeScript before Kubernetes” costs nothing to compute. Essentials render solid, optionals dashed, so the hierarchy survives even when an employer only skims. Excludes what is already on the job; capped at 6; hidden once the job hits 10 skills.',
        'NEVER AUTO-ADD a suggestion. A skill the employer did not choose silently changes who the job ranks, and they would have no reason to look for the cause. One tap each, always.',
        'WHY THIS MATTERS MORE ON THE JOB SIDE — a candidate who omits a skill loses one match. An employer who omits one mis-ranks their whole shortlist, and the pool line makes over-picking visible while nothing at all warned them about under-picking. Suggestions are the counterweight.',
        'NEEDS A COMMERCIAL DECISION, not an engineering one — the position above is a recommendation and the client owns the call. Take it to them with the arithmetic, not the principle: “the customer who buys 18 skills sees their best candidate at 79% where the customer who bought 6 sees the SAME candidate at 94%” is an argument a sales lead can act on. The absolute totals move with the other eight signals; the 15-point gap does not, because widening the skill list is the only thing that changed. “Do not monetise match quality” is not.',
        'NOT the rich-text field — the job form also has a free-text “Your skills & qualifications” block, and the two must never be confused. That one is bilingual prose a human reads and nothing indexes it; JobSkill rows are what matching actually uses.',
      ],
    },
    {
      label: 'WHICH FIELDS THE KEYWORD MATCHES — ranked, not equal',
      text: 'The keyword is matched against FIVE fields, and their weights differ. The order below is the specification: a hit in a higher row outranks a hit in a lower one, so the same word found in a title beats the same word found in a paragraph.',
      table: {
        cols: ['#', 'Field', 'Why it sits there'],
        rows: [
          ['1', 'Job title (vi + en)', 'What the candidate is actually looking for. Typing “kế toán” must put the posting NAMED “Kế toán tổng hợp” at the top.'],
          ['2', 'Skills — JobSkill rows', 'Canonical names from Master data, which is what lets “nodejs” resolve to Node.js. NOT the free-text “Your skills & qualifications” block — that prose counts only at body weight.'],
          ['3', 'Job role / category label', 'Carries the broad queries: “IT”, “marketing”.'],
          ['4', 'Company display name', 'Typing “FPT” has to return FPT’s jobs.'],
          ['5', 'Prose body — description · requirements · benefit descriptions', 'LOWEST, deliberately. A long JD that repeats “kế toán” five times must never outrank a posting titled “Kế toán tổng hợp”; equal weighting turns search into a reward for writing at length instead of writing accurately.'],
        ],
      },
      warn: 'Nothing outside these five is keyword-matchable. Province, work type, contract type, level, experience, salary and tier are FILTERS — typing “Hà Nội” in the keyword box hits it through the title or body if those words appear, it does not switch on the province facet. See the next block for the fields that must never be indexed at all.',
    },
    {
      label: 'FILTER-ONLY and NEVER-INDEXED fields, and when a job leaves the index',
      text: 'The other two buckets. A field sits in exactly one of the three — listing everything in one flat “indexed fields” line is how province ids end up keyword-matchable, a mistake nothing on screen would reveal.',
      table: {
        cols: ['Bucket', 'Fields', 'Rule'],
        rows: [
          ['FILTER-ONLY (never touched by the keyword)', 'Province · work type · contract type · level · experience range · salary min/max + currency · posting tier · publishedAt / expiresAt / lastRefreshedAt', 'These are facets, not text. Narrowing by province is done by ticking the facet, never by typing the province name.'],
          ['NEVER INDEXED', 'Internal notes (HQ only) · contact person · application recipient emails · linked PO / product / entitlement · applicant data', 'A safety rule, not an optimisation. Internal notes can hold negotiation context, and a searchable recipient mailbox publishes an internal address to the whole internet.'],
        ],
      },
      items: [
        'ONE ANALYSER FOR THE WHOLE PLATFORM — the one already decided for skill typeahead: lower-casing → ASCII folding (“ke toan” finds Kế toán) → punctuation stripping (“nodejs” finds Node.js), ranked exact → prefix → contains. Never a second analyser for search, or “ke toan” works in one box and fails in the other.',
        'BILINGUAL BY DEFAULT: a query matches title.vi OR title.en. The candidate is never asked to pick a language first.',
        'MULTI-WORD QUERIES AND their terms by default, relaxing to OR only when the result set is empty — and the relaxation is disclosed, like every other one.',
        'SKILLS MEANS JobSkill ROWS, not the free-text “Your skills & qualifications” block. That prose counts only at body weight; the canonical rows are what make “nodejs” resolve to Node.js.',
        'A JOB LEAVES THE INDEX SYNCHRONOUSLY when it closes, expires, or has Exposure turned Off — not on a nightly sweep. This mirrors the rule already decided for CVs (“Hidden takes effect on the search index synchronously”); the same reasoning applies in the other direction, and the expensive failure is a candidate applying to a posting that is already closed.',
        'RECOMMENDATION — a dedicated search index (Meilisearch / Typesense) for Phase-1, and the reason is not speed. Two requirements are already decided elsewhere and both are awkward in SQL: Vietnamese ASCII folding with typo tolerance, and FACET COUNTS shown live beside each filter. Postgres can fold with `unaccent` + GIN, but multi-dimension facet counts is where it gets expensive and fiddly. If the client prefers to stay on SQL in Phase-1 the cost is concrete and must be stated up front: drop the counts next to the facets.',
      ],
    },
    {
      label: 'JOB DISCOVERY \u2014 the name for every page that gets a candidate TO a job list',
      text:
        '\u201cJob discovery\u201d (VI: Kh\u00e1m ph\u00e1 vi\u1ec7c l\u00e0m) is the internal name for the family of jobseeker pages whose job is to deliver a job list \u2014 as opposed to the search box that queries one, or the job detail at the end of one. It is a SPEC word, not a label: the menu a jobseeker reads says \u201cVi\u1ec7c l\u00e0m / Jobs\u201d.',
      table: {
        cols: ['Page', 'What it is', 'Saramin KR equivalent'],
        rows: [
          ['Jobs by location', 'The job list, faceted by province / district', '\uc9c0\uc5ed\ubcc4'],
          ['Jobs by job category', 'The job list, faceted by the job-category taxonomy', '\uc9c1\uc885\ubcc4'],
          ['Search result', 'The job list from a keyword query \u2014 already specced as \u201cJob list (Search result)\u201d', '\u2014'],
          ['Recommended jobs', 'Matched to the signed-in jobseeker\u2019s profile \u2014 already specced', '\ucd94\ucc9c'],
          ['Relevant jobs', 'Matched to another job \u2014 already specced', '\u2014'],
          ['HOT100', 'A RANKING, not a filter \u2014 posting tier picks the 100, candidate interest orders them. Recomputed nightly; see the HOT100 requirement.', 'HOT100'],
          ['Zone', 'A branded campaign landing page, banner + copy + two job lists', '\ucc44\uc6a9\uad00'],
          ['Collection', 'A curated saved set of jobs published under a slug', '\ud050\ub808\uc774\uc158'],
          ['Jobs for foreign nationals', 'The job list, filtered to visa-friendly postings', '\uc678\uad6d\uc778 \ucc44\uc6a9'],
          ['Staffing agencies', 'A directory of COMPANIES, not jobs \u2014 the odd member', '\ud30c\uacac\uc5c5\uccb4'],
        ],
      },
      items: [
        'THE TEST for whether a new page joins this family: does it hand the candidate a job list? That is the only thing the name has to settle, and it settles it without a meeting.',
        'THE FACETED ROWS ARE ONE PAGE, NOT MANY. Location, category and \u201cforeign nationals\u201d are the same list with a filter pre-applied and a different entry point. Specifying them as separate screens is how three copies of one search end up maintained apart.',
        'TWO OF THESE ARE ALREADY BUILT and must not be re-invented under a new name: a ZONE is svn-be\u2019s `zone` (public `/khu-tuyen-dung/{slug}`) and a COLLECTION is `job_collection` (public `/bo-suu-tap/{slug}`). A zone does not own its lists \u2014 it points at collections.',
        'SARAMIN KR\u2019s \uc5ed\uc138\uad8c\ubcc4 (jobs by subway station) is deliberately NOT on this list. It rests on a dense metro network; HCMC has one line.',
        'GOOGLE TRANSLATE RENDERS \ucc44\uc6a9\uad00 AS \u201cRecruitment Center\u201d, which is wrong and has already caused confusion \u2014 it is a campaign page, not a place. Use Zone.',
      ],
      warn: 'Do not name this family after the navigation widget (\u201cmega menu pages\u201d) or after one of its own members (\u201cjob collection pages\u201d). The first is false the moment the nav becomes a mobile drawer; the second overloads `job_collection`, which already means one specific thing in the database.',
    },
  ],
  features: [
    /* ONE requirement for both surfaces. HQ and the employer write the SAME Job
       entity through the same form: identical fields, identical publish rules, no
       approval gate on either side. What differs is scope (whose company) and
       quota (who pays), and that fits in one table — where it stays honest. Two
       requirements for one form is how the field list drifts apart. */
    {
      name: 'Create job',
      site: 'AdminCompanies',
      scope: ['BE', 'FE', 'UI'],
      ready: true,
      notes: "Company user can't post job today (draft only); SVN wants company users to post by themselves.",
      mockup: 'admin-job-create',
      mockups: ['co-create-job'],
      detail: {
        description:
          'The job create / edit form, written by BOTH HQ and the employer against the same Job entity. HQ staff can post on behalf of any company (data-entry / concierge posting); a company HR user posts for their own company — the key new capability against today, where a company can only save a draft. Publishing goes straight to Open (or Schedule) on both surfaces: there is no approval gate anywhere.',
        userStory:
          'As an HQ operator I want to create or edit a job for any company so that we can onboard postings on behalf of clients and fix bad data — and as a company HR user I want to post my own job and see it go live immediately, so that I do not have to wait for HQ.',
        requirements: [
          {
            label: 'How a job gets created — two doors, one entity, one lifecycle',
            text: 'Drawn for the client (15/09/2026). Admin (HQ) posts on a company’s behalf from the Free tier or from a PO line; the employer posts from the products the company holds. The form and the lifecycle are shared — only WHAT MAY BE POSTED FROM and WHO MAY PUBLISH differ. Every box is a rule already on this page; the drawing adds none.',
            diagram: 'job-create',
          },
          {
            label: 'Employer: what the form allows in each situation — Verified is the only gate that stops a draft',
            text: 'ADDED 15/09/2026 after the client review surfaced a case the spec had only implied: a verified company with NO official invoice yet can still create a job. The form opens, there is no tier to choose, the Free tier is not offered (it is Admin-only), Publish is off — and Save draft works. Nothing is spent, nothing is approved, and the draft waits for a product.',
            table: {
              cols: ['Situation', 'Tier picker', 'Save draft', 'Publish', 'The form says'],
              rows: [
                ['Company NOT verified', 'hidden', '**Not shown**', '**Not shown**', '“Công ty chưa được xác minh — chưa đăng tin được, kể cả bản nháp” + link to Company information (upload the ERC)'],
                ['Verified · **no product yet** — no official invoice issued, nothing provisioned', 'empty — no tier to choose, and **no Free tier**', '**On**', '**Off**', '“Chưa có sản phẩm đăng tin — lưu nháp trước, mua gói để đăng” + link to request a quotation / Product usage'],
                ['Verified · holds a product · slots left', 'the held tiers, remaining quota beside each', 'On', '**On** — Post now / Schedule, spends exactly 1 slot', 'remaining quota next to the picker (“using 1 of 5 posts”)'],
                ['Verified · holds a product · 0 slots left', 'the held tiers, all at 0', 'On', '**Off**', '“Hết lượt đăng của gói này” + deep link to buy'],
              ],
            },
            items: [
              'The two Publish-off rows are ONE form state, not two: “nothing to publish from”. The draft is kept unchanged; when Accounting issues the invoice (or the company buys again) the employer reopens the draft, picks the tier and publishes. No re-entry, no approval.',
              'Why the employer never sees the Free tier: its entitlementSource is Always available — Admin-only by definition (“What each surface may post FROM”). Offering it here would let any verified company post for free, the one thing the product model forbids.',
              'Why a draft needs no invoice: a draft is text in a table — it consumes nothing and nobody can see it. Blocking it would only stop the employer from preparing the posting while Accounting works, the exact wait the invoice-first rule was never meant to create.',
              'Admin is unaffected by every row here: HQ picks the Free tier or a PO line and may publish past the company’s remaining slots (concierge override, audited).',
            ],
          },
          {
            label: 'Card artwork — the placement decides which frames, one set fills them all',
            text: 'DECIDED 06/11/2026, extended 07/11. The paid bands print the SAME photograph several ways — landscape on the card at rest, portrait on the card expanded by hover, circle on the round-thumbnail band. The form asks for ONE artwork set rather than N pictures, asks only for the frames THIS posting will actually render, and in the normal case asks for nothing at all: picking Industry fills them before anyone opens a picker. Full structure: Banners & pop-ups → Image gallery.',
            table: {
              cols: ['State', 'How it got there', 'What the form shows', 'If Industry changes afterwards'],
              rows: [
                ['**auto**', 'Industry was set and the slots were untouched — the system took the **best-ranked set for that industry**: deepest match first, ties to the least-used. Which frames it carries does NOT enter into the choice.', '**No badge**, when that set carries every frame this product prints. Only control is “Đổi ảnh…”', '**Re-resolves silently.** Nobody chose, so nothing is overwritten.'],
                ['**manual**', 'The operator picked a whole set in the picker', '“Chọn tay — cụm «…»”, plus “↺ Về ảnh tự điền”', '**Left alone**, and a warning says the artwork no longer follows the industry. An automatic swap would undo a decision silently.'],
                ['**mixed**', 'The operator used “Chọn riêng khung này” on one or more slots — the only way a job ends up with frames from several sets, since the automatic fill never combines', '“Ghép từ N cụm”', 'Left alone, same warning as manual.'],
                ['**auto · thiếu khung**', 'The set the industry rule chose does not carry every frame this product prints (or, in an empty library, nothing matched at all). The rule does NOT reach past it for a fuller set — see the rules below.', '“⚠ Cụm «…» không có khung <tròn> — chọn tay trước khi đăng”, and that frame alone stays dashed. It BLOCKS Post.', 'Re-resolves on the next industry change. Note the state is per PRODUCT as well as per industry: the same industry can be short a frame for Top Job and complete for Basic Plus.'],
              ],
            },
            items: [
              'THE DEFAULT PATH IS ZERO CLICKS. Industry is set in Job information, which is why Card artwork sits AFTER it in the form: put the picture step earlier and the operator is asked to choose before the system knows which pictures suit the job.',
              'THE SECTION CARRIES NO EXPLANATORY TEXT — DECIDED 07/11/2026. It prints the frames, “Đổi ảnh…”, “Chọn riêng khung này” under each frame, and — only when a required frame is still empty — one amber line saying the posting will be blocked at Post. Everything that used to sit beside it is in this spec instead: the pixel size under each frame, the band each frame prints on, how many sets reach this industry, that the deepest match wins, that the job stores three asset ids. A job form is worked through dozens of times a day by someone who already knows the rules; the paragraph they have skipped a hundred times is what trains them to skip the one line that is a warning.',
              'A BADGE MARKS A DEVIATION, NEVER THE DEFAULT. **auto** shows nothing at all; **manual**, **mixed** and **empty** are badged. Silence therefore reads as “the system filled this”, and anything on screen means a human stepped in or nothing could be filled — the two cases worth a glance. Announcing the automatic fill on every posting made it compete with the three states that actually need attention.',
              'THE FRAMES ARE NOT CAPTIONED. A wide strip, a tall tower and a circle are told apart by looking at them, so “Ngang · 596 × 258” under the box labels a thing that is already obvious while putting a build constant in front of an operator who cannot act on it. The sizes are a Dev fact and live in **Banners & pop-ups → Image gallery** (the renditions table) and in the field list below.',
              'THE CHANGE PATH IS ONE CLICK. “Đổi ảnh…” opens a SET-FIRST picker — each CARD is a whole set drawn as the frames this posting needs, and the button says “Dùng cả cụm”. Tabs: Gợi ý theo ngành (the default — sets carrying this industry, plus the neutral “Mọi ngành” ones) · Tất cả cụm · Ảnh của công ty · Tải lên.',
              'THE PICKER IS A GRID, THREE CARDS PER ROW — not a list. Choosing a picture is a visual comparison, and a one-set-per-row list shows three candidates per screen while spending most of the width on empty space beside them. A grid turns "scroll and squint" into "look and click", which is the whole reason a human opens this dialog instead of taking the automatic fill.',
              'EACH CARD DRAWS ONLY THE FRAMES THIS POSTING NEEDS, and in slot mode only the frame being replaced. Showing a portrait the package never prints invites the operator to judge a set on something that will not be rendered.',
              'MIXING IS POSSIBLE BUT DELIBERATE. “Chọn riêng khung này” under a slot opens the same picker filtered to that rendition and changes only it. It is the exception — three frames from three different scenes make the hover card look like it jumped to a different posting — so it costs one extra click instead of shaping the default.',
              'ROTATION IS PART OF THE RULE, NOT A REFINEMENT. The resolver takes the LEAST-USED covering set, not the first match. First-match puts one photograph on every card of an industry; the homepage then looks like a template, which is worse than the placement not being sold.',
              'INDUSTRY DECIDES ALONE — DECIDED 10/11/2026, after a coverage-first draft was rejected. The automatic fill is the FIRST row of the ranking and nothing else: deepest real match, then least-used, neutral last. Which frames the set carries is not part of the choice, is not a tie-break, and is not a reason to look at the next row.',
              'SO A SET MISSING A FRAME STILL WINS, and the frame stays EMPTY — the resolver does NOT reach one rung up for a fuller set, and does NOT borrow the missing frame from another set. The job then has a hole that blocks Post until the operator fills it from the picker. Dev note: this is the whole of the rule — there is no second pass.',
              'THAT TRADE WAS MADE ON PURPOSE. Coverage-first reads better in the abstract, but every neutral “Mọi ngành” set in a healthy library carries all three frames, so ranking coverage first would let a gradient beat a real photograph OF THIS INDUSTRY that happened to be missing one crop — on the card at rest, the frame almost every visitor sees. A named hole one click from being filled is the cheaper failure.',
              'THE HOLE IS THEREFORE BADGED, though nobody deviated: “⚠ Cụm «…» không có khung <tròn> — chọn tay trước khi đăng”, naming the frame, beside the frames. This is the one exception to “a badge marks a deviation”, and it exists because the alternative is an operator who first hears about it at the Post button and has to work out which frame is at fault.',
              'A MISSING FRAME IS ALSO A GALLERY SIGNAL. If an industry’s best set is repeatedly short the same frame, the fix is in Image gallery — crop that frame into the set — not in the job form. The badge names the set, so the operator knows exactly which one to go and finish.',
              'WHICH RENDITIONS ARE REQUIRED COMES FROM THE PACKAGE: a package that never prints a circle must not block Post over a missing circle. The right-rail checklist shows ONE “Card artwork” line, resolved against the placements the chosen product actually feeds — replacing today’s flat “Card photo (at rest)” row.',
              'THE FORM ASKS FOR THE NEEDED SHAPES AND NOTHING ELSE. `need` is the union of the shapes printed by the placements the chosen product feeds (Placement.shapes → Products & Packages · Placements registry). Changing the product changes which frames the section shows — a Basic Plus posting that only ever renders a round thumbnail is asked for a circle, not for three frames it will never use.',
              'A PRODUCT THAT PRINTS NO PICTURE GETS NO SECTION — not an empty one. An empty artwork block on a Basic posting reads as “you forgot something” about a card that will never render a frame, and an operator who believes it goes looking for an upload that does not exist. The block is replaced by one line saying the current package prints no frames and that changing package brings it back.',
              'COMPLETENESS IS A QUESTION ABOUT A SET **AND** A PLACEMENT, not a property of the set alone. A set holding ngang + tròn is complete for a product that prints only those two, and incomplete for one that also prints dọc. The picker therefore filters on `covers(set, need)` rather than on the set being full.',
              'THE JOB STORES THREE ASSET IDS, never the set id. Re-cropping, replacing or archiving a set in the library must not repaint a posting that is already running; `appliedSetId` is kept alongside for display only, and is null once the artwork is mixed.',
              'Employer uploads stay on the job and on that company’s own private sets — never promoted into the shared library, because we hold no right to redistribute their photo to another company. Their real workplace photo still outranks stock when they supply one.',
            ],
          },
          {
            label: 'Which frames a posting is asked for — the placement decides, not the form',
            text: 'ADDED 07/11/2026. A posting does not always need three pictures. The frames it is asked for are the UNION of the shapes printed by the placements its product feeds — and for a product that feeds none, the section does not appear at all.',
            table: {
              cols: ['Product', 'Placements it feeds', 'Frames asked for'],
              rows: [
                ['**Tin Free**', 'none with artwork', '**none** — the section is not rendered'],
                ['**Tin Basic**', 'Công việc mới', '**none**'],
                ['**Tin Basic Plus**', 'Highlight Companies · Highlight Jobs', '**tròn** only'],
                ['**Tin Distinction**', 'Popular Jobs · Jobs Tailored For You · Highlight Jobs', '**ngang · tròn**'],
                ['**Tin Top Job**', 'Công việc Hot · Popular Jobs · Tailored · Highlight Jobs', '**ngang · dọc · tròn**'],
              ],
            },
            items: [
              'THE SHAPES LIVE ON THE PLACEMENT ROW (`Placement.shapes`), and the product names the placements it feeds (`Product.feeds`). Neither lives in the job form. The registry is already the one place that knows what the site prints; a second list in the form is a second thing to forget when a band changes.',
              'THIS FIXES A REAL DEFECT in the first cut: every posting was asked for all three and the resolver only ever offered COMPLETE sets. A Basic Plus job that renders nothing but a round thumbnail was being refused a set that had ngang and tròn but no dọc — over a frame nobody would ever see. "Complete" is not a property of a set on its own; it is a question about a set AND a placement.',
              'SO THE RESOLVER TAKES THE REQUIRED SHAPES: `GET /artwork/default?industry=<node>&shapes=landscape,circle` returns the best-ranked set that carries THOSE shapes. Ranking is unchanged (ancestor tier, then depth, then least-used).',
              'A PRODUCT THAT PRINTS NOTHING GETS NO SECTION, not an empty one. An empty artwork block on a Basic posting reads as "you forgot something" about a posting that will never render a frame; the form says so in one line instead.',
              'CHANGING THE PRODUCT RE-RESOLVES THE FRAME LIST. Going Top Job → Basic Plus drops the two frames that are no longer printed; going back asks for them again. Artwork the operator picked by hand is kept for the frames that survive.',
              'This supersedes the earlier line "which renditions are required comes from the package" — same intent, but the package was never the thing that knew. The placement is.',
            ],
            warn: 'The placement → shapes mapping in the mockup is READ OFF the KR cards and the Products deck and still needs confirming row by row with the client. Which bands print a circle, and whether Jobs Tailored For You prints a landscape at all, are the two least certain rows. SRM-1409 and SRM-1408 both carried the old "đủ 3 format" rule and were amended on 07/11/2026 to match this block.',
          },
          {
            label: 'Which artwork sets a job can reach — the industry chain',
            text: 'ADDED 06/11/2026, once image sets became taggable at any of the three industry levels. The job holds ONE industry node, at any level; a set holds SEVERAL, at any level. They do not meet by equality — they meet on the ANCESTOR CHAIN, and the resolver returns a tier rather than a yes/no.',
            table: {
              cols: ['Tier', 'Relationship', 'Example — job is “Logistics › Freight & transport › Road freight”', 'Rank'],
              rows: [
                ['**0 · ancestor**', 'the set is tagged at the job’s own node, or above it', 'a set tagged *Road freight* (depth 3), *Freight & transport* (2) or *Logistics* (1)', 'best, and DEEPER WINS — the specialty set beats the group one'],
                ['**1 · descendant**', 'the set is tagged BELOW the job’s node', 'job says *Logistics*, set says *Road freight*', 'after every ancestor match — it is a guess about a job that did not commit'],
                ['**2 · neutral**', '`anyIndustry`', 'a skyline, a team portrait', 'last resort; never counted as coverage'],
              ],
            },
            items: [
              'ORDER IS (tier ASC, matched depth DESC, usage ASC, random). Read plainly: take the most specific real match; among equally specific ones take the least-used; break the tie randomly.',
              'TIER 0 IS THE DIRECTION THAT MUST ALWAYS WORK. Tagging one photograph at group level is how a library of twenty-five sets covers a taxonomy of sixty nodes — without it, every specialty would need its own photo and the seed set becomes unaffordable.',
              'DEEPER-WINS IS WHAT MAKES THE SPECIALTY TAG WORTH ANYTHING. If a group-tagged set could outrank a specialty-tagged one, nobody would ever tag at level 3 and the whole tree collapses back to twelve flat values.',
              'TIER 1 EXISTS SO A VAGUE JOB STILL GETS A PICTURE: a job tagged only “Logistics” would otherwise see nothing but neutral sets, which is a worse card than a warehouse photo that is one branch too specific.',
              'THE PICKER PRINTS THE TIER on every suggested row — “Khớp chuyên ngành”, “Khớp ngành”, “Khớp nhóm”, “Ngành con”, “Mọi ngành”. A ranked list nobody can check is just an order, and the first question an operator asks is “why is that one first?”.',
              'The job form’s own industry field is UNCHANGED: the shared 3-level picker, limit 1. Nothing here asks the employer to think about artwork when choosing their sector.',
            ],
          },
        ],
        uiFields: [
          {
            group: 'Basics',
            items: [
              { name: 'company', type: 'ref → Company', required: true, notes: 'searchable picker resolved via the Company API (company ID); drives branding on the JS side. Fixed to the user’s own company on the Company site.' },
              { name: 'title (vi / en)', type: 'i18n string', required: true, notes: 'bilingual — Vietnamese + English; max 120 chars each' },
              { name: 'exposure', type: 'toggle (On / Off)', required: true, notes: 'separate switch (not a status) — whether an Open job shows on the jobseeker site (hiển thị trên trang jobseeker hay không)' },
              { name: 'purchaseOrder', type: 'ref → PO', notes: 'required ONLY for products whose entitlementSource = Requires purchase. Pick the PO FIRST (a customer can have more than one active PO) and the product list becomes that PO’s lines. A product flagged Always available needs no PO.' },
              { name: 'packageType (product)', type: 'ref → Product', required: true, notes: 'the posting tier that drives visibility / ranking. The options offered are filtered by the product’s entitlementSource (Products & Packages), NOT by matching the product name: with no PO only Always-available tiers appear; with a PO, that PO’s paid lines appear.' },
              { name: 'jobCategory / industry', type: 'enum / ref → Industry node, any level', required: true, notes: 'category = the role area · industry = the company sector (two different axes). Industry uses the shared 3-level picker (Jobseeker & user › Onboarding · “Industry picker”): a group, an industry or a specialty can be chosen; limit 1 (to confirm).' },
              { name: 'jobLevel', type: 'enum', notes: 'Intern/Student · Fresher/Entry level · Experienced (non-manager) · Manager · Director and above' },
              { name: 'jobType (work type)', type: 'enum', required: true, notes: 'in-office · remote · hybrid · oversea. Reads the client’s EXISTING `job_type` master list (4 values).' },
              { name: 'contractType', type: 'enum', required: true, notes: 'fulltime · part-time · contract · internship · probation · freelance · seasonal. Reads the client’s EXISTING `contract_type` master list (7 values). A SECOND field, not a longer version of the first — see the two-axes requirement.' },
            ],
          },
          {
            group: 'Location, experience & salary',
            items: [
              { name: 'workLocations', type: 'ref[] → CompanyLocation', required: true, notes: 'up to 3, PICKED from the company’s saved office book — not typed. Each row shows Office name · City · Address. “＋ Create a new location” opens the create modal inline. See the working-location requirement.' },
              { name: '· officeName', type: 'string (max 50)', notes: 'OPTIONAL — no asterisk in the create modal. The label in every dropdown and list, so it is the only thing separating two offices in the same province; when it is blank the UI falls back to the address, then the province. Unique per company when present.' },
              { name: '· city / province', type: 'enum (Master data)', notes: 'OPTIONAL, but the picker opens on a province rather than blank. The filterable half — search facets and the location match read this, never the address.' },
              { name: '· officeAddress', type: 'string (max 120)', notes: 'OPTIONAL. Street · building; display only.' },
              { name: 'experienceFrom / experienceTo', type: 'number (years)', notes: 'years of experience as a MIN–MAX range (not a single minimum)' },
              { name: 'salaryType', type: 'radio', required: true, notes: 'Negotiable ("Thỏa thuận") OR a band. A JOB states a BAND — the candidate side states ONE figure, and the two are compared point-in-range. Canonical rules: Resume management → CV data & matching architecture → "★ SALARY — the one contract"' },
              { name: 'salaryMin / salaryMax', type: 'number', notes: 'In band mode each bound is INDIVIDUALLY OPTIONAL — but at least ONE must be given. Three legal shapes: both (15–25tr) · min only (“Từ 15 triệu”) · max only (“Lên đến 25 triệu”). The unit is whatever salaryCurrency says. See “A SALARY BAND MAY BE ONE-SIDED”' },
              { name: 'salaryCurrency', type: 'enum VND · USD', required: true, notes: 'DECIDED 2026-08-13. Default VND. Two values only — never grows. USD is a DISPLAY denomination for the IT / FDI segment, not a payment currency; payroll settles in VND regardless. A USD job renders a settlement line to candidates' },
            ],
          },
          {
            group: 'Content (bilingual)',
            items: [
              { name: 'roleResponsibility (vi / en)', type: 'i18n rich text', required: true, notes: 'Your role & responsibility — 2 languages' },
              { name: 'skillsQualifications (vi / en)', type: 'i18n rich text', required: true, notes: 'Your skills & qualifications — 2 languages' },
              { name: 'benefits', type: 'BenefitItem[]', notes: 'up to 6 · each = benefitTypeId (Master data → Benefits) + description { vi, en }. NOT a rich-text field — see the Benefits requirement.' },
              { name: 'skills', type: 'JobSkill[] → Skill taxonomy', notes: 'ONE flat list, cap 10, autocomplete only — never free text. Skills rank candidates, they never exclude. A live pool line shows how rare the combination is. Full rules: the JOB SKILLS requirement above; shared taxonomy rules in Resume management → SKILLS on the CV' },
              { name: 'contactPerson', type: 'ref → Company user', required: true, notes: 'the named person candidates see as the recipient of their application' },
              { name: 'applicationRecipientEmails', type: 'string[]', required: true, notes: 'one or more emails that receive each application; the NAME shown to candidates is the contactPerson above' },
              { name: 'deadline / expiry', type: 'date (derived)', notes: 'set by the selected product’s duration (e.g. Free = 14 days) rather than typed by hand; drives auto-expiry (Open → Closed)' },
            ],
          },
          {
            group: 'Card artwork — only when the product feeds a picture placement',
            items: [
              { name: '(job industry)', type: 'ref → Industry node, any level', notes: 'NOT a new field — the existing `industry`. Recorded here because it is the input the whole artwork step resolves on, and because WHICH LEVEL it was tagged at decides how specific a set the job can be matched with.' },
              { name: 'artworkSet', type: 'ref → ArtworkSet', notes: 'DISPLAY ONLY, and null once the slots are mixed. The job does not resolve its pictures through this — it is what the form prints as “cụm «…»” so the operator can see the three frames came from one scene.' },
              { name: 'landscapeAssetId', type: 'uuid → ArtworkAsset', notes: '596×258 (≈2.3:1) — the card at rest on the paid bands' },
              { name: 'portraitAssetId', type: 'uuid → ArtworkAsset', notes: '600×1120 (≈1:1.9) — the card expanded by hover' },
              { name: 'circleAssetId', type: 'uuid → ArtworkAsset', notes: '240×240 (1:1) — the round-thumbnail band' },
              { name: 'artworkSource', type: "enum('auto'|'manual'|'mixed'|'company')", required: true, notes: 'THE WHOLE STATE MACHINE. `auto` re-resolves when Industry changes; every other value is left alone and only flagged. Without this field the form cannot tell a prefill it may replace from a decision it must not touch.' },
              { name: '(required shapes)', type: 'derived', notes: 'NOT a field — the UNION of `Placement.shapes` over the placements the chosen product feeds (`Product.feeds`). Drives which slots render, what the resolver is asked for, and what blocks Post. Never hard-coded in the form, and empty for a product with no picture placement, in which case the section does not render.' },
              { name: 'focalPointOverride', type: '{ x, y }?', notes: 'per-slot, lets this job nudge the crop without touching the shared library set' },
              { name: '(employer upload)', type: 'file', notes: 'becomes a private set on that company with the same three-rendition shape — one master, three crops. Never enters the shared library.' },
            ],
          },
          {
            // Everything above is identical on both surfaces. These three exist on
            // the Company site only, because they are about the employer's own
            // wallet — HQ posts against the company's PO, never against a balance.
            group: 'Company site only',
            items: [
              { name: 'remaining quota', type: 'read-only count', required: true, notes: 'posting slots left for the tier being chosen, shown next to the picker. At zero the publish is blocked with a deep link to buy a package — never a silent failure, and never a publish that quietly goes over.' },
              { name: 'featuredUpgrade', type: 'enum', notes: 'optional main-ad / rank boost bought at posting time (from Products & Packages)' },
              { name: '(company · purchaseOrder)', type: '—', notes: 'NOT shown. The company is fixed to the signed-in user’s own, and the employer never picks a PO — the tier they can afford is derived from what they hold.' },
            ],
          },
        ],
        behaviors: [
          {
            group: 'Both surfaces',
            items: [
              'Save as draft at any time; validation only runs on publish.',
              'Publish offers "Post now" (→ Open immediately) or "Schedule for later…" (→ Schedule, pick a date/time). A Scheduled job auto-publishes to Open at that time.',
              'An Open job auto-moves to Closed when its deadline passes.',
              'Exposure (On / Off) is independent of status: an Open job with Exposure Off stays hidden from jobseekers without changing its status. Only Open + Exposure On is publicly visible & applyable.',
              'Bilingual fields are entered per language via a VI / EN tab; VI is required, EN optional in Phase-1.',
              'Editing an Open job keeps it Open; a full audit entry is written (who / when / what).',
              'The employer may keep editing an Open job freely, with ONE exception: the job title locks 72 hours after the job went live (counted in hours from `publishedAt`, not calendar days). HQ Admin has no such limit. The form shows the remaining window, then the locked reason — see “Editing an OPEN job is free — EXCEPT the job title after 72 hours (employer only)”.',
            ],
          },
          {
            group: 'Company site only',
            items: [
              'Company is auto-set to the signed-in user’s company and is not selectable.',
              'With no posting product yet (no official invoice) OR no posting quota left, Publish is blocked and the screen deep-links to buying a package; the Free tier is never offered. A draft is always allowed and consumes nothing — see “Employer: what the form allows in each situation”.',
              'Exposure Off lets the company take a live job down without closing it — the same switch HQ has.',
            ],
          },
        ],
        rules: [
          'COMPANY SITE — an UNVERIFIED company cannot post. Neither **Publish** nor **Save draft** is shown, and the page says why in one sentence with the fix attached: “Công ty chưa được xác minh — chưa đăng tin được, kể cả bản nháp. Để được xác minh, tải lên Giấy chứng nhận đăng ký doanh nghiệp (ERC) ở Company information” → the certificate row ✓ or ✗ and a button to Company information. Once uploaded: “Waiting to verify — Saramin xác minh trong 1 ngày làm việc; sau đó bạn đăng tin được ngay.” The row is rendered by the same rule the admin’s Customers filter uses (readyToVerify), never a hand-written sentence. The employer can still open the form and read it. Verification is the ONE gate on posting: once the company is Verified a draft needs no invoice, no PO and no product — see CRM → Sign-up & company verification (ERC). ADMIN SIDE is not gated: HQ may still post on behalf of any company (concierge), verified or not.',
          'A job must belong to exactly one company.',
          'THE PICTURE STEP IS DERIVED, NEVER TYPED. It appears only when the selected product feeds a placement carrying image slots, and asks for exactly as many pictures as that placement declares — two frames, two pictures; one frame, one. Changing the product re-derives the step, and pictures already chosen for a slot that still exists are kept.',
          'The picker opens on the TOPICS mapped to the job’s industry (kho vận · vận tải · ngoài trời for a logistics job) and can be switched to any topic or cleared — a logistics firm hiring a marketer wants an office scene, and locking them to their own industry would send them to the upload button instead.',
          'Every slot previews at the real card size with the badge and star safe areas drawn on. The same photo is a good hero in a 1:1.9 tower and a beheaded portrait in a 2.3:1 strip, and nobody discovers that from a thumbnail.',
          'Pictures are OPTIONAL to publish. A job posted without them renders on the gallery’s automatic default for its industry rather than blocking the publish — a paid posting must never be held hostage by a step the employer does not understand.',
          'An employer’s uploaded picture belongs to that job only. It is never added to the shared gallery, because we hold no right to redistribute it to another company.',
          'salaryMax ≥ salaryMin when both are set (band mode only) — compared within ONE currency; the two bounds can never be in different currencies.',
          'Band mode requires AT LEAST ONE bound; either may be omitted, but not both. Both blank is “Thỏa thuận”, and the form makes the employer say so rather than saving an infinite band — see “A SALARY BAND MAY BE ONE-SIDED”.',
          'salaryCurrency is required in range mode and irrelevant in negotiable mode; a job that switches to "Thỏa thuận" keeps the stored currency rather than nulling it, so switching back does not lose the choice.',
          'experienceTo ≥ experienceFrom when both are set.',
          'deadline must be in the future on publish.',
          'Admin can post regardless of the company’s remaining posting quota (concierge override) — flagged in the audit log.',
          'ON THE COMPANY SITE, publishing (Open or Schedule) consumes exactly one posting slot of the chosen tier; a draft consumes nothing. This is the one rule the two surfaces genuinely do not share — HQ overrides it, the employer cannot.',
          'Only HR Manager / HR Specialist roles may create a job on the Company site (see Account management), and a company may only edit its own jobs.',
        ],
        states: ['Empty new form', 'Editing existing', 'Validation errors', 'Draft', 'Scheduled', 'Open (published)', 'Closed (expired)', 'Quota exhausted — publish blocked (Company site)', 'No product yet — draft only, Publish off (Company site)'],
        backend: {
          dataModel: [
            { name: 'id', type: 'uuid' },
            { name: 'companyId', type: 'uuid', required: true, notes: 'from Company API' },
            { name: 'title / roleResponsibility / skillsQualifications', type: 'i18n jsonb', notes: '{ vi, en } per field' },
            { name: 'benefits', type: 'JobBenefit[]', notes: 'jobId · benefitTypeId · sortOrder · description { vi, en } · customTitle (only for the “Khác” type). A ROW PER BENEFIT, so it can be indexed and filtered.' },
            { name: 'status', type: 'enum', notes: 'draft · schedule · open · closed' },
            { name: 'scheduledAt', type: 'timestamp', notes: 'set when status = schedule; auto-publishes to open at this time' },
            { name: 'exposure', type: 'bool (on/off)', notes: 'independent of status; gates public visibility of an Open job' },
            { name: 'packageType', type: 'enum', notes: 'free · basic · basic_plus · distinction · top_job' },
            { name: 'contractType / jobType', type: 'enum', notes: 'full_time|freelancer / in_office|remote|hybrid|oversea' },
            { name: 'salaryType / salaryMin / salaryMax / salaryCurrency', type: 'enum(negotiable|range) / int / int / enum(VND|USD)' },
            { name: 'experienceFrom / experienceTo', type: 'int (years)' },
            { name: 'CompanyLocation', type: 'entity', notes: 'companyId · officeName (≤50, NULLABLE, unique per company when present) · cityId → Master data → Locations · officeAddress (≤120, nullable) · isActive. All three input fields are nullable — the unique index must therefore allow multiple NULL names. Lives on the COMPANY, so one edit fixes every live job when an office moves.' },
            { name: 'JobLocation', type: 'entity', notes: 'jobId · companyLocationId · sortOrder — max 3 per job, unique (jobId, companyLocationId). NOT `locations: jsonb`: a JSON city list has no id, so it cannot be corrected in one place or joined to a province facet.' },
            { name: 'JobSkill', type: 'entity', notes: 'jobId · skillId — NOT text[]. A free-text skill cannot join to a CV skill, and the failure is silent: matching returns nothing and reads as a ranking bug' },
            { name: 'deadline', type: 'date' },
            { name: 'createdBy / source', type: 'uuid / enum(admin|company)' },
          ],
          endpoints: [
            'POST /admin/jobs — create (draft or active)',
            'PUT /admin/jobs/:id — edit',
            'POST /admin/jobs/:id/publish',
            'GET /admin/companies?q= — company picker',
            'POST /company/jobs — create draft / publish (open) / schedule',
            'PUT /company/jobs/:id',
            'GET /company/quota — remaining posting slots',
          ],
          integrations: ['Products & Packages (quota)', 'Notifications (publish / scheduled confirmation)'],
          notes: 'ONE jobs table behind both surfaces. `source` (admin | company) records which door the row came in through, and it is the only difference the data carries — the two endpoint families must never diverge in what they accept.',
        },
        acceptance: [
          'Setting Industry fills all three Card artwork slots with no click, and the block reads “tự điền theo ngành”.',
          'Two jobs created back-to-back in the same industry receive DIFFERENT artwork sets while unused covering sets remain.',
          'A job tagged at a SPECIALTY prefers a set tagged at that specialty over a set tagged at its group, even when the group set is less used.',
          'A job tagged at a GROUP can still be filled by a set tagged at one of its specialties, ranked after any group-level match.',
          'Every suggested row in the picker states why it was offered (khớp chuyên ngành / ngành / nhóm · ngành con · mọi ngành).',
          'Picking a set in the picker fills all three slots at once; “Chọn riêng khung này” changes exactly one and marks the job “ghép từ N cụm”.',
          'Changing Industry re-fills auto artwork and leaves manual / mixed artwork untouched, with a warning.',
          'A package that prints no circle does not block Post over a missing circle rendition.',
          'Tin Basic Plus shows ONE frame (tròn); Tin Top Job shows three; Tin Basic shows none and the section is replaced by a one-line explanation.',
          'The resolver offers a set that carries the required shapes even when it is missing a shape the product never prints.',
          'Switching product from Top Job to Basic Plus drops the frames that are no longer printed and keeps the one that is.',
          'HQ can create a job for any company and it appears active on the JS site.',
          'A company user can post a job and see it go live (Open) immediately — no approval wait.',
          'Draft → Publish transitions correctly; audit log records the actor.',
          'A posting slot is consumed on a company publish (Open / Schedule), never on a draft.',
          'A verified company with no official invoice can create a job and Save draft: the tier picker offers nothing (no Free tier), Publish is disabled with the buy link, and no slot or quota changes.',
          'A company can take a live job down via Exposure Off and re-expose it before the deadline.',
          'Negotiable salary renders as "Thỏa thuận" everywhere downstream.',
        ],
        sections: [
          {
            heading: 'Admin vs Company — one form, two scopes',
            text: 'Everything not in this table is identical, and is specified once above. Read a row as "the same field, answered differently", never as a second form.',
            table: {
              cols: ['', 'Admin (HQ)', 'Company site (employer)'],
              rows: [
                ['Which company', 'Searchable picker — any company', 'Fixed to the signed-in user’s own, not selectable'],
                ['Which tier is offered', 'Pick the PO first; that PO’s paid lines plus any Always-available tier', 'What the company holds — no PO picker, quota shown beside the choice'],
                ['Quota', 'Overridden. HQ may post past a company’s remaining slots (concierge), and the override is audited', 'Enforced. Publish is blocked at zero, with a deep link to buy'],
                ['Who may create', 'Any HQ operator with the job right', 'HR Manager / HR Specialist only (Account management)'],
                ['Editing the title of an Open job', 'No time limit — correcting a bad posting is the point', 'Locked 72 hours after it went live'],
                ['Approval before it goes live', 'None', 'None — the same rule, stated because it is the thing people assume'],
              ],
            },
            items: [
              'The Job entity, the field list and the publish lifecycle are shared. A change to any of them lands on both surfaces at once — that is the reason this is one requirement.',
              '`source` on the row (admin | company) is the only trace of which door was used. It is a fact for the audit log, never a switch for behaviour.',
            ],
          },
        ],
        openQuestions: [
          'Can a job target multiple cities, or exactly one? (client to confirm — spec currently assumes multiple)',
          'Bilingual = VI + EN (assumed) or VI + KO? Is the second language required or optional in Phase-1?',
          'Which job categories/industries are the canonical list for VN? (need the master taxonomy)',
          'Is a gender / age preference field allowed by policy? (legal review)',
          'Any post-publish spam / abuse controls now that a company can publish with no pre-publish approval gate?',
        ],
      },
    },
    /* ONE requirement for both surfaces — the same query, two scopes. HQ reads
       every job, a company reads its own; the columns, the status tabs and the
       row actions are the same list. Status and Exposure in particular must mean
       one thing in both places, which is exactly what two requirements lose. */
    {
      name: 'Job list',
      site: 'AdminCompanies',
      scope: ['BE', 'FE', 'UI'],
      ready: true,
      mockup: 'admin-job-list',
      mockups: ['co-job-list'],
      detail: {
        description:
          'The postings list, read at two scopes. HQ gets the master list of every job across all companies for oversight — filter, view, edit, close, or take down (Exposure) any posting. A company gets exactly its own jobs with live status, applicant counts and the same quick actions. No approval queue on either: company posts go live directly.',
        userStory:
          'As an HQ operator I want to see and manage every job across all companies so I can oversee and fix any posting — and as a company HR user I want to manage my own postings and see how many applicants each got.',
        uiFields: [
          {
            // In screen order, left to right — the list is the oversight view, so
            // every column is either an identity, a state, or a performance number.
            group: 'Table columns',
            items: [
              { name: 'job title', type: 'text link', required: true, notes: 'the first column — opens the job detail; shows the Vietnamese title (EN/KO fall back to VI)' },
              { name: 'job ID', type: 'code', required: true, notes: 'second column, right after the title — the posting’s unique reference (e.g. JOB-2109) for support / search / cross-linking' },
              { name: 'category', type: 'ref → master data', notes: 'the Job Category half of the Category → Role taxonomy (System → Master data)' },
              { name: 'company', type: 'ref → Company', required: true, notes: 'the account the posting belongs to' },
              { name: 'product', type: 'enum', required: true, notes: 'which posting package the job is using — Free · Basic · Basic plus · Distinction · Top Job' },
              { name: 'created by', type: 'badge', required: true, notes: 'Company (their own HR user) · Admin (HQ posted on their behalf) — neither goes through an approval gate' },
              { name: 'status', type: 'enum badge', required: true, notes: 'Draft · Schedule · Open · Closed — see the “Status values” table below; also drives the tabs above the table' },
              { name: 'exposure', type: 'enum indicator', required: true, notes: 'On · Off · — (not applicable) — see the “Exposure values” table below. A separate switch, NOT a status' },
              { name: 'posted', type: 'date', notes: 'when it went (or will go) live — “—” while Draft' },
              { name: 'expires', type: 'date', notes: 'the application deadline; the job auto-moves to Closed at this date' },
              { name: 'views', type: 'count', notes: 'job-detail views on the jobseeker site' },
              { name: 'saves', type: 'count', notes: 'how many jobseekers saved it — the demand signal next to views' },
              { name: 'applied', type: 'count → link', notes: 'applications received; opens the Applicants board filtered to this job' },
            ],
          },
          {
            group: 'Status tabs',
            items: [
              { name: 'All · Draft · Schedule · Open · Closed', type: 'tabs with counts', required: true, notes: 'the status filter, shown as counted tabs so the size of each bucket is visible before filtering' },
            ],
          },
          {
            group: 'Filters',
            items: [
              { name: 'keyword', type: 'search', notes: 'job title' },
              { name: 'company', type: 'search / ref' },
              { name: 'category', type: 'select', notes: 'from the same master-data taxonomy as the column' },
              { name: 'created by', type: 'enum', notes: 'Company · Admin' },
              { name: 'status', type: 'multi-select', notes: 'Draft · Schedule · Open · Closed (same as the tabs)' },
              { name: 'exposure', type: 'toggle filter', notes: 'On / Off — only narrows Open jobs, since exposure is undefined for the rest' },
              { name: 'date range', type: 'date range', notes: 'against posted or expires — which one is the open question below' },
            ],
          },
          {
            group: 'Page actions',
            items: [
              { name: '+ New job', type: 'button', notes: 'HQ posts on a company’s behalf — the company is chosen on the form (see Create job, Admin)' },
              { name: 'Duplicate', type: 'button (on the job detail)', notes: 'copies the posting into a new Draft so a similar job can be re-posted without re-typing it' },
              { name: 'Preview / view post', type: 'link (on the job detail)', notes: 'context-aware: Draft or Schedule → a preview link for the unpublished draft; Open → the live jobseeker job post; Closed → the (expired) post' },
            ],
          },
          {
            // The Saves number on its own says how much demand there is; HQ asked to
            // see WHO, because a saver is a warm candidate worth sourcing.
            group: 'Job detail — “Saved by” panel',
            items: [
              { name: 'jobseeker', type: 'ref → Jobseeker', required: true, notes: 'name + current title + years of experience; opens the candidate’s profile' },
              { name: 'location', type: 'text', notes: 'the saver’s city — shows whether the demand matches the job’s location' },
              { name: 'saved at', type: 'relative date', required: true, notes: 'when they saved it; the list is newest first' },
              { name: 'applied?', type: 'badge', required: true, notes: 'whether that saver also applied — separates “interested” from “converted”' },
              { name: 'view all', type: 'link', notes: 'the panel previews the most recent few and expands to the full list of savers' },
            ],
          },
          {
            // The company reads the same row, minus the columns that only make
            // sense across accounts, plus the one number they ask for daily.
            group: 'Company site — the same row, narrower',
            items: [
              { name: '(company · created by · category)', type: '—', notes: 'NOT shown. Every row is their own company, and “who posted it” is an oversight question, not theirs.' },
              { name: 'days left', type: 'derived count', notes: 'shown beside the deadline — the employer’s question is “how long have I got”, not “what is the expiry date”' },
              { name: 'Upgrade (featured)', type: 'row action', notes: 'buy a boost for a live posting; HQ has no equivalent because HQ does not spend the company’s money' },
            ],
          },
        ],
        behaviors: [
          'Clicking the job title opens the job detail (same record on both surfaces; HQ additionally gets the oversight actions).',
          'Row actions: Edit · Close · Toggle exposure (On/Off) · View applicants.',
          'The job detail offers Duplicate — it clones the posting into a new Draft (never a live copy), so the operator edits and publishes it deliberately.',
          'The job detail always exposes a link to see the posting as a jobseeker would: the draft preview while Draft/Schedule, the live post once Open.',
          'The job detail lists WHO saved the job (name · title · location · when · whether they also applied), newest first, expandable to the full list — the Saves count alone does not tell HQ who the interested candidates are.',
          'The Exposure toggle is enabled only on Open jobs; on any other status the cell is inert.',
          'Sortable on posted, expires, views, saves and applied — the ranking questions HQ actually asks.',
          'Server-side pagination + filter + sort.',
          'ON THE COMPANY SITE the same list is scoped to the signed-in company: the same status tabs (All · Draft · Schedule · Open · Closed), the same row actions plus Upgrade (featured), and an empty state that prompts “Post your first job”.',
        ],
        rules: [
          'Status and Exposure are two independent fields and are never merged into one column: status is the lifecycle (Draft → Schedule → Open → Closed), exposure is public visibility. Only Open + Exposure On is live and applyable on the jobseeker site.',
          'Exposure Off takes a live job down without closing it — reversible any time before the deadline, and it does not change the status.',
          'Closing a job is a manual, deliberate action (separate from auto-Close at the deadline).',
          'Editing an Open job keeps it Open; a full audit entry is written.',
          'The job TITLE is read-only for the employer 72 hours after the job went live (everything else stays freely editable). HQ Admin has NO time limit on any field — correcting a bad posting is the point of this screen — and every change is audited.',
          'The “Saved by” list is candidate PII: it is gated by the same permission as candidate/resume viewing, and opening a saver’s profile from here is written to the audit log. A save is never shown to the company as a contactable lead unless the candidate applied.',
          'Views / saves / applied are read-only counters here — they are never editable from this screen.',
          'A company sees strictly its own jobs, and only Open / Scheduled ones count against its quota. The scope is enforced server-side, never by hiding rows in the client.',
        ],
        states: ['Loading', 'Empty (no jobs)', 'Filtered-empty', 'Has jobs', 'No jobs yet — onboarding CTA (Company site)'],
        backend: {
          dataModel: [
            { name: 'row', type: 'projection', notes: 'jobId, title(vi), categoryId + label, companyId + name, product/packageType, createdBySource(company|admin), status, exposure, postedAt, expiresAt, viewCount, saveCount, applicationCount' },
            { name: 'status', type: 'enum', required: true, notes: 'draft | schedule | open | closed — auto-transitions (schedule → open at publishAt, open → closed at expiresAt) are jobs, not user actions' },
            { name: 'exposure', type: 'bool', required: true, notes: 'independent of status; gates public visibility of an Open job' },
            { name: 'viewCount / saveCount / applicationCount', type: 'derived', notes: 'aggregates — never written from this screen' },
          ],
          endpoints: [
            'GET /admin/jobs?q=&status=&exposure=&company=&category=&createdBy=&from=&to=&sort=&page= → rows + per-status counts for the tabs',
            'PATCH /admin/jobs/:id/exposure { on|off }',
            'POST /admin/jobs/:id/close',
            'GET /company/jobs?status=&page= — the same projection, scoped to the caller’s company',
            'POST /company/jobs/:id/close',
            'POST /company/jobs/:id/duplicate',
          ],
          integrations: ['Master data (Job categories & roles)', 'Application management (applied count → Applicants board / Application list)', 'Audit log'],
          notes: 'Edit / close / exposure changes write an audit entry. The tab counts come back with the list so they cannot disagree with the rows. The company endpoints return the SAME row projection narrowed by scope — a second shape would let the two lists disagree about a job’s status.',
        },
        acceptance: [
          'HQ can filter by status & exposure and act on any job (edit / close / toggle exposure).',
          'A company sees only its own jobs, with accurate applicant counts, and can act on each.',
          'Company-created jobs appear as Open without any approval step.',
          'Every column in the list is populated from one request: title, category, company, created by, status, exposure, posted, expires, views, saves, applied.',
          'Exposure shows On / Off only for Open jobs and “—” for Draft / Schedule / Closed, and turning it Off hides the job from the jobseeker site without changing its status.',
          'The status tab counts match the number of rows each tab returns.',
        ],
        sections: [
          {
            heading: 'Tab Placement (Admin) — job nào đang chạy ở mỗi vị trí trả tiền',
            early: true,
            text: 'Trang Jobs của Admin chia 2 tab, giống trang Boosting (chốt 17/10/2026): **Jobs** — danh sách như hiện tại, không đổi · **Placement** — mỗi dòng là một placement tin tuyển dụng trả tiền ở **Trang chủ** và **phần đầu trang Tìm kiếm**, thay cho sheet “Super Hot Job Today / Job Highlight” của CS. Một tin nằm trong placement vì **product nó được đăng phủ placement đó** (fill route TIER) — không ai xếp tay tin vào ô. Mở trang thì mọi placement đều mở sẵn; có nút **Expand all / Collapse all**, ▸/▾ trên dòng đóng/mở một placement. **View all** chuyển sang tab Jobs với bộ lọc Placement đặt sẵn (`/recruitment/jobs?placement=<placement id>`), gồm cả lượt chạy đã kết thúc. Chỉ có ở Admin — trang Company site không có tab này.',
            table: {
              cols: ['Placement (tên theo tiêu đề trên site)', 'Placement id', 'Product đưa tin vào'],
              rows: [
                ['Homepage — Super Hot Job Plus (thẻ lớn)', '`placement_home_super_hot_large`', 'Job Hero'],
                ['Homepage — Super Hot Job (“Super hot jobs” · sheet: Công việc Hot hôm nay)', '`placement_home_super_hot_image`', 'Super Hot Job'],
                ['Homepage — Top Job', '`placement_home_top_job`', 'Top Job'],
                ['Homepage — Distinction', '`placement_home_distinction`', 'Distinction'],
                ['Homepage — Recommended jobs (rail)', '`placement_home_recommended`', 'Top Job · Distinction'],
                ['Homepage — Highlight jobs (sheet: Job Highlight)', '`placement_home_job_card_basic_plus`', 'Basic Plus'],
                ['Search — Top search', '`placement_top_search`', 'các product phủ Top search'],
              ],
            },
            items: [
              'Bảng placement: Placement (tên + product đưa tin vào) · Preview (reference image) · **Showing now** (số tin đang chạy ở đó hôm nay) · **Waiting** (số tin sẽ bắt đầu sau, kèm ngày sớm nhất · công ty) · View all.',
              'Danh sách mở rộng — đúng các cột của sheet, thêm Company ID và Status: # · Job ID · Title · Internal tag (sheet: Phân loại — Paid package · Gift · CS Support) · Activated (Ngày kích hoạt) · Expires (Ngày hết hạn) · Days left (Số ngày còn lại; ≤ 3 tô đỏ) · Company ID · Company (Tên công ty) · Status.',
              'Status của một lượt chạy, suy ra từ ngày: Scheduled (Activated > hôm nay) · Open (Activated ≤ hôm nay ≤ Expires) · Closed (Expires < hôm nay). Danh sách mở rộng chỉ hiện Open + Scheduled; Closed chỉ thấy ở View all.',
              'Lọc theo trang (Home · Search); ô tìm kiếm khớp tên placement, Job ID, title, công ty, Company ID.',
              'Phần “Latest jobs” (Basic) và tin Free của trang chủ KHÔNG nằm trong tab này — chỉ các band trả tiền ở phần đầu trang. Xem câu hỏi mở.',
            ],
          },
          {
            heading: 'Status values',
            text: 'One field, four values, set by the lifecycle — never by hand except via Publish / Close.',
            table: {
              cols: ['Value', 'Means', 'On the jobseeker site', 'Leaves this value when', 'Exposure column shows'],
              rows: [
                ['Draft', 'Saved but never published', 'Not present', 'Publish is pressed → Open, or scheduled → Schedule', '—'],
                ['Schedule', 'Will publish at a chosen future time', 'Not present yet', 'The scheduled time arrives → Open (automatic)', '—'],
                ['Open', 'Published and within the deadline', 'Live — listed, searchable, applyable (only if Exposure On)', 'The deadline passes → Closed (automatic), or Close is pressed', 'On / Off'],
                ['Closed', 'Deadline passed, or closed by hand', 'Read-only notice, no apply', 'Terminal — a new posting means duplicating the job', '—'],
              ],
            },
            items: [
              'The tabs above the list are exactly these four values plus All, each with a count.',
              'Draft → Schedule → Open → Closed only moves forward; there is no re-open (that is a duplicate).',
            ],
          },
          {
            heading: 'Exposure values',
            text: 'A second, independent field: whether an already-published job is visible. It never changes the status, and the status never changes it.',
            table: {
              cols: ['Value', 'Applies when status is', 'On the jobseeker site', 'What HQ uses it for'],
              rows: [
                ['On', 'Open', 'Visible — listed, searchable, applyable', 'The normal state after publishing (default)'],
                ['Off', 'Open', 'Hidden everywhere — not listed, not searchable, not applyable', 'Take a live job down without closing it; reversible any time before the deadline'],
                ['— (n/a)', 'Draft · Schedule · Closed', 'Not public in any case', 'Nothing — the toggle is inert, the cell shows “—”'],
              ],
            },
            items: [
              'Public visibility is the AND of both fields: status = Open AND exposure = On. Any other combination is invisible to jobseekers.',
              'Turning Exposure Off does not pause the deadline — the job still auto-Closes on its expiry date.',
            ],
          },
          {
            heading: 'Admin vs Company — one list, two scopes',
            text: 'The row, the status tabs and the lifecycle are the same. Only these differ, and every one of them follows from scope: HQ reads across accounts, a company reads its own.',
            table: {
              cols: ['', 'Admin (HQ)', 'Company site (employer)'],
              rows: [
                ['Rows returned', 'Every job, every company', 'Its own jobs only — enforced server-side'],
                ['Columns dropped', '—', 'Company · Created by · Category — all three answer questions only HQ asks'],
                ['Columns added', '—', 'Days left, beside the deadline'],
                ['Row actions', 'Edit · Close · Toggle exposure · View applicants', 'Edit · Close · Duplicate · Upgrade (featured) · View applicants'],
                ['“Saved by” panel', 'Yes — candidate PII, permission-gated and audited', 'No. A save is never shown to a company as a contactable lead unless the candidate applied'],
                ['Editing an Open job', 'Every field, no time limit', 'Every field except the title, which locks 72 hours after it went live'],
              ],
            },
            items: [
              'Status and Exposure mean exactly the same thing on both surfaces, and the tables above are the single definition. A surface that renders a fifth status, or merges the two fields into one column, is wrong.',
              'The applied count links to Application management on both — the Applicants board for HQ, the company’s own Application list for the employer.',
            ],
          },
        ],
        openQuestions: [
          'Tab Placement: có cần đưa thêm “Latest jobs” (Basic) và tin Free của trang chủ, hay các vùng tin ở trang Job list / Mega menu không? Hiện chỉ gồm các band trả tiền ở Trang chủ + Top search.',
          'Tab Placement: Internal tag (CS Support · Gift · Paid package) lấy từ đâu — cùng câu hỏi với Internal tag ở Quota usage.',
          'Any post-publish moderation / takedown workflow now that there is no pre-publish approval?',
          'Can a company re-open an expired job, or must they duplicate it? (HQ has no re-open either — the spec says duplicate.)',
          'Does the date-range filter apply to “posted” or to “expires”? (Or is it two separate filters — HQ asks both questions.)',
          'Are views / saves live counters or refreshed nightly? Live counters on a 1,200-row list is a real cost decision.',
          'Should Exposure Off pause the expiry clock? As specified it does not, so a job hidden for two weeks still expires on time.',
        ],
      },
    },
    /* MOVED from Resume management (2026-09-08 page feedback). Both are JOB
       matching logic — one ranks jobs for a jobseeker, the other finds jobs like a
       job — so they belong beside the job features that surface them. The slugs are
       unchanged; only the module segment of the URL moved, and every cross-link to
       them in Resume management was rewritten to match. */
    // Jobseeker search — restored 2026-09-11. The 5ee4358 merge of the Admin and
    // Company job lists also removed this feature, which was never a duplicate of
    // either, and resume-management kept linking to it. Rewritten to the decided
    // "Recommended" model: tier band → field priority → refresh, body-only hits in a tail.
    {
      name: 'Job list (Search result)',
      site: 'Jobseekers',
      scope: ['BE', 'FE', 'UI'],
      ready: true,
      mockup: 'js-search',
      detail: {
        refDocs: [
          {
            label: 'Figma — Job search result (three sections)',
            href: 'https://www.figma.com/design/ljutPxIbZWjbmpaZfSyeBN/Saramin?node-id=1693-9276',
            meta: 'Figma frame · 1440 wide',
            note: 'The search page as designed: the Top section carousel, the Job search result list with its sort control, and the Blue zone carousel inside the list. The three-section rules below were written against it (24/09/2026).',
          },
        ],
        description:
          'Keyword + facet search results with three sorts and pagination — the workhorse discovery surface. Ranking is decided by what the candidate TYPED and by the posting tier the employer PAID for, in that order of construction: relevance decides which jobs qualify and how they order inside a band; the tier decides which band. The candidate’s profile and match score never enter.',
        userStory: 'As a jobseeker, I want to type what I am looking for and get jobs that actually match it — with the paid placements clearly marked — so I can trust the list and zero in on the right roles.',
        keyPoints: [
          { vi: 'Lấy tất cả job có từ khoá trong ít nhất 1 trường: tiêu đề · kỹ năng · ngành / vị trí · công ty · mô tả + yêu cầu.', en: 'Take every job whose title, skills, category / role, company, or description + requirements contains the keyword.' },
          { vi: 'Sort mặc định “Recommended”: xếp theo gói trước — Top Job → Distinction → Basic Plus → Basic → Free.', en: 'Default sort “Recommended”: group by paid tier first — Top Job → Distinction → Basic Plus → Basic → Free.' },
          { vi: 'Trong một gói: job có từ khoá ở tiêu đề lên trước, rồi kỹ năng, ngành, công ty (mô tả / yêu cầu không xếp trong gói — xem điểm 4). Bằng nhau thì job auto-refresh mới hơn lên trước — KHÔNG tính lần sửa tin.', en: 'Inside one tier: title matches first, then skills, category, company (description / requirements do not rank inside a tier — see point 4). Ties go to the newest auto-refresh — NOT the last edit.' },
          { vi: 'Job chỉ khớp ở mô tả / yêu cầu không được xếp vào gói — nằm cuối danh sách, sau mọi gói.', en: 'A job matched only in description / requirements is not grouped — it goes to the very end, after every tier.' },
          { vi: 'Hai sort còn lại — Date posted, Closing soonest — không phân gói, không ưu tiên gói trả tiền.', en: 'The other two sorts — Date posted and Closing soonest — have no tiers and no paid priority.' },
          { vi: 'Không dùng CV hay điểm phù hợp của ứng viên ở đây.', en: 'The candidate’s CV and match score are never used here.' },
        ],
        uiFields: [
          {
            group: 'Query & facets',
            items: [
              { name: 'keyword', type: 'string', notes: 'matched against the searchable fields only — see the module block “WHICH FIELDS THE KEYWORD MATCHES”. Every WORD must hit somewhere; the fields it may hit are title · skills · role/category · company · body' },
              { name: 'location', type: 'province multi-select' },
              { name: 'job category / role', type: 'multi-select', notes: 'master data — the same two-level taxonomy the job form writes' },
              { name: 'level · experience', type: 'multi-select · range' },
              { name: 'work type · contract type', type: 'two multi-selects', notes: 'two axes, never one list — see “WORK TYPE and CONTRACT TYPE are TWO fields”' },
              { name: 'benefits', type: 'multi-select', notes: 'the 12 typed benefits — a facet, never a keyword target' },
              { name: 'salary range', type: 'range + currency', notes: 'the currency SCOPES rather than converts; ÷12 for annual; “Thỏa thuận” jobs always included; say what the scope hid. Canonical rules: Resume management → “★ SALARY — the one contract”' },
              { name: 'sort', type: 'enum', required: true, notes: 'Recommended · Date posted · Closing soonest. Recommended is the DEFAULT and the ONLY sort that bands by tier — see “THE THREE SORTS”' },
            ],
          },
          {
            group: 'Result item',
            items: [
              { name: 'JobCard', type: 'title · company · salary · location · tier badge · saved ♥ · refreshed-ago' },
              { name: 'tier badge', type: '“Tin ưu tiên · <tier>”', required: true, notes: 'on every paid card in Recommended — a band can outrank relevance, so the reader is owed the disclosure' },
              { name: 'band header', type: 'section label', notes: 'RECOMMENDED — render each band as a labelled section (“Top Job”, “Distinction”…) on the page where the band starts, as the KR reference does, rather than one flat list with badges. Makes the paid structure legible at a glance' },
            ],
          },
        ],
        behaviors: [
          'Filters AND the sort reflect in the URL (shareable / back-button safe) and survive pagination — a candidate on page 3 is never silently moved to another sort.',
          'Debounced keyword; facets apply instantly with live result counts.',
          'Save a job from the card without leaving results.',
          'RANKING IS QUERY-ONLY: every word must hit a searchable field → tier band (Recommended only) → field priority inside the band → last refreshed. The candidate’s CV, preferences and match score are NOT read — the same query returns the same results logged in or out.',
          'BODY-ONLY MATCHES ARE NEVER BANDED. A job whose only hit is in the description or requirements goes to an unbanded tail after all bands, so a Top Job that merely mentions the keyword cannot sit above a Distinction job titled with it.',
          'Switching sort re-orders the same jobs and never changes WHICH jobs are returned. Date posted and Closing soonest carry no bands.',
          'ZERO RESULTS RELAX IN A FIXED ORDER and always disclose it: salary → experience → contract type → province (widen to region) → keyword AND→OR. Show what was relaxed (“Không có việc nào ở Đà Nẵng — đang hiện cả miền Trung”).',
          'DE-DUPLICATE BY COMPANY BEFORE BANDING: one employer posting five near-identical titles collapses to one card plus “3 vị trí tương tự tại X”.',
        ],
        rules: [
          'Gate = Open + Exposure On + not past deadline + moderation approved. No domain field (salary, industry, experience) may ever act as a gate.',
          'Retrieval: a job qualifies when EVERY word of the query hits at least one searchable field — any field per word (OR across fields, AND across words). Relax to OR across words only when the AND set is empty, and say so.',
          'Facets: OR within one facet, AND across facets — stated because it is the commonest cause of an unexplained empty result.',
          'The match score never participates in search ranking, in any form. It belongs to the recommendations feed only.',
          '“Last refreshed” means the AUTO-REFRESH timestamp (the paid cadence, or an explicit refresh the employer buys). EDITING A JOB NEVER BUMPS IT — otherwise employers edit-spam to the top of their band.',
          'No randomness anywhere in search. Every ordering in the result list ends in `jobId`, so the order is total and pagination is stable across page loads. The Blue zone DOES change between page loads — but not randomly: it steps a cursor along a fixed ring (see “THE BLUE ZONE’S TAG ROW”), so the same request at the same load counter returns the same band, and the band is reproducible in a bug report. CORRECTED 19/11/2026: an earlier version of this line called the Blue zone a deliberate exception that “re-shuffles per request”. It no longer shuffles at all.',
        ],
        requirements: [
          {
            label: 'THE SEARCH PAGE IS THREE SECTIONS — Top · Result list · Blue zone: one match set, three orders',
            text: 'DECIDED 24/09/2026 (Thu, against the Figma search frame). After a keyword search the page is three sections, top to bottom: the TOP SECTION (the “UX UI jobs for you” carousel), the JOB SEARCH RESULT list, and the BLUE ZONE (“The choice that sets you apart”) inserted into that list. All three start from the SAME set — every job that contains the keyword in at least one of the five matchable fields (title · skills · category / roles / specialisations · company · description + requirements, see “WHICH FIELDS THE KEYWORD MATCHES”). What differs is which of those jobs a section takes and how it orders them. AMENDED 21/11/2026 (Thu): the Top section is no longer bound to that set. It renders whether or not a keyword was typed — narrowing the eligible jobs by the keyword and by the FILTERS when either is present, and showing every eligible job when neither is. See “THE TOP SECTION — ALWAYS ON, NARROWED BY THE SEARCH BAR, 20 JOBS THAT ROTATE FOUR AT A TIME”.',
            table: {
              cols: ['Section', 'Takes which of the matching jobs', 'Order', 'Rules'],
              rows: [
                ['**Top section**', 'Jobs whose PRODUCT covers this placement — the tier’s Placement slots include the search-top area. Membership is set on the product, never on the posting. The pool is then narrowed by **the keyword AND the filters**; with neither typed nor set, it is **every eligible job** (21/11/2026).', '**Last refreshed** first — `lastRefreshedAt`, the auto-refresh the product gives the job. NOT the last edit. **A window of 20 then walks that line four at a time**, and **no company holds two cards in one slide** (21/11/2026).', '**Always rendered**, unless no eligible job exists at all. An autoplaying carousel — **four cards a slide, five slides, “n / 5”**, a pause control, no “see more”. **Never topped up from outside the filtered pool.**'],
                ['**Job search result** — sort Recommended (default)', 'EVERY matching job.', '1 · Group by the product’s **Sort priority** (Posting ladder), highest rung first. 2 · Inside a group, by **which field held the keyword**: title → skills → category / roles → company → description. 3 · Ties: newest `lastRefreshedAt`.', 'Super star / Hot job are add-on BADGES — they never change the order. **Date posted** and **Closing soonest** sort the same set by that one date and ignore tiers (see “THE THREE SORTS”).'],
                ['**Blue zone**', 'Matching jobs whose product **covers this placement** — an ordinary placement like every other band, set on the product and never on the posting. **As many companies run here at once as have bought it.**', '**A ring, not a sort.** Each company is spread evenly across the whole ring, then a cursor steps three along it per page load. `lastRefreshedAt` does NOT order this band — freshness is deliberately absent from the opening view, because every job is owed the same turn there. See “THE BLUE ZONE’S TAG ROW”.', '**TEN cards, three to a view, arrows step by three.** **Hidden entirely when fewer than 3 jobs qualify** — no half-empty band. The heading names the companies shown (“Jobs for MB Bank & NIPPA”).'],
              ],
            },
            items: [
              'LAST REFRESHED MEANS AUTO-REFRESH, in every section. A job moves when its product refreshes it (Auto-refresh on the product record) — never when someone edits the posting. Otherwise every employer edits a comma each morning to climb the list. Same rule as step 5 of the pipeline below.',
              'THE TOP SECTION AND THE BLUE ZONE ARE PRODUCT FACTS, not posting facts. A posting cannot opt into either; the product it was published on either covers that placement or it does not. This is what keeps both sections sellable. CORRECTED 17/11/2026 (Thu): the Blue zone was briefly written up as “jobs sold in a Premium package”. It is not a package perk — it is an ordinary placement, bought by as many employers as want it, which is also what makes its tag row (below) filter anything at all.',
              'INTERLEAVING IS A ROUND-ROBIN over companies ordered by their newest refreshed job; when a company runs out of jobs the rotation continues with the rest. Recommended reading — the client has not stated the tie-break, flagged below.',
              'THE < 3 RULE IS A RENDER RULE, not a search rule: the jobs still appear in the result list under their tier. Only the band is withheld.',
              'THE BAND HOLDS TEN CARDS, THREE TO A VIEW, AND THE ARROW STEPS THREE (decided 12/11/2026 against Saramin KR’s own band on `/zf_user/search`). The arrow turns a page, it does not nudge the strip by one card — one press and the reader is looking at three postings they have not seen. Ten is what the band ASKS for; fewer qualifying jobs simply means fewer cards, and under three the band is withheld by the rule above.',
            ],
            warn: 'RESOLVED 19/11/2026 — the interleaving tie-break when one company holds most of the qualifying jobs: round-robin then remainder was the old recommendation and it is WRONG, because it empties the small companies first and leaves the biggest employer filling the tail of every band. The ring in “THE BLUE ZONE’S TAG ROW” replaces it. Still open — (1) whether a job may appear in BOTH the Top section and the Blue zone at once (recommendation: yes — they are two placements, and de-duplicating would hide a paid product), and whether a job shown in either is also repeated in the result list (recommendation: yes, the list is complete).',
          },
          {
            label: 'THE TOP SECTION — always on, narrowed by the search bar, 20 jobs that rotate four at a time',
            text: 'DECIDED 21/11/2026 (Thu), replacing the 20/11 version of this rule once she had settled the band against Saramin KR’s own 회원님을 위한 공고 strip on `/zf_user/search`. Four things were wrong with the band and all four change here. It was built from the KEYWORD ALONE, so a candidate who narrowed to Đà Nẵng and 20–30tr kept seeing the same cards — jobs they had just ruled out, sitting above the ones they asked for. It RENDERED ONLY WITH A KEYWORD, so arriving from a filter link gave no band at all. It held EIGHT CARDS THAT NEVER MOVED, so on production **2.618 of the 2.626 eligible postings had never once appeared**. And it SPREAD NOTHING, so one employer held all eight — 2.592 of those 2.626 postings are MBBANK’s. Build ticket SRM-1739.',
            table: {
              cols: ['#', 'Rule'],
              rows: [
                ['1', '**The band always renders.** Keyword only → narrow by the keyword. Filters only, no keyword → narrow by the filters. Both → both. **Neither → every eligible job.** The band is withheld in one case only: no eligible job exists at all.'],
                ['2', '**Membership is unchanged** — the posting’s product covers this placement, or it carries a live display add-on on a product that does. That is what makes the band sellable, and no filter rule touches it.'],
                ['3', '**The filters are the result list’s own facets**: province / location, industry / category, role, skill, level, salary min+max, contract type, experience. The band and the list answer the same question or the band is lying.'],
                ['4', '**No top-up, no fallback.** Six qualifying jobs means six cards and two slides. The pool is NEVER widened back towards the unfiltered set to fill a row — that is the whole point of rule 1.'],
                ['5', '**Twenty cards, four to a slide, five slides.** `items_shown` goes 8 → 20. Fewer qualifying jobs simply means fewer slides, the last one short.'],
                ['6', '**The carousel plays by itself**, with a **pause / resume** control, a **slide counter “n / 5”**, and arrows that step a whole slide rather than one card. **No “see more” button** — KR has 더보기 and this band does not.'],
                ['7', '**The line is `lastRefreshedAt` first, then `jobId`**, and it is frozen at the start of each cycle. A posting that refreshes mid-cycle joins at the next boundary, so a refresh cannot throw it back to the head and cost it a turn it had earned.'],
                ['8', '**The window of 20 walks that line four at a time.** Each period slide 2 becomes slide 1 and the next four enter slide 5; the end of the line wraps to the head. Period = `rotation_seconds` on the placement, **300 s**. A posting entering at slide 5 reaches slide 1 after four periods — twenty minutes — then leaves.'],
                ['9', '**One company per slide.** A company holds at most one of the four cards in a slide, so at most five across the band. Thu’s example: eight cards over two slides means a company appears at most twice.'],
                ['10', '**The window comes from the clock, not the session.** Two candidates with the same keyword and the same filters see the same cards at the same moment, so a bug report is reproducible. Cache for exactly one period, keyed on the keyword and every filter.'],
                ['11', '**The heading names the keyword, or nothing.** With a keyword: *Việc {từ khoá} dành cho bạn*. With filters but no keyword, and with neither: the neutral *Việc làm dành cho bạn*. The facets are NEVER composed into the heading. DECIDED 21/11/2026 (Thu). Naming a single-valued facet (“Việc làm tại Đà Nẵng dành cho bạn”) was considered and dropped: filters arrive several at a time — two regions and three industries is ordinary — so the composed form is unreadable in the ordinary case and needs one phrasing per facet to serve a handful of searches. KR leaves its own strip neutral for the same reason.'],
              ],
            },
            items: [
              'RULE 9 CANNOT ALWAYS BE MET, AND THE FALLBACK IS PART OF THE RULE. One company holds 98,7 % of the pool — 2.592 of 2.626 — which leaves 34 postings spread over the other 21 companies. A slide of four needs four different companies, so every slide costs three non-MBBANK postings: the pool stretches to about ELEVEN slides before a company has to repeat. The first screenful is safe (five slides need fifteen), the tail is not. The band spreads as far as the pool allows and never clusters more than the data forces — it does not drop eligible postings to honour the rule, and it does not leave a slide short.',
              'THE SERVER ALREADY FILTERS — only the front end is at fault. Measured on production 20/11/2026 on the endpoint the page itself calls: keyword *ngân hàng* gives 2.592 eligible postings; the same call with a minimum salary of 100tr gives 0, while the result list gives 7. The band drops the filters because the page never sends them.',
              'FILTERS AND ROTATION ONLY PAY OFF TOGETHER. Cycle length is pool ÷ 4 × the period: unfiltered that is 2.626 ÷ 4 × 300 s, about 55 hours, which no candidate will ever sit through. A filtered pool is short enough for the conveyor to come round.',
              'THE DASHBOARD HAS TO FOLLOW. Placement load reports this band as *Never shown* for 2.618 postings because it is hard-coded to treat the three search-fed bands as rotation-free. Once the band rotates, that list is *Waiting for a turn* — the same number, a different meaning.',
              'THIS IS THE SAME ARGUMENT AS THE BLUE ZONE’S RING, reached independently: the only space that earns anything is the opening row, and every posting that paid for the band is owed an equal turn in it. The Blue zone steps a cursor per page LOAD; the Top section steps on a CLOCK, because it is cached per period rather than rendered per request.',
            ],
            warn: 'OPEN — NARROWING THE PRODUCT LIST, AND IT HAS NO OWNER. Fourteen products feed this band today, including `JOB - TIN FREE - 14 NGAY 2026`, which is why one employer holds 2.592 of the 2.626 eligible postings. This is a CONFIG decision, not a build one, and it is not tidy-up: rule 9 is only worth writing if the pool holds enough companies to satisfy it, and the no-keyword case added by rule 1 is the widest, most concentrated pool of all — it is also the search page’s default state, so it is where a candidate meets this band first. Rotation spreads the turns; it does not shorten a 55-hour cycle, and it cannot invent companies. Every other decision on this band carries a name and a date. This one carries neither.'
          },
          {
            label: 'EVEN SPREAD BY COMPANY — one ordering rule, written once, reusable by every placement',
            text: 'DECIDED 23/11/2026 (Thu), who asked for a single rule general enough to use in more than one place. Any slot that shows a LIST of postings meets the same problem: one advertiser with many live postings visually takes the slot over, and the reader stops seeing a market. This block is that rule, and it is the only one. Placements reference it; none of them restates it or varies it.\n\n**WHAT MUST BE TRUE — and that is all this block says.** Given a set of postings, produce an order in which **each company’s postings are spread across the whole list as evenly as the counts allow**: a company holding n of N postings turns up roughly every `N ÷ n` positions, from the first position to the last, never bunched into a block at either end. Nothing is added, removed, repeated or capped — the output is the input re-ordered. The same input always produces the same output.\n\n**HOW to compute that is svn-be’s call.** A formula that satisfies it is written in the items below for whoever wants it, as one verified way and not as the specification. What is not negotiable is the four properties in the table: they are observable from outside the code, and they are what the result is judged against.',
            table: {
              cols: ['What must be true', 'How it is judged — measured, not asserted'],
              rows: [
                ['**Every posting appears exactly once**', 'The output is the input re-ordered. Compare the two as sets: identical, every time. No cap, no padding, no repetition, nothing dropped. A cap would quietly withhold inventory an advertiser paid for.'],
                ['**Each company is spread over the whole list**', 'For a company holding n of N postings, the gaps between its positions stay near `N ÷ n`. 12 of 33 → about every third position; 3 of 33 → about every eleventh. An order that leaves any company as an unbroken run at the head or the tail fails.'],
                ['**Three neighbours almost never share a company**', 'On pools where no single company holds most of the postings, no window of three consecutive positions holds three from one company. Measured over 2000 randomly generated pools: **2.8%** had a single such window, and every one of them was a pool one company dominated.'],
                ['**Same input, same output**', 'No randomness, no clock, no request-dependent state anywhere in the ordering. A band in a bug report must reproduce exactly from its inputs.'],
              ],
            },
            items: [
              'DO NOT USE ROUND-ROBIN, which is what everyone reaches for first and what an earlier draft of the Blue zone specified. Taking one posting from each company in turn drains the small companies first and leaves the biggest one in an unbroken block at the TAIL. Measured on the worked example (12 · 7 · 4 · 4 · 3 · 3 postings across six companies): round-robin ends `MB10 · MB11 · MB12` — three cards from one employer in the final view. Across 2000 random pools round-robin breached the achievable limit **786** times, against **56** for an order satisfying this block. This is the single most likely wrong answer, so it is named here rather than left to be discovered in QA.',
              'IT ORDERS, IT DOES NOT FILTER. Nothing is capped, dropped, repeated or padded. Every posting that qualifies for the slot appears in the list exactly once, which is what lets a rotation sitting on top of it promise each posting an equal turn.',
              'WHEN ONE COMPANY OWNS NEARLY EVERYTHING, SHOW THAT. No branch, no fallback, no special case to write: at that concentration an even spread simply shows the concentration, and that is the truth of the data rather than a rendering fault. Any implementation that needs an `if` for this case is doing more than the rule asks.',
              'ONE VERIFIED WAY TO DO IT, for whoever would rather not derive one — **not binding, and not the requirement.** For a list of N postings in which a company holds n, place that company’s k-th posting (k from 0) at position `(k + 0.5) × N ÷ n`; sort everything by that position, breaking ties by company id then posting id. Four lines, no loop, no randomness. It is the version measured in the table above, so if svn-be ships something else, re-run those measurements against it.',
              'A REPAIR PASS WAS CONSIDERED AND DROPPED. Lifting the middle posting out of any three neighbours that share a company takes the 2.8% to zero, and it was specified between 19/11 and 23/11. It costs a hill-climbing loop — the only loop in the whole feature — to fix a case that is both rare and, where it happens, close to unavoidable anyway. Thu chose the simpler rule on 23/11. Re-add it only if the 2.8% is ever seen to matter.',
              'WHERE IT APPLIES: any placement whose content is a list of postings — the Blue zone band, Top search, the home-page rails. Each of those references this block. If a slot needs different behaviour, that is a reason to discuss it here, not to write a second ordering rule somewhere else.',
            ],
          },
          {
            label: 'THE BLUE ZONE’S TAG ROW — company tags, and a ROTATION that gives every job the same chance at the three visible cards',
            text: 'DECIDED 13/11/2026 (Thu), REWRITTEN 19/11/2026 once the client settled what this band is for. A row of tag chips sits between the band heading and its cards; clicking one swaps the cards underneath. The vocabulary is **company tags** — the same `company_highlight` catalogue the company-page strip is picked from — never job card tags and never a field of the posting itself. Only that catalogue carries the emoji each chip is drawn with, and an emoji on every chip IS the design.\n\n**What changed on 19/11, and why it matters more than it looks.** The band used to DEAL its jobs out between the chips so no two chips opened the same list. That optimised for variety BETWEEN tags. The client’s position is narrower and firmer: the only space that earns anything is **the three cards of the opening tag**, and every job in the band is owed the same chance of landing there. Anything behind an arrow press or a second chip click is a distant second. So the dealing rules are gone, replaced by a **rotation**: each tag holds its jobs in a fixed ring and the opening position moves on every page load, so that over a predictable number of loads every job has sat in the opening three. State the trade whenever this is explained — the old model guaranteed each tag opened a different set, and **the new one does not**. Equal exposure replaced variety on purpose.\n\n**HOW TO READ THIS BLOCK — changed 23/11/2026 (Thu).** The rows below say what must be TRUE of the band, not how to compute it. Rules 1–6 and 10–11 are product decisions and are binding as written. Rules 7–9 describe a RESULT; the arithmetic that reaches it is svn-be’s to choose, and the formulas that used to sit in those rows are now in the items underneath, labelled as one verified way. What is not negotiable is the ACCEPTANCE item: every line of it is observable from outside the code, each was written because a measurement found a way to get it wrong, and together they are what the client bought.',
            table: {
              cols: ['#', 'What must be true'],
              rows: [
                ['**1 · Which jobs are in the band**', 'Matching jobs whose product covers the Blue zone placement — unchanged, and not the tag row’s business. Nothing below ever adds or removes a job; it only decides the order the reader meets them in.'],
                ['**2 · The required tags**', 'CORRECTED 21/11/2026. **One or more** catalogue rows carry a **Required** flag, set in Master data, chosen from the rows already flagged as Search tags. **Required is a flag on a COMPANY TAG**: every company holds the flagged tags automatically, so **every posting inherits them** — the ones open now and every one created afterwards — and each Required tag therefore covers **every job in the band**. It is applied where the band is built, never stored on the job row and never as a per-company row, so the employer has nothing to add and nothing they could remove. This is what guarantees every job belongs to at least one tag, and it is why the old two-step Highlights fallback is **deleted outright** rather than merely left unused. Never zero: the system refuses to clear the last Required row.'],
                ['**2b · What each extra Required tag costs**', 'Each one covers the whole band, so it is also a chip that filters nothing. They take the first slots, so on a small band they crowd the rotating tags out — a 12-job band shows four chips, and three Required tags leave room for exactly one real filter. One or two is the working recommendation; HQ sees the count on the Master data toolbar. If the Required tags alone fill the row, that is what the row shows, and nothing rotates.'],
                ['**3 · Which other tags qualify**', 'The union of the **Search tags** of every company holding a job in the band. Drop any tag covering **fewer than 3** of those jobs. No ceiling — a tag covering the whole band still qualifies.'],
                ['**4 · How many chips are shown**', '`jobs in the band ÷ 3`, rounded down, **capped at 10**. Dividing by three is not arbitrary: three is how many cards are on screen at once. SHARPENED 23/11/2026, after svn-be asked what “fewer than 3” actually counts — the row is withheld when **either** of two things is true, because they catch different failures: `floor(jobs ÷ 3) < 3` (the band is too thin to be worth filtering), **or** fewer than 3 tags qualify at all, counting the Required ones (there is nothing to filter BY). Either one → `tags: []`, and the band renders as it does today.'],
                ['**4b · The slot count is a CEILING, not a quota**', 'Working out 8 slots and finding only 4 qualifying tags means the row shows the Required tags plus those 4. It does NOT mean withholding the row, and nothing is invented to pad it out. The row is withheld only by rule 4’s two conditions. Raised by svn-be on SRM-1538.'],
                ['**5 · Which chips, and in what order**', 'The **Required tags take the first slots**, in catalogue order, and the first of them is the chip selected on arrival. The remaining slots **rotate**, so that a company’s tag does not have to wait for the band to change before it is ever shown: within two or three page loads every qualifying tag has had its turn in the row. **No randomness anywhere** — the same request at the same load counter returns the same row, which is what makes a bug report reproducible.'],
                ['**6 · One chip is always selected**', 'The required tag on arrival. There is **no “All” chip and no unselected state** — KR has none, and showing the unfiltered band beside a filtered one is exactly what makes the absence of filtering visible.'],
                ['**7 · The order inside a ring**', 'One rule, written once for the whole site: **EVEN SPREAD BY COMPANY**, in its own block above. There is nothing special about this band — it orders its ring with the shared rule and adds no variation of its own. SIMPLIFIED 23/11/2026: this used to be three rules (even spread, a repair pass, and a skip while drawing). It is one.'],
                ['**8 · What the rotation has to achieve**', 'Three things, and the arithmetic that delivers them is svn-be’s choice. **(a) Every job reaches the opening three.** Over a bounded, predictable number of page loads — `ceil(N ÷ 3)` for a ring of N jobs — every job in that ring has sat in the three visible cards, and no job sits there twice before every other has sat there once. **(b) No job is stuck in one slot.** Across successive rounds each job must move through slot 1, slot 2 and slot 3; a job that always lands in the same position is a failure even if (a) holds. **(c) Three at a time, not ten.** The opening position moves by **3** per page load, not by the ten cards sent: at ten, only three jobs in every ten would ever reach a visible slot at all.'],
                ['**9 · The chips must not all open on the same jobs**', 'DECIDED 20/11/2026. Two different chips arriving on the same page should, as far as their overlap allows, open on different postings — otherwise the row looks like it does nothing. Whatever produces that difference must be **fixed per tag**: it may not be derived from the tag’s position in the row, because rule 5 moves those positions on every load and an offset moving with them would be reproducible by nobody. It costs fairness nothing — rule 8’s guarantees must still hold tag by tag.'],
                ['**10 · Ten cards, three to a page**', 'Up to ten cards from the opening position, served as carousel pages of 3 + 3 + 3 + 1. Nothing is skipped, repeated or re-ordered while drawing — the ring is already in the order the reader meets it.'],
                ['**11 · No counts on the chips**', 'KR shows none, and a count invites the wrong comparison: a chip over four jobs reads as worse than one over forty, when the rotation puts the same three cards on screen for both.'],
              ],
            },
            items: [
              'ACCEPTANCE — the whole feature is judged on these, and each one is here because a measurement found a way to get it wrong. **(1)** On a ring of 33, run `ceil(33 ÷ 3) = 11` consecutive page loads and collect the opening three of each: all 33 jobs appear, each exactly once. **(2)** Run the same test on a ring of **16** — not 33, not 30. Ring lengths one above a multiple of three are where the obvious cursor arithmetic collapses, and an implementation can pass every multiple of 3 while being completely broken. Test at least one N from {10, 16, 19, 22, 34}. **(3)** Over three consecutive rounds, every job has appeared in slot 1, in slot 2 and in slot 3. **(4)** Take the band’s full ordering and check every window of three: no window holds three postings from one company, unless one company holds more than half the ring. **(5)** The set of jobs the rotation runs over equals the set of jobs qualifying for the placement — nothing truncated. **(6)** Two page loads with the same inputs and the same load counter return byte-identical bands.',
              'ONE VERIFIED WAY TO SATISFY RULES 8 AND 9 — **not binding.** It is written down because the obvious version is wrong in a way that is hard to see, and because it is what the numbers quoted on this page were measured on. Rule 8: a round is `M = ceil(N ÷ 3)` page loads; inside a round the opening position steps 3, and each new round starts one slot later than the last — `start = (3 × (load mod M) + floor(load ÷ M)) mod N`. Rule 9: `offset = hash(tagId) mod N`, added to that start. If svn-be ships different arithmetic, the acceptance list above is still what it has to pass.',
              'THE TRAP IN RULE 8, kept because the broken version looks right. Rule 8 first read *advance 3 per load, plus one extra step whenever the opening position wraps*. That holds only when 3 divides N. Audited across every ring length from 3 to 300: whenever **N ≡ 1 (mod 3)** — N = 10, 16, 19, 22, 34 … — the opening position falls into a short orbit, never reaches most starts, and **every job stays frozen in one slot for ever**, the exact failure rule 8(b) exists to prevent. It passes on N = 33 and fails on N = 16, which is why acceptance (2) names the ring length to test.',
              'WHAT THE ROTATION BUYS, IN NUMBERS — on a band of 33 jobs across 6 companies: 11 page loads is one full round, and in those 11 loads **each of the 33 jobs sits in the opening three exactly once**. Not on average: exactly. Across successive rounds each job also visits slot 1, slot 2 and slot 3 in turn. With rule 9 in place the ten chips of the worked example open on **20.4** distinct jobs out of 30, against 17.5 without it. The client-facing explainer carries the whole worked example, bấm được: https://claude.ai/artifact/SV4xrNdEktZuvJLFXtCra2',
              'THE DOMINANT-EMPLOYER CASE — SETTLED 23/11/2026 BY REMOVING A RULE, not by adding one. A candidate searches “ngân hàng” and one bank holds 28 of the band’s 33 jobs. A round is 11 loads, each would need a job from somebody else to avoid three cards from one employer, so it needs 11 of them and only 5 exist: **“every job once per round” and “never three cards from one employer” cannot both hold.** The band used to force the second by skipping a company’s third card while drawing, which bought the look at a real price — each small employer’s job was shown about 600 times against 214 for each of the big one’s, so the advertiser who bought MORE inventory got FEWER impressions per posting. **That rule is now deleted.** Thu’s instruction on 23/11 is to show everything when the pool is that concentrated rather than fight it. So equal exposure is exact again at every size, nothing is skipped or repeated, and the only visible cost is three cards from one employer in the band where one employer genuinely owns almost everything — which is the truth of the data, not a rendering fault.',
              'RULES DELETED ON 19/11 — listed so nobody implements them from an older copy of this page or from the first version of the tickets: the shuffle-and-deal (old rule 5), poorest-tag-deals-first (5b), each-tag-prefers-the-employer-it-holds-least-of (5c), the opening tag must cover the most companies (3b — the Required tags replace it), and the two-step Highlights fallback (the Required tags make it unreachable). The ring plus a moving opening position does all of their work with one mechanism and far less code.',
              'THE PLACEMENT THIS BAND NEEDS DOES NOT EXIST YET — checked in svn-be on 23/11/2026, and nothing else creates it, so SRM-1746 now does. `docs/PLACEMENT_INVENTORY.md` lists exactly **one** placement on the search page, `SEARCH_TOP_JOBS`. The new one is **`SEARCH_PREMIUM`** (`page = SEARCH`, `format = CONTENT_POOL`, `fill_route = TIER`).',
              'TWO THINGS IN THE GENERIC PLACEMENT READER FIGHT THIS BAND, and both are silent. The reader limits its read to `pool_cap ?? items_shown` — on this placement that would truncate the set the rotation runs over, freezing every job past the cap out of it for ever, which is the one failure this whole model exists to prevent (acceptance 5). And it orders by `job.refreshed_at DESC` — freshness must not reach this band at all, because every job here is owed the same turn regardless of when it was last refreshed. Neither shows up as an error; both show up as a band that looks fine and is not.',
              'READ HOW THE BAND ACTUALLY DECIDES MEMBERSHIP BEFORE CHANGING IT, because the obvious description is wrong. The band does NOT read `bundle.is_premium`. It reads **`job.is_premium`** (V811), a column STAMPED onto the posting by `PremiumJobTagger` when it goes live or changes tier, and the band’s test is `job.is_premium` **AND** a live `job_placement` in its window. The stamp comes from two sources: a sale (package → invoice → posting → product) for new postings, and `legacy_product_mapping.premium` plus the per-posting override `legacy_job_premium` for migrated AMS postings. V813 then re-indexes Elasticsearch on every change of the flag.',
              'SO THE CHANGE IS SMALLER THAN IT LOOKS, AND ONE PART OF IT MUST NOT BE MADE AT ALL. Keep `job.is_premium`, the tagger, the V813 trigger, the ES path and the band’s read — change only what the tagger consults FOR NEW POSTINGS, from “the product sits in an approved premium bundle” to “the product covers `SEARCH_PREMIUM`”. **Leave the legacy routes alone.** V811’s own comment says the migration must put a group of postings in the band *whatever product they were mapped to, which a catalogue-wide rule cannot express* — and “the product covers this placement” IS a catalogue-wide rule. Replacing them would drop every migrated posting out of the band silently. Once the tagger runs on the placement, `bundle.is_premium` is dead and gets its own migration.',
              'COVER EXACTLY WHAT IS COVERED TODAY ON DAY ONE — the same product codes, `coverage_days = NULL`. Changing the mechanism and the reach in one step means a difference in the numbers has two possible causes and nobody can tell which. Hold the reach still and the before/after comparison must come out at **zero** difference, which is what proves the new mechanism right. Changing who gets in is then a data edit with no code behind it — which is the actual prize for moving to a placement at all.',
              'THE ROW IS FED BY TWO ADMIN SCREENS, neither of which existed before this, and they answer two different questions. **Master data → Company highlights** is HQ’s: the **Search tag** flag says which catalogue rows may be used at all, and the **Required** flag picks the one or more of those that every posting on the site carries. **The Company page tab** is per customer: each company’s own **Search tags**, at most 12, chosen only from flagged rows — and the Required ones are NOT in that picker, because no company holds them. Both must hold real data before this is switched on; the rules above have nothing to render otherwise.',
              'IMPRESSIONS COUNT WHAT WAS SEEN, NOT WHAT WAS SENT. One response carries up to ten tags × ten cards; the reader sees three. Count a card only while its tag is selected and it sits in the visible three, or every advertiser’s report inflates roughly tenfold. Log every tag click too — it is the only evidence of which tags anyone uses, and the only basis for pruning the flagged list later.',
              'SWITCHING TAGS TOUCHES NOTHING ELSE. No request, no URL change, no second search-log row, no movement in the result list below. The whole rotation arrives in the first response, so the swap is instant.',
              'ORDER OF DELIVERY: the Search tag flag and the Required flag, then the per-company picks, then svn-be, then svn-web. Spring drops an unknown `@RequestParam` in silence, so a front end ahead of its back end produces no error anywhere — just a row that does nothing.',
            ],
            warn: 'RESOLVED 20/11/2026 — **the chips used to open overlapping sets**: 17.5 distinct jobs out of 30 on the worked example, because every ring was built the same way and every one of them opened in the same place. Rule 9 fixes it to 20.4 / 30 for one line of code. An explicit cross-tag de-duplication pass would reach further and was rejected — it re-introduces the dealing complexity this rewrite removed, to buy variety that under the rotation model costs no job any exposure. Revisit only if the client raises it. · RESOLVED 19/11/2026, both raised by svn-be on SRM-1538 — (a) **anonymous postings** have no company and so inherit no company tags — and because Required is held by the COMPANY, that would leave them belonging to no tag at all, which is the hole the flag exists to close. So rule 2 carries an explicit carve-in: when the band is built, **a posting with no company is handed the Required tags anyway**. Worth confirming with svn-be whether an anonymous posting really has no `company_id`, or merely hides the name; (b) **how many jobs the band reads** — it reads IDS for the whole qualifying set, which is what the rings rotate over, and hydrates full job data only for the ≤ 100 ids that reach the response. The old 50-job read cap goes.',
          },
          {
            label: 'JOB SEARCH — gate → filter → score → band → order → tail, and relevance is ONLY what the candidate typed',
            text: 'How the result list is built when a candidate searches — six steps, in order. The paid tier matters at step 4 only, and only in the Recommended sort. The candidate’s own CV and match score are never used.',
            table: {
              cols: ['Step', 'What happens', 'Rule in plain words'],
              rows: [
                ['1 · Only live jobs', 'Drop everything that is not currently visible', 'The job must be Open, Exposure On, not past its deadline, and approved. Nothing else is excluded at this step — not salary, not industry, not experience.'],
                ['2 · Apply the filters', 'The boxes the candidate ticked', 'Inside one filter, any ticked value passes (OR). Across filters, all must pass (AND). The keyword is not a filter — it is handled in step 3.'],
                ['3 · Find the keyword', 'Which jobs match, and how well', 'Every word of the query must appear in at least one of: job title · skills · job category / role · company · description + requirements. Remember WHICH field matched — title is the best match, then skills, then category, then company, then description.'],
                ['4 · Group by paid tier', 'Recommended sort only', 'Top Job → Distinction → Basic Plus → Basic → Free. Only jobs matched in title, skills, category or company are grouped. A job matched only in description / requirements skips this step.'],
                ['5 · Order inside each group', 'Relevance first, then freshness', 'Title matches first, then skills, then category, then company. Description / requirements never decide the order inside a group — a job matched ONLY there is not in any group (see step 6). Ties: the job with the newest auto-refresh comes first. Editing a job does NOT count as a refresh.'],
                ['6 · The end of the list', 'Description-only matches', 'After all the groups, ordered by newest auto-refresh. The paid tier has no effect here.'],
              ],
            },
            items: [
              'Which fields count as searchable is written once — “Which fields the keyword matches”, on the module page. Do not copy the list anywhere else.',
              'Same text matching as skill typeahead: lowercase, accents ignored (“ke toan” finds Kế toán), punctuation ignored (“nodejs” finds Node.js).',
              'Words: all must match. Fields: any may match. “kế toán Hà Nội” needs both words, and each may sit in a different field. If nothing matches, retry with either word — and tell the candidate that happened.',
              'One company posting many similar jobs shows as one card plus “3 vị trí tương tự tại X”. Do this before step 4, or one employer fills the whole top group.',
              'The salary filter follows the salary contract: filter within one currency, never convert, always include “Thỏa thuận”.',
              'No randomness. The same URL gives the same order every time, so paging is stable.',
            ],
            warn: 'The candidate’s CV, preferences and match score are never used in search. Someone searching “kế toán” gets accounting jobs even if their CV is all backend engineering. The match score lives only in employer CV search and the recommendations feed.',
          },
          {
            label: 'THE THREE SORTS — bands belong to Recommended, and nothing else',
            text: 'Three sorts. Only “Recommended” uses the paid tiers. The other two are plain lists — no tiers, no paid priority — otherwise their names would mislead.',
            table: {
              cols: ['Sort', 'Paid tiers?', 'Order', 'Why this name'],
              rows: [
                ['Recommended (default)', 'Yes — the only one', 'Tier group → which field matched → newest auto-refresh. Description-only matches come at the very end.', 'It is our pick for the query: tier, relevance and freshness together. Renamed from “Mới cập nhật” on 2026-09-11 — a list that puts relevance first cannot honestly be called “last updated”.'],
                ['Date posted', 'No', 'Newest posting first — the date it went live. Auto-refresh does not move it.', 'It says “posted”, so it must be the posting date.'],
                ['Closing soonest', 'No', 'Earliest deadline first. Jobs with no deadline go last.', 'For candidates in a hurry.'],
              ],
            },
            items: [
              'Switching sort never changes WHICH jobs appear — only their order.',
              'There is no “pure relevance” sort, so there is no view with the paid tiers switched off. That is a deliberate business choice; the “Tin ưu tiên” badge is what keeps it honest.',
              'There is no salary sort in this version. ⚠️ Not decided by us — please confirm with the client. The salary rules already exist if it is wanted later.',
              'The chosen sort is part of the URL and stays when the candidate pages forward.',
            ],
          },
        ],
        states: ['Loading', 'No results (relaxation offered, and what was relaxed shown)', 'Has results — banded (Recommended)', 'Has results — flat (Date posted / Closing soonest)', 'Error / retry'],
        backend: {
          endpoints: ['GET /jobs/search?q=&filters…&sort=recommended|posted|closing&page='],
          integrations: ['Search index — facets with counts, VN ASCII folding, field-weighted relevance (see the module block “FILTER-ONLY and NEVER-INDEXED fields” for the index recommendation)', 'Saved jobs'],
          notes: 'The index returns, per hit, WHICH field matched best (title/skills/category/company/body) — stage 5 orders on that, and stage 4 needs it to decide band vs tail. A job leaves the index synchronously on Close / expiry / Exposure Off.',
        },
        acceptance: [
          'Every word of the query hits at least one searchable field for every returned job; body-only matches appear after all banded results.',
          'On Recommended, results are grouped Top Job → Distinction → Basic Plus → Basic → Free, ordered inside each band by field priority then last refreshed; paid cards carry the tier badge.',
          'Date posted and Closing soonest show no grouping and are unaffected by tier.',
          'Filters + sort + page are URL-encoded; the same URL yields the same order logged in or out; the order is stable across reloads.',
        ],
        openQuestions: [
          'SALARY SORT — absent in this version. Intentional? The currency contract already defines its behaviour; adding it later is cheap.',
          'AUTO-REFRESH CADENCE for Distinction and Top Job is undefined (only Basic = 15 days and Basic Plus = 10 days exist). Step 5 cannot ship for those two tiers until the client sets both.',
          'BAND SECTION HEADERS (labelled groups as in the KR reference) vs badges only — recommended, but a UI decision for the client.',
          'RESERVED PAGE-1 SLOT for the best unpaid declared-field match — recommended as insurance, but a commercial decision the client owns.',
          'SQL vs dedicated search engine — recommendation on the table (dedicated index, for VN ASCII folding + live facet counts + per-hit best-field). The SQL fallback costs the facet counts.',
        ],
      },
    },
    /* HOT100 — the one jobseeker page whose ORDER is the product. Every other
       page lists postings; this one ranks them, and the rank plus the movement
       marker beside it is what a candidate comes back for.

       The rule below is the 19/11/2026 rewrite. What the build does today is the
       first two sort keys of Stage A and nothing else, which never moves — which
       is why the ▲▼ column svn-web already renders shows "–" on every row of
       production. */
    {
      name: 'HOT100 — the daily ranking',
      slug: 'hot100',
      site: 'Jobseekers',
      scope: ['BE', 'FE'],
      ready: true,
      notes: 'Ranking rule rewritten 19/11/2026. Weights, points and window are admin configuration, not constants; w = 0 collapses position back to the tier order, which is NOT the board production shows today. Build orders by tier then refresh only, and the movement column is empty on production. Ticket: docs/tasks/hot100-ranking.md',
      mockup: 'js-hot100',
      detail: {
        description:
          'HOT100 (VI: Công ty hàng đầu, `/viec-lam/cong-ty-hang-dau`) is a RANKING of 100 postings, recomputed once a night and frozen for the day. It is the only jobseeker surface where the order is itself the content: the reader takes the position and the ▲▼ marker as a signal, not merely as a list order.\n\nThe rule has two halves that must not collapse into one. Posting tier decides WHICH 100 postings are on the board; a blend of tier and candidate interest decides WHERE each one sits on it. Position is 90% tier and 10% interest, so a posting drifts about ten places around the slot its package bought — enough that the board visibly moves every morning, not enough that a paid slot can be taken by a posting that went viral overnight.',
        userStory:
          'As a candidate I want the HOT100 to move from day to day so that it tells me something real — which postings people are actually reading and applying to — and as an employer I want the position I paid for to hold, so that the board stays worth buying.',
        keyPoints: [
          {
            vi: 'Gói dịch vụ chọn ra 100 tin. Ứng viên quyết định vị trí trong 100 tin đó.',
            en: 'Posting tier picks the 100. Candidate interest orders them inside it.',
          },
          {
            vi: 'Vị trí = (1 − w) × hạng theo gói + w × hạng theo tương tác. Admin nhập MỘT số w, mặc định 0,1. Đặt w = 0 thì vị trí quay về thuần theo gói — tắt bằng một ô, không cần phát hành lại.',
            en: 'Position = (1 − w) × tier rank + w × interest rank. An operator enters ONE number w, default 0.1. Setting w = 0 collapses position back to the tier order — one field, no release needed.',
          },
          {
            vi: 'Tính một lần mỗi đêm lúc 00:01 giờ VN, cố định cả ngày. Bảng đổi trong ngày thì mũi tên "so với hôm qua" thành vô nghĩa.',
            en: 'Computed once at 00:01 Asia/Ho_Chi_Minh and frozen for the day. A board that moves during the day makes its own ▲▼ column meaningless.',
          },
          {
            vi: 'Tin bằng điểm tương tác nhận CÙNG một thứ hạng — trung bình của khoảng vị trí nhóm đó chiếm.',
            en: 'Postings tied on interest share ONE rank, the average of the positions the tied group spans. This is the detail most likely to be got wrong, and it decides the whole board while traffic is low.',
          },
          {
            vi: '"new" nghĩa là mới vào bảng, không phải tin mới đăng, và chỉ hiện một lần duy nhất.',
            en: '"new" means new TO THE BOARD, not newly posted, and appears once in the life of a posting.',
          },
        ],
        requirements: [
          {
            label: 'STAGE A — which 101 postings are on the board, and their TIER RANK',
            text: 'Run over every posting in the system, not over a paid subset. Tier is a SORT key here, not a filter: a low-tier posting still reaches the board on a day when few high-tier postings are open.',
            table: {
              cols: ['Step', 'Rule'],
              rows: [
                ['A1 — filter', 'Posting is Open and exposed · application deadline not passed · posting display deadline not passed · company Active · company holds a legal identity (mst, or foreign_tax_id for a FOREIGN company).'],
                ['A2 — sort', '1. posting tier on the ladder, high to low. 2. last auto-refresh, newest first. 3. created last first — a tie-break only, carrying no meaning.'],
                ['A3 — company cap', 'Walk the sorted list top down; each company may take at most 10 postings. The 11th and beyond go to a waiting list and the slot passes to another employer. Collect 101, not 100 — see A5.'],
                ['A4 — fill back', 'If fewer than 101 were collected, take from the waiting list in A2 order until 101 is reached. If still short, the board renders the rows it has.'],
                ['A5 — lift the recommended one out', 'Of those 101, the one with the highest raw interest score (stage B) leaves the numbered list and becomes the recommended row. The remaining 100 are ranked 1..100. Taking 101 rather than 100 is deliberate: the board keeps a full hundred numbered rows whether or not a recommended posting exists.'],
              ],
            },
            items: [
              'THE ORDER AFTER A4 IS THE TIER RANK, and it is one of the two inputs to Stage C. A5 then lifts one posting out of that order and the remaining 100 are RENUMBERED 1..100, so the tier rank stage C works with runs 1 to 100 with no gap in it. Nothing is stored; it is recomputed every night.',
              'THE FILL-BACK IS NOT AN EDGE CASE. Six employers posting would yield 60 rows under the cap alone; without A4 the board is short every day until the market is wide.',
              'AUTO-REFRESH IS AUTOMATIC, NOT A BUTTON. A product carries a refresh policy (`product.refresh_policy`, a phase list of `everyDays`); a posting snapshots it at publish into `job.refresh_policy` and `next_refresh_at`, and the lifecycle sweep bumps `refreshed_at` when one falls due. No employer action is involved. So the second sort key is a property of the PACKAGE, not something a customer can trigger — which makes a package with a faster cadence genuinely worth more, and means that if NO product on production declares a cadence at all, this key never moves and candidate interest becomes the only thing that reorders the board. Which of the two is true on production has not been checked; the ticket carries it as a check.',
              'THE 10-PER-COMPANY CAP IS APPLIED WHILE SELECTING, not while ordering. Applied afterwards it only pushes a company\'s surplus down the board it already filled, which is not the rule. The cap is part 1 of the site-wide 10% rule — ten of a hundred rows — and it is the DISTANCE applied at the end of stage C that turns it into something a reader can see; see the spacing block below.',
              'THE TIER RANK IS A ROW NUMBER, NOT A CALCULATION. Sort every eligible posting by A2, apply A3, and the position a posting lands on IS its tier rank — first row 1, second row 2, on to 101. Nothing is added, multiplied or scaled.',
              'IT IS WORKED OUT ROW BY ROW in the block below, on the same four postings that stages B and C then use.',
              'NO TWO POSTINGS SHARE A TIER RANK. A2 ends on a creation-time tie-break precisely so the ordering is total. Tied ranks exist only on the interest side (stage B), which is why a value like 60.5 appears in that column and never in this one.',
            ],
            warn: 'DECIDED 19/11/2026 — there is NO paid-only gate in this stage. A posting with no package is eligible and simply sorts last. The build filters by placement today, and that is not an argument either way: this page is being rebuilt against this requirement, so what the current code happens to do settles nothing. The sales line is therefore “buy a package to sit HIGHER”, not “buy a package to APPEAR”. In practice the difference is small — with the guest limit at ten, the rows a visitor actually sees are the top of the tier order anyway, so a free posting reaching the board costs almost nothing.',
          },
          {
            label: 'WORKED EXAMPLE 1 of 3 — where a TIER RANK comes from',
            text: 'Four postings, P Q R S, run through all three stages of this requirement. Here is the first. Assume the ladder rungs are 300, 295, 291, 287, 280 and that on this night three open postings sit on rung 300, two on 295, four on 291, four on 287 and seven on 280. Stage A sorts them, and the row each one lands on IS its tier rank.',
            table: {
              cols: ['Rows', 'Rung', 'Which of the four lands here', 'Order inside the rung'],
              rows: [
                ['1 – 3', '300', '—', 'last refresh, newest first'],
                ['4 – 5', '295', '**P** is row 5', 'last refresh'],
                ['6 – 9', '291', '—', 'last refresh'],
                ['10 – 13', '287', '**R** is row 12, **Q** is row 13', 'R was refreshed an hour MORE RECENTLY than Q'],
                ['14 – 20', '280', '**S** is row 20', 'last refresh'],
              ],
            },
            items: [
              'READ OFF THE TIER RANKS: P 5, R 12, Q 13, S 20. Those are exactly the numbers in the tier column of stage C, and every one of them is a row number.',
              'R AND Q SIT ON THE SAME RUNG and still differ by a place, because last refresh separates them. That is the only thing ordering two postings on one rung — and the reason a package with a faster refresh cadence is worth more money.',
              'NOTHING HERE IS CALCULATED. No multiplying, no scaling. 287 and 300 decide which rung comes before which and are then finished with.',
            ],
          },
          {
            label: 'STAGE B — the INTEREST RANK, over those 101',
            text: 'Score only the 100 postings chosen in Stage A. Scoring the whole corpus would be work with nowhere to land, because Stage A has already settled membership.',
            table: {
              cols: ['Signal', 'Points', 'Counted only when'],
              rows: [
                ['Posting view', '1', 'It is a valid view — see the anti-gaming block below.'],
                ['Posting saved (scrap)', '3', 'The save is still in force, not undone.'],
                ['Application', '5', 'The application is still in force, not withdrawn or deleted.'],
              ],
            },
            items: [
              'WINDOW: the 7 days up to the end of yesterday. The window is itself the smoothing — one day in, one day out, so a single day moves the score by about a seventh. No second smoothing formula is applied on top; an earlier draft carried one and it only made the board slower to react while adding a stored value to maintain.',
              'SCORE ALL 101 collected in stage A, then rank the 100 that remain once A5 has lifted the recommended one out. A5 needs every raw score to know which posting to lift, so scoring runs first and ranking second.',
              'RANK THEM 1..100 by raw score, high to low. That ordering is the INTEREST RANK, the second input to Stage C.',
              'TIED POSTINGS SHARE ONE RANK, equal to the average of the positions the tied group spans. Twenty postings scoring above zero take ranks 1..20; the eighty on zero all span positions 21..100 and therefore all take rank 60.5.',
              'NOTHING IS STORED. The raw score is recomputable from source data at any time, so a posting that drops off the board and returns is scored exactly as if it had never left.',
            ],
            warn: 'Do NOT order tied postings arbitrarily to produce distinct ranks. While traffic is low most of the board scores zero, and arbitrary tie order would hand two identical postings ranks 21 and 100 — an 80-place gap invented out of nothing, which then moves them 8 places apart on the real board.',
          },
          {
            label: 'WORKED EXAMPLE 2 of 3 — where an INTEREST RANK comes from',
            text: 'The same four postings, second stage. Each raw score is the 7-day sum at 1 point a view, 3 a save, 5 an application. Assume twenty of the hundred scored above zero that week and the other eighty scored nothing at all — which is the normal shape of this board in its first months.',
            table: {
              cols: ['Posting', 'Views', 'Saves', 'Applications', 'Raw score', 'Interest rank'],
              rows: [
                ['**S**', '180', '20', '9', '180 + 60 + 45 = **285**', '1'],
                ['**Q**', '150', '14', '6', '150 + 42 + 30 = **222**', '2'],
                ['18 others that scored', '…', '…', '…', '221 down to 1', '3 … 20'],
                ['**P**, **R** and 78 more', '0', '0', '0', '**0**', '**60.5** — every one of them'],
              ],
            },
            items: [
              'READ OFF THE INTEREST RANKS: S 1, Q 2, P 60.5, R 60.5. Those are exactly the numbers in the interest column of stage C.',
              'WHERE 60.5 COMES FROM: the eighty postings tied on zero together occupy positions 21 to 100. The average of that span is (21 + 100) / 2 = 60.5, and all eighty take it. Nobody enters that number anywhere.',
              'P AND R SCORED NOTHING AND ARE STILL ON THE BOARD, because stage A put them there on their package, not on their popularity. Early on that is the ordinary case — and it is the whole reason the tier weight is 0.9.',
            ],
          },
          {
            label: 'STAGE C — the blend, which is the displayed position',
            text: 'WORKED EXAMPLE 3 of 3, and the rule itself. Position = ((1 − w) × tier rank) + (w × interest rank), with w defaulting to 0.1 — the arithmetic below is worked at that default. Sort ascending: the smaller number sits higher. Where two postings tie, the smaller tier rank wins. ONE step still follows — the company spacing pass, in the block below.\n\nBoth rank columns below are each posting’s POSITION in an ordering this job has already produced — the tier rank from stage A, the interest rank from stage B. Neither is a score anyone enters and neither is stored; both are recomputed every night. A fractional value like 60.5 is a TIED interest rank, the average of the span a tied group covers (stage B); the tier column never carries one, because stage A produces a total ordering. The four postings are the same P, Q, R, S the two blocks above worked out — every number in the two rank columns was read off those blocks, not chosen here.',
            table: {
              cols: ['Posting', 'Tier rank', 'Interest rank', 'Blend', 'Shown at'],
              rows: [
                ['P', '5', '60.5', '4.5 + 6.05 = 10.55', '1'],
                ['Q', '13', '2', '11.7 + 0.2 = 11.90', '2'],
                ['R', '12', '60.5', '10.8 + 6.05 = 16.85', '3'],
                ['S', '20', '1', '18 + 0.1 = 18.10', '4'],
              ],
            },
            items: [
              'READ Q AGAINST R, which is the whole point of the feature: R holds the BETTER package position — rank 12 against 13, the same rung refreshed an hour more recently — and still ends up below Q, because candidates engaged with Q and ignored R. One place of tier is worth 0.9; the distance between the best and the worst interest rank is worth about 9.9. Interest works.',
              'READ S AGAINST P: S is the most engaged posting on the entire board and still does not pass P, which sits FIFTEEN tier ranks above it. Interest buys about ten places and no more. Tier still decides.',
              'THE INTEREST TERM CONTRIBUTES AT MOST 10 POINTS on a 1..100 scale, so a posting moves about ten places around the slot its package bought. That ceiling is the whole point of the weight: it is the knob that sets how lively the board is, and it is the number the sales promise is written against.',
              'ONE NUMBER, NOT TWO. The operator sets w, the interest weight, between 0 and 1; the tier weight is whatever is left. Two separate fields can be set so they do not sum to 1, and nothing on screen would say so. See the admin configuration block below.',
              'MEMBERSHIP AND POSITION ARE TWO STEPS ON PURPOSE. A single scoring pass over the whole corpus — score every posting on tier and interest together, take the hundred best — was put forward on 20/11/2026 and rejected. The reason is that w HAS NO ABSOLUTE MEANING: the interest term spans w multiplied by the LENGTH OF THE LIST BEING RANKED. Over 100 rows, w = 0.1 buys about ten places. Over a corpus of 3,000 the same 0.1 buys about three hundred — and it drifts on its own, reaching a thousand places if the market grows to 9,000 postings with nobody touching the setting. To get a Saramin-KR amplitude in one pass, w would have to be about 0.003, a number no operator can reason about. Ranking over exactly 100 keeps w meaning one thing forever.',
              'THE PRICE OF THAT, stated rather than hidden: the posting at tier rank 101 is off the board however much candidates want it, and the one at 100 is on it however dead it is. Widening stage A to 300 and displaying the top hundred was offered as the middle ground on 20/11/2026 and declined, because it lets a paid posting be pushed off the board entirely by a cheaper one — which is the one thing sales cannot explain away.',
              'w = 1 WAS CONSIDERED AND REJECTED on 20/11/2026, on the reasoning that if stage A already gates on package then position could be pure interest. It does not follow, because STAGE A IS NOT A REAL GATE: free postings are eligible (decided 19/11), so in a thin market nearly everything reaches the board and the package buys nothing anyone can see. At w = 1 a free posting with thirty views outranks the top package in month one; the ten rows a signed-out reader sees lose any commercial claim; and the feedback loop has no tier anchor left to damp it, so the board can freeze around whatever happened to be popular first. The recommended row also loses its job, since nothing is buried any more. Pure interest and an open board are the pair that cannot both hold — one of the two has to give.',
              'w = 0 SWITCHES OFF THE INTEREST HALF — IT IS NOT AN UNDO FOR THIS TICKET. It collapses the blend back to the tier order, by editing one field rather than shipping a release. It does NOT restore today\'s board: the same work also drops the placement filter, lifts the recommended posting out and changes how company spacing is applied, and w reaches none of those. Undoing them is a release. Said plainly because the earlier wording promised a rollback and the team read it as one — the developer caught it on SRM-1708 and the client agreed the correction on 20/11/2026.',
              'NO FURTHER PASS. An earlier draft also spread employers apart so two neighbours never shared a company, and carried a minimum-score floor for the top 20. Both were dropped on 19/11/2026: position is the blend, full stop. A company may hold consecutive rows, at most 10 of them.',
              'A POSTING PUBLISHED TODAY NEEDS NO SPECIAL RULE. Its refresh timestamp is the newest there is, so it ranks high in Stage A; carrying the worst interest rank costs it about ten places. The cold-start problem solves itself, which is why no starting score is granted.',
            ],
            warn: 'TIER RANK IS A POSITION — 1, 2, 3 … 100 — and NEVER `product.display_order`. The ladder an operator sees in HQ Admin (Product settings ▸ Posting ladder) carries values like 300, 295, 291, 287, 280: those order the rungs against each other, they are not ranks. Put one into this formula and the tier term comes out tens of times too large, the interest term stops being able to move anything, and the board silently reproduces the exact order production serves today — no error, no warning, just the feature quietly not working. The same applies to the interest rank: it is the POSITION from stage B, not the raw score.',
          },
          {
            label: 'THE COMPANY SPACING PASS — one posting per company in any ten consecutive rows',
            text: 'SETTLED 29/11/2026, THE SECOND REVISION. The 23/11 wording was "two postings from one company never sit on adjacent rows", and it is too weak: forbidding a gap of zero still permits MB, X, MB, X, MB — five postings from one employer inside the ten rows a signed-out visitor sees. The client replaced it after looking at the live board, where one bank held 8 of the first 10 rows on all three views (unfiltered, entry, experienced) with runs of four and five adjacent. The rule is now a DISTANCE, and the cap and the distance are the same number.',
            table: {
              cols: ['Part', 'Rule'],
              rows: [
                ['1 — the cap, in stage A', 'One company holds at most 10% of the board\u2019s rows, never fewer than 1. A hundred rows means ten'],
                ['2 — the distance, end of stage C', 'One company holds AT MOST ONE POSTING IN ANY TEN CONSECUTIVE ROWS'],
                ['3 — the climb-down', 'Not enough other companies to hold that distance? Lower it \u2014 9, 8, 7 \u2026 \u2014 and take the largest distance the whole board can keep. Only when 1 is impossible do two postings of one company sit together. The board is never short and no posting is dropped'],
              ],
            },
            items: [
              'TEN IS NOT A NEW NUMBER. It is a hundred rows divided by the ten postings the cap allows — the reciprocal of part 1. Lower the cap to 5% later and the distance becomes 20 on its own; there are not two settings to keep in step, there is one. State it this way round or someone will \u201ctune\u201d one of them alone.',
              'THE DISTANCE IS WHAT MAKES THE CAP MEAN ANYTHING. A 10% cap over a hundred rows is satisfied by putting all ten at the top, which is exactly what production does today. Nobody reads a hundred rows; a signed-out visitor reads ten. A cap counted over a window nobody looks at is not a cap, and that is the defect the 23/11 wording left open.',
              'BUILD THE BOARD, DO NOT REPAIR IT. Walk row 1 to the last; at each row take the highest-scoring posting whose company has not appeared within the distance just computed, and when none qualifies take the highest-scoring posting left. A pass that walks an existing order patching collisions forward is NOT equivalent — it is not known to find a valid arrangement even when one exists.',
              'THE DISTANCE FOR A GIVEN NIGHT is min(10, floor((rows \u2212 1) \u00f7 (largest company\u2019s posting count \u2212 1))), never below 1, and skipped entirely when no company holds more than one posting. That one line replaces the \u201ctry 10, then 9, then 8\u201d loop.',
              'NO RANDOMNESS. The build shuffles today and that cannot be reused: this board carries numbered positions and a day-over-day arrow, so the same input must produce the same board every run. A random pass makes the arrow report movement the ranking never caused.',
              'THE ARROW IS COMPUTED ON THE POST-SPACING POSITION — what the reader actually sees — not on the blended order before it.',
              'IT APPLIES TO EVERY BOARD, the experience-filtered ones included. On 29/11 the unfiltered, entry and experienced boards were identical in shape, so fixing only the main board fixes nothing a visitor would notice.',
              'THE PRICE, STATED: a company\u2019s second-best posting falls from row 2 to about row 11. What the top of the board becomes is the best posting of each of the ten best companies rather than the eight best postings of one — which is the whole point, and it is what the first ten rows show.',
            ],
          },
          {
            label: 'THE RECOMMENDED SLOT — one pinned row above position 1',
            text: 'A single row drawn ABOVE the board, carrying a “Gợi ý” badge and NO position number and NO movement marker, because it is not a position on the board. It exists for the posting the blend is most likely to have buried: the one candidates engaged with most, which on a tier-led board can easily sit at 60.',
            table: {
              cols: ['Question', 'Rule'],
              rows: [
                ['Which posting fills it', 'The highest RAW interest score among the 101 selected in stage A. Ties are broken by the better tier rank.'],
                ['When nothing scores', 'The slot is not rendered at all. Badging a posting nobody opened empties the word in its first week — and in the first months most of the board will be on zero.'],
                ['How often it is chosen', 'Nightly, in the same job, right after stage B. It is not carried over from yesterday.'],
                ['How many slots', 'EXACTLY ONE, as Saramin KR draws it. Not a configurable count.'],
              ],
            },
            items: [
              'THE BADGE MEANS “candidates liked this”, NOT “this one paid more”. That was a real fork in the design and it was taken deliberately: an earlier draft proposed the badge as a place to show commercial value so the tier weight could fall later without losing the reason to buy. The client chose the candidate-facing meaning instead, so the badge is a reward for a good posting and carries no commercial promise. Do not quietly re-point it at tier.',
              'IT IS THE ONLY PART OF THIS PAGE THAT IS PURE INTEREST. Everything below it is 90% tier; this row is 100% candidates. That contrast is the point of having it.',
            ],
            warn: 'DECIDED 19/11/2026 — the chosen posting does NOT also keep a numbered row. Stage A collects 101 and this one is lifted out, so the numbered board is a full hundred either way. A reader never meets the same posting twice.',
          },
          {
            label: 'ADMIN CONFIGURATION — six fields, one screen',
            text: 'None of the numbers in this requirement may be a constant in code. They are the levers an operator pulls once real traffic arrives, and every one of them will be wrong on the first guess.',
            table: {
              cols: ['Field', 'Default', 'What moving it does'],
              rows: [
                ['Interest weight w', '0.1', 'How far a posting may drift from the slot its package bought — about 11 places at 0.1. The figure is NOT w times a hundred; see the item below. 0 switches the new rule off entirely.'],
                ['Points per view', '1', 'Raises or lowers the weight of mere curiosity.'],
                ['Points per save', '3', 'If saves turn out to say nothing in this market, drop it to 2.'],
                ['Points per application', '5', 'If applications turn out to be the only honest signal, raise it to 10.'],
                ['Scoring window, in days', '7', 'Shorter reacts faster and jumps more; longer is steadier and slower.'],
                ['Rows shown to a signed-out reader', '10', 'How much of the board a visitor sees before being asked to sign in. Raising it trades sign-ups for reach.'],
              ],
            },
            items: [
              'THE 1 / 3 / 5 SPLIT IS AN OPENING GUESS, not a measured one. It ranks the three signals by how much effort each takes a candidate: a view can be a misclick, a save is deliberate, an application costs real work and is what the employer is paying for. Nothing in this market has been measured yet, which is the reason the three are fields rather than literals.',
              'ONE SCREEN, SIX FIELDS. Splitting them across pages is how the weight ends up tuned by one team and the points by another.',
              'THE AMPLITUDE IS NOT LINEAR IN w. A posting can move at most 99w / (1 − w) places, because raising w also shrinks what a single tier place is worth — the denominator moves against you. So 0.1 gives about 11 places, 0.2 about 25, 0.3 about 42, 0.4 about 66, and at 0.5 the figure reaches 99: every posting can reach every row and the package ordering is fully overridable. An earlier version of this block said 0.3 was about thirty, which read w × 100 and forgot the denominator; it was wrong by a third, and the error grows with w.',
              'THAT NUMBER IS A CEILING, NOT THE DAILY MOVEMENT. It is the distance between the best and the worst interest rank, so a posting only travels it by going from the most engaged on the board to the least. The 7-day window means a real posting shifts a few places a day.',
              'CHANGING A FIELD TAKES EFFECT AT THE NEXT NIGHTLY RUN, not immediately. Say so on the screen, or the first operator to change a number will decide it did not work.',
            ],
          },
          {
            label: 'STAGE D — the movement marker, and what is stored',
            text: 'Compare today\'s board with the board stored last night, then store today\'s.',
            table: {
              cols: ['Case', 'Shows'],
              rows: [
                ['On yesterday\'s board, higher today', '▲ and the number of places gained'],
                ['On yesterday\'s board, lower today', '▼ and the number of places lost'],
                ['On yesterday\'s board, same position', '–'],
                ['Not on yesterday\'s board AND never on any board', 'new'],
                ['Not on yesterday\'s board BUT has been on one before', '–'],
                ['First night the job ever runs', '– on every row'],
                ['Any filter applied on the page', '– on every row'],
              ],
            },
            items: [
              'STORE TWO THINGS ONLY: the 100 postings with their positions, and, for a posting reaching the board for the first time, the date it first did. Scores are not stored.',
              'THE MOVEMENT IS BOUNDED AT 99 by the size of the board, so the marker can never read a three-digit number. In practice the weight holds it near ten.',
              '"new" IS SHOWN ONCE IN A POSTING LIFETIME. A posting hovering around position 100 enters and leaves repeatedly, and marking every return as new would show one posting as new three times in a week.',
              'ON THE FIRST NIGHT, every row reads "–". Marking all 100 as new would be true and useless.',
              'IF THE NIGHTLY JOB FAILS at any stage, keep yesterday\'s board, log, and alert. The page must never render empty because a scheduled job did not finish.',
            ],
            warn: '"new" means NEW TO THE BOARD, not newly posted. A posting published eight days ago shows "new" the first night it reaches the top 100. Any user-facing copy must say "mới vào bảng" or keep the English word — never "tin mới".',
          },
          {
            label: 'ANTI-GAMING — without this the ranking is an invitation',
            text: 'Three of the four rules below already have a writer in the build; the two view rules do not, and they are the ones that matter. A view today is an unconditional increment on opening the detail page.',
            table: {
              cols: ['Rule', 'State in build'],
              rows: [
                ['One person viewing one posting on one day counts as ONE view, however many times they open it', 'NOT BUILT — every page open increments'],
                ['A view from the employer account that owns the posting does not count', 'NOT BUILT'],
                ['A save that is undone stops counting', 'Trigger exists; verify it'],
                ['An application withdrawn or deleted stops counting', 'Trigger exists; verify it'],
              ],
            },
            warn: 'Ship the two view rules WITH the ranking, not after it. Without them an employer raises their own position by reloading their own posting, and the first time that is noticed the board loses the credibility the whole feature is built on.',
          },
          {
            label: 'THE GUEST LIMIT — ten rows signed out, a hundred signed in',
            text: 'A reader who is not signed in sees the FIRST TEN rows of whatever board is on screen; signing in reveals all hundred. It applies to the main board and to every filtered list alike — narrowing to one job category still shows ten rows of that narrower list.',
            table: {
              cols: ['Question', 'Rule'],
              rows: [
                ['What is limited', 'DISPLAY ONLY. The nightly job computes and stores all 100 positions exactly as before.'],
                ['Where the cut happens', 'At render time, on the row list the page already holds.'],
                ['Below row ten', 'An invitation to sign in — “Đăng nhập để xem đủ 100 tin”. NOT a blurred or faded teaser of rows 11–20.'],
                ['Movement markers', 'A signed-out reader still sees ▲▼ on the ten rows they can see.'],
                ['The recommended row', 'Still drawn. If the posting it names also sits below row ten, the signed-out reader simply does not meet it twice.'],
                ['The number ten', 'Configuration — the sixth field on the admin screen.'],
              ],
            },
            items: [
              'NEVER CUT AT COMPUTE TIME. If the nightly job stores ten rows instead of a hundred, every posting below ten has no position to be compared against tomorrow, and the whole board reads “new” the next morning. The stored board is always a hundred.',
              'CONFIRMED 19/11/2026 alongside this rule: a filtered list keeps the ordering it has today — tier, then last refresh, no interest scores, movement column empty. The reason given was that a filtered list always has a hundred postings to draw from, so there is no shortage to solve.',
            ],
            warn: 'SERVING A SEARCH ENGINE ALL HUNDRED WHILE A VISITOR SEES TEN IS CLOAKING, and Google penalises it. The concern behind the idea is real — if only ten rows are ever indexed, ninety paid postings quietly vanish from search — but a user-agent check is not the fix. Choose between Google’s paywalled-content structured data (the sanctioned way to show a crawler gated content), shipping all hundred rows in the HTML and gating them in the page, or accepting that ten rows are what gets indexed. This is an SEO decision with a penalty attached, not an implementation detail.',
          },
          {
            label: 'DURING THE DAY — what the page does between two nightly runs',
            table: {
              cols: ['Situation', 'Behaviour'],
              rows: [
                ['Page opened normally', 'Serve the board computed at 00:01. Do not recompute.'],
                ['A filter is applied (job category / province / education / company size)', 'Select a FRESH HUNDRED over all eligible postings that match the filter, ordered by tier then last refresh, renumbered from 1. Interest scores are NOT used. Settled 29/11 — see the item below.'],
                ['The experience toggle is used (Chưa có kinh nghiệm / Đã có kinh nghiệm)', 'Same as any other filter. It maps onto the `experience` facet svn-be already serves — `entry` for a posting that asks for none, `experienced` for one that asks for some — so no new field is needed. The two states are a FIFTH axis, drawn as a toggle rather than a tab. DECIDED 19/11/2026: there is NO “all” state — one of the two is always on, as Saramin KR draws it, so a reader never sees the whole board at once.'],
                ['While a filter is applied', 'The movement column reads "–" on every row.'],
              ],
            },
            items: [
              'A FILTERED LIST IS A DIFFERENT RANKING. Most of its rows were never scored, because scoring runs over the 101 the main board is built from; and it has no yesterday of its own to compare against. Both facts point the same way, which is why the column empties.',
              'EVERY FILTER IS ITS OWN FULL HUNDRED — settled 29/11/2026, following Saramin KR. Filtering is NOT the main hundred with the non-matching rows taken out; narrowing to one job category that way leaves three rows. It is a fresh selection over everything that matches, a hundred rows, RENUMBERED FROM 1. Fewer than a hundred only when the market does not hold that many matching postings, and nothing that fails the filter is ever added to pad the board.',
              'SO A POSTING OUTSIDE THE OVERALL TOP HUNDRED REACHES A FILTERED BOARD, which is the entire point. A posting ranked four-hundredth across the site may still be the best healthcare posting there is, and it has to sit at number 1 when a reader filters to healthcare. The filter answers "the hundred best postings IN this category", not "the postings from this category that happen to be in the overall hundred".',
              'THE PAGE IS CALLED HOT 100, which is the plain reason. A reader who filters to one category and gets seven rows concludes the category holds seven jobs; what actually happened is that the board was cut.',
              'THE 10% RULE APPLIES TO A FILTERED BOARD TOO, counted over that board: a hundred rows means a cap of ten and a distance of ten. The guest limit of ten rows is also taken from the filtered board, not from the main one.',
              'ONE FILTER GROUP AT A TIME. The four groups — job category, province, education, company size — are MUTUALLY EXCLUSIVE TABS, as on Saramin KR: choosing a value in one clears whatever was chosen in another, and inside a group only one value is active. The experience toggle is NOT one of the four: it is independent, always has one of its two sides on, and combines with whichever group is active. So a filtered board is always one value of one group crossed with one experience side — never "IT in Hanoi".',
              'THE REASON IS THE HUNDRED. Combining groups walks straight into the region where the market has nothing to give: "IT x Can Tho x college" may hold a dozen postings, and the always-a-hundred rule stops being keepable. One group at a time keeps every board wide enough to fill. Deeper narrowing belongs on the search page, which is built for it.',
              'IT COSTS MORE THAN FILTERING IN PLACE. Each filter press is a fresh hundred-row selection plus the company-spacing pass, not a filter over data already in hand. Measure it, and cache per filter if it drags.',
              'THE NIGHTLY CADENCE IS NOT A COST SAVING, it is the cadence of the data. The interest score is a 7-day sum, so an hour moves it by well under one percent; recomputing every five minutes would return the same board and spend the work to find that out.',
              'THE PRICE OF THE CADENCE, which sales must be told: a package bought at 09:00 reaches the board at 00:01 the next morning. Today it appears at once.',
            ],
          },
          {
            label: 'PAGE COPY — the title and the “?” tooltip',
            text: 'Both strings on this page are wrong today, and the tooltip is wrong twice over: it describes neither what the build does now nor what this rule does. New copy DECIDED 20/11/2026. Keys live in svn-web `dictionaries/{vi,en,ko}.json`.',
            table: {
              cols: ['Key', 'Today', 'Replace with'],
              rows: [
                ['`hotTitle`', '“Tin tuyển dụng phổ biến HOT100”', 'UNSETTLED — see the warning below. Ships in SRM-1709, not with the ranking work.'],
                ['`hotInfoDescription`', 'A chart of daily views and saves, “aggregated for 30 minutes from midnight”', 'The three lines below, one per language'],
              ],
            },
            items: [
              'VI — “Bảng 100 tin tuyển dụng nổi bật, chốt mỗi ngày lúc 0h. / Thứ hạng có tính đến lượt xem, lượt lưu và lượt ứng tuyển trong 7 ngày gần nhất. / ▲▼ so với hôm qua · “new” là tin lần đầu vào bảng.”',
              'EN — “100 standout job postings, fixed once a day at midnight. / Ranking takes into account views, saves and applications from the past 7 days. / ▲▼ is the change since yesterday · “new” means a first appearance on the chart.”',
              'KO — “매일 자정에 확정되는 주목할 만한 채용공고 100선입니다. / 순위는 최근 7일간의 조회수·스크랩수·지원수를 반영합니다. / ▲▼는 어제 대비 변동이며, “new”는 처음 차트에 진입한 공고입니다.”',
              'THE PHRASE THAT DOES THE WORK is “có tính đến” / “takes into account” / “반영합니다”. It is true — those three signals ARE counted — and it never claims they are the only ones. The old copy did claim that, which is what makes it a lie against a board that is 90% tier.',
              'WHAT THE COPY DELIBERATELY LEAVES OUT: the package tier, and the guest limit. Tier is commercial and belongs in the sales conversation, not in a tooltip written for candidates; the guest limit already explains itself in the sign-in block under row ten.',
              'THE “30 MINUTES FROM MIDNIGHT” SENTENCE GOES. It described a delay the nightly job does not have — the board is fixed in one run and served unchanged for the rest of the day.',
              'SHORT ON PURPOSE. A longer draft that spelled ▲▼ and “new” out as full sentences was rejected on 20/11/2026 in favour of this one, because the tooltip has to fit on a phone.',
            ],
            warn: 'THE PAGE TITLE IS NOT SETTLED AND IS NOT PART OF THIS WORK. SRM-1709, opened 19/11/2026, asks for the title “HOT 100” in capitals in every language WITH THE URL CHANGED TO MATCH; this requirement has said “Công ty hàng đầu” since the page was specified. One of the two is stale and the BA settles which. Either way the title and the URL ship in SRM-1709 — the ranking ticket must not touch `hotTitle`, because two tickets writing one key means one of them silently loses. A URL change also drags redirects and the SEO work behind it, which is a second reason it does not belong here.\n\nDO NOT WRITE “thứ hạng dựa trên lượt xem và lượt lưu”, in any language. That is the exact sentence this rewrite exists to remove: it names two of the three interest signals as THE basis of the ranking, when the ranking is 90% tier. Adding the application count to it changes nothing — it is still a promise the board does not keep, and the first candidate who checks will find a posting with fewer views sitting higher.',
          },
        ],
        states: [
          'First night — no stored board exists: every row shows "–", never "new".',
          'Nightly job failed or did not run: yesterday\'s board is served unchanged, with an alert raised. Never an empty page.',
          'Fewer than 101 eligible postings: render the rows there are; do not pad — the recommended row still comes out of that set, so the numbered board is one row shorter.',
          'Every posting on the board scoring zero: all 100 share one interest rank, so the board is exactly the tier order. This is the expected state for the first weeks.',
          'All 100 postings on one tier: the tier rank is settled by last refresh and the blend behaves normally.',
          'A posting closes or expires during the day: it stays on the board until the next run, shown in its closed state as the card already does.',
        ],
        backend: {
          endpoints: [
            'GET /api/{lang}/jobs/search?section=TRENDING_LATEST — the existing read path the page already uses.',
            'GET /api/{lang}/jobs/hot100/previous-ranks — already exists (V818): job id to position on yesterday\'s board.',
          ],
          notes:
            'Nothing new has to be collected. Daily views come from job_daily_snapshot (V541), which already records a running view total for every open posting at each day close, so one day of views is the difference between two consecutive rows; a day with no row counts as zero views rather than being bridged across. Saves and applications carry their own timestamps and are counted directly. The nightly job (Hot100RankSnapshotJob, cron 0 1 0 * * * Asia/Ho_Chi_Minh) and the snapshot table already exist and are reused — the board it stores simply becomes the output of Stage C instead of the current sort. One new stored value is needed: the date each posting first reached the board, which drives the "new" marker.',
        },
        acceptance: [
          'The nightly job runs at 00:01 Asia/Ho_Chi_Minh and stores the board for the day.',
          'No company holds more than 10 rows on the board.',
          'With few employers posting, the board still reaches 100 rows through the fill-back step.',
          'A low-tier posting reaches the board on a day when few high-tier postings are open.',
          'No two postings share a TIER rank — stage A produces a total ordering, so a fractional or repeated value can only ever appear in the interest column.',
          'Postings tied on interest score share one rank; with every posting on zero, the displayed order equals the tier order exactly.',
          'A day missing from job_daily_snapshot counts as zero views and is not bridged across two days.',
          'Displayed order matches the blend at the configured weight — 0.9 / 0.1 by default — with no pass applied after it.',
          'Two postings from one company may sit on consecutive rows.',
          'A posting published today sits in the upper half of the board rather than at the bottom.',
          'The interest weight can be changed in configuration without a release.',
          'A posting reaching the board for the first time shows "new"; a posting returning after an absence shows "–".',
          'On the first run, every row shows "–".',
          'Opening one posting ten times from one account on one day adds one view.',
          'An employer opening their own posting adds no view.',
          'With any filter applied, including the experience toggle, the movement column reads "–" on every row.',
          'The experience toggle narrows the board through the existing `experience` facet, not through a new field.',
          'Stage A collects 101 postings and the recommended one is lifted out of the numbered list, so the board is exactly 100 numbered rows whether or not a recommended posting exists.',
          'EXACTLY ONE recommended row is drawn — never two or three — and the count is not a configuration field.',
          'The recommended row shows the posting with the highest raw interest score, carries no position number, is not rendered at all on a day when every score is zero, and never also appears as a numbered row.',
          'The experience toggle has no “all” state: one of the two is always on, including on first load.',
          'Changing the interest weight in admin changes the board at the next nightly run and not before, and the screen says so.',
          'Setting the interest weight to 0 reproduces the tier order exactly — the same board production serves today.',
          'A signed-out reader sees ten rows and an invitation to sign in, with no faded teaser rows beneath them.',
          'A signed-out reader sees ten rows of a FILTERED list too, not ten rows of the main board.',
          'A signed-out reader still sees ▲▼ markers on those ten rows.',
          'The stored board still holds 100 positions on a day when every visitor saw ten, and the next morning only genuinely new postings read “new”.',
          'The ten is a configuration field, and raising it shows more rows without a release.',
          'If the nightly job fails, the page still serves yesterday\'s board.',
          'The “?” tooltip carries the decided copy in all three languages, and nowhere says the ranking is based on views and saves.',
        ],
        openQuestions: [
          'ROUTED 19/11/2026 TO THE DEVELOPER ON THIS TASK, who also owns SEO — the client was asked and handed it back as a technical call. How should a search engine see this board? Showing a crawler all hundred rows while a visitor sees ten is cloaking and carries a Google penalty; showing it ten means ninety paid postings are never indexed. The third way is Google’s paywalled-content structured data, which is the official exception to the cloaking rule rather than a way around it — and the only one of the three that both shows a crawler the full board and keeps the sign-in wall meaning anything, since shipping all hundred rows in the HTML leaves them readable in view-source. Whoever owns SEO should pick, because the failure mode of guessing is silent and surfaces months later.',
          'A way to cut that loop if it proves real: do not count a view that ARRIVED FROM this board. The score would then carry interest from search, the homepage, job details and outside links, and the board would stop feeding itself. It needs the source recorded on the view event, which is work nobody has costed; at w = 0.1 the loop is weak, so this is a question rather than a decision.',
          'The guest limit biases the interest signal this board collects: its own traffic now reaches only its top ten, so postings at 11–100 gather fewer views FROM THIS PAGE and score lower tomorrow, which keeps them below ten. Views arriving from search and from other lists dilute it, but the loop is real and worth watching once there is data.',
          'Position ten is now a commercial boundary. With w = 0.1 a posting ranked fifteenth by tier can enter the visible ten on interest, and one ranked eighth can fall out of it. Sales needs to know this before the first package is sold against it.',
        ],
      },
    },
    {
      name: 'Search suggestions — the dropdown under the search box',
      site: 'Jobseekers',
      scope: ['BE', 'FE'],
      ready: true,
      notes: 'The live list under the job search box while the candidate types or pastes. THREE groups, 2 rows each by default and 6 rows in total, in this order: companies (names) → keywords (job categories only) → jobs (titles of open postings). A group with fewer than 2 gives its rows to the others — jobs first, then companies, then keywords. Decided 2026-10-28 for SRM-1052, where a pasted job title showed “Không có kết quả” in the dropdown yet found the job on Enter.',
      detail: {
        requirements: [
          {
            label: '1 · Three groups, two rows each — Companies → Keywords → Jobs',
            text: 'Until 2026-10 the dropdown read **master data only**, so a title an employer typed (“Business Analyst (Fintech)”) could never appear in it — and the dropdown said “Không có kết quả” while Enter found the job. That is the bug in SRM-1052: two parts of one search box disagreeing.\n\nThe dropdown now reads three sources, shown as three groups in this order — **2 rows each by default, 6 rows at most in total** (rule 2 moves spare rows between groups).',
            table: {
              cols: ['Order', 'Group', 'Source', 'Base rows', 'Click opens'],
              rows: [
                ['1', '**Công ty** — Companies', 'Names of active companies with at least one open, named posting', '2', 'The **company detail page** `/companies/<slug>`'],
                ['2', '**Từ khoá** — Keywords', 'Master data — **job categories only**', '2', '`/search?category=<code>` — that category **applied as a filter**, the same link the job tags use'],
                ['3', '**Việc làm** — Jobs', 'Titles of OPEN, publicly visible postings', '2', 'That job’s **detail page** `/jobs/<slug>`'],
              ],
            },
            items: [
              '**DECIDED 2026-10-28 — 6 rows, 2 / 2 / 2 by default, in the order of the design “Search - Clicked & entered keyword”.** Replaces the earlier draft of 10 rows. The dropdown is a shortcut, not a results page: six rows fit without scrolling, and everything else is one Enter away.',
              '**KEYWORDS = JOB CATEGORIES ONLY.** Not occupation, specialisation, industry or skill. A category is broad, there are few of them, and each opens a large, clean list. Industry, skill and the narrower role levels stay reachable from the filter panel on the results page.',
              '**A JOB TITLE IS NEVER A KEYWORD ROW.** It appears only as a specific job that opens that job. Raw titles as search terms give rows like “UI UX Designer” and “UI/UX Designer” side by side.',
              '**LOCATIONS ARE NOT IN THE DROPDOWN.** The search bar has its own location picker; the build’s `location` suggestion group is dropped from this list.',
            ],
          },
          {
            label: '2 · A short group gives its rows to the others — Jobs, then Companies, then Keywords',
            text: '1. Each group first takes what it matched, **up to 2**.\n2. Spare rows = 6 − rows used.\n3. Spare rows go to the other groups in this order: **Jobs → Companies → Keywords**. A group takes as many as it still has before the next one gets any.\n4. Rows still spare → the list is simply shorter. Never pad it with rows that do not match what was typed.\n\nThe DISPLAY order never changes — Companies, Keywords, Jobs — only how many rows each group gets. A group with no match is hidden, heading and all.',
            table: {
              cols: ['Found (company / keyword / job)', 'Shown', 'Rows'],
              rows: [
                ['5 / 3 / 9', '**2 / 2 / 2**', '6 — every group has enough'],
                ['3 / **0** / 9', '2 / 0 / **4**', '6 — no keyword: its 2 rows go to Jobs'],
                ['**1** / 2 / 9', '1 / 2 / **3**', '6 — one company: its spare row goes to Jobs'],
                ['6 / **0** / **1**', '**5** / 0 / 1', '6 — Jobs have only 1, so the 3 spare rows go to Companies'],
                ['**0** / 5 / **0**', '0 / **5** / 0', '5 — only keywords match; Jobs and Companies have nothing to take, Keywords take the rest'],
                ['0 / 1 / 2', '0 / 1 / 2', '3 — nothing left anywhere, so the list is shorter'],
                ['0 / 0 / 0', '—', '0 — empty state (rule 3)'],
              ],
            },
            items: [
              '**WHAT COUNTS AS A MATCH** — the only gate, in every group: the name CONTAINS the query, ignoring Vietnamese accents (“ke toan” finds “Kế toán”), in either language (“accountant” finds “Kế toán”); and the row leads somewhere live — a company or category with ZERO open jobs is not a match.',
              '**WHY JOBS FIRST, KEYWORDS LAST:** a pasted or typed job title is what SRM-1052 was about, so jobs get the spare room first; there are only ~20 categories, so Keywords rarely have more to give anyway.',
              '**WHICH ROWS WIN inside a group:** name starts with the query → a word in it starts with the query → contains it. Ties: companies and categories by most open jobs; jobs by newest auto-refresh (the same tie rule as the results list).',
              '**NO DUPLICATE ROWS.** The same company, category or job never appears twice.',
            ],
          },
          {
            label: '3 · How the dropdown behaves',
            items: [
              '**EACH ROW:** Company — building icon + name, label **Công ty**. Keyword — search icon + category name. Job — briefcase icon + job title (one line, ellipsis), label **Việc làm**. The part matching the query is **bold**.',
              '**PASTING IS TYPING.** A pasted keyword triggers the same suggestions as a typed one — the SRM-1052 report was a paste.',
              '**STARTS AT 2 CHARACTERS.** One letter only returns noise.',
              '**ANONYMOUS POSTINGS (SRM-737)** appear in Jobs as a normal job row and NEVER make their employer appear in Companies or count toward its open jobs. Typing the real company name must not reveal them.',
              '**NO “KHÔNG CÓ KẾT QUẢ”.** The dropdown cannot know what a full search will find (Enter also reads descriptions and requirements), so it never claims there is nothing. With no suggestion it says **“Không có gợi ý cho ‘…’ — nhấn Enter để tìm”** / **“No suggestions for ‘…’ — press Enter to search”**.',
              '**ENTER WITHOUT PICKING A ROW** runs the full keyword search on what was typed — unchanged.',
              '**LOCATION CHIP** filters the Jobs group only. Companies and Keywords ignore it.',
              '**KEYBOARD:** ↑ ↓ move through all rows across groups, Enter opens the highlighted row, Esc closes.',
              '**UNCHANGED:** the panel footer (turn off suggestions · close), the followed-companies panel beside the list, and what shows before anything is typed.',
            ],
          },
        ],
      },
    },
    {
      name: 'Recommended jobs (NEW logic) — matched to a jobseeker’s profile',
      slug: 'recommended-jobs-new-logic',
      site: 'Logic',
      scope: ['BE', 'FE'],
      ready: true,
      notes: '✅ NEW LOGIC — BUILD FROM THIS PAGE. Supersedes → Recommended jobs (OLD logic), which is kept only for reference. JOBSEEKER ↔ JOB. The personal feed — “jobs for you”, from the profile and every CV. Needs a signed-in jobseeker. Not to be confused with Relevant jobs, which compares one job to another and needs nobody signed in.',
      detail: {
        requirements: [
          {
            label: '0 · The idea in one minute',
            text: 'If you only need the idea, read this section and stop.\n\nWe know two things about a jobseeker. **What they told us** — their profile, their work preference, their CV. And **what they actually do** — the jobs they open, save and apply to. Put the two together and you have a picture of the work they want.\n\nWe throw away everything they have already applied to or that has expired, score what is left against that picture, keep the **30 closest** — at most 3 from any one company — and spread those 30 across the four places on the site where recommendations appear. Only **Batch apply** shows them in strict score order, because that is the screen where getting the order right matters most.\n\nVN — Ghép “những gì ứng viên khai” với “những gì ứng viên thực sự bấm vào” thành một chân dung. Bỏ tin đã ứng tuyển / đã hết hạn **trước**, rồi mới chấm điểm phần còn lại so với chân dung đó, giữ 30 tin gần nhất (tối đa 3 tin một công ty), rồi rải ra 4 chỗ. Riêng Batch apply xếp đúng theo điểm.',
            table: {
              cols: ['Step', 'In one line', 'Detail in'],
              rows: [
                ['**1 · Who are they?**', 'What they declared **+** what their behaviour says. One wider set of roles, categories and cities.', 'sections 5 and 7'],
                ['**2 · Which jobs are even in the running?**', 'ONE query. It **drops** everything they already applied to, or that has expired — then **keeps** what matches that set. Nothing that will be thrown away is ever scored.', 'sections 4 and 6'],
                ['**3 · Which of those fit best?**', 'Score each survivor out of 100, keep the best 30, at most 3 from any one company.', 'sections 7 and 2'],
                ['**4 · Spread them out.**', 'The 30 are shuffled across the on-site surfaces — except Batch apply and the weekly email, which take them in score order.', 'section 2'],
              ],
            },
            items: [
              'THE FIVE PLACES RECOMMENDATIONS APPEAR: the end of **onboarding** · the **job detail** page · **Batch apply** · **My dashboard** · the weekly **Job Alert email**. One pool of 30 feeds all five, so a jobseeker does not meet the same six cards everywhere they go.\n\nTHE EMAIL IS THE FIFTH, AND IT IS A SERVER JOB — not a page. `RecommendationSurface` has had five values all along (`ONBOARDING`, `HOMEPAGE`, `AFTER_APPLY`, `JOB_ALERT`, `SEARCH`); this section used to name only four. The public recommendation endpoint **rejects** `surface=JOB_ALERT` outright, because answering it would let any signed-in client read the alert\u2019s pool — the one carrying the repeat filter — on demand. The email takes the pool in score order, like Batch apply, and the topic defaults **OFF**.\n\n`SEARCH` IS NOT A SIXTH PLACE. The value exists in the enum, but no screen asks for it: there is no recommendation strip on the search page, and the word `SEARCH` on that page is an analytics label for ordinary search results.\n\nVN — **Năm** chỗ, không phải bốn: onboarding · chi tiết job · Batch apply · My dashboard · email Job Alert hằng tuần. Email là một job chạy ngầm, API công khai từ chối `surface=JOB_ALERT`; email xếp theo đúng điểm như Batch apply và mặc định **TẮT**. `SEARCH` có trong enum nhưng không màn nào gọi — trang tìm việc không có khối gợi ý.',
              'WHY SHUFFLE AT ALL. Showing the same ranked list on four screens wastes three of them. Spreading one pool around means each surface shows something the jobseeker has not already scrolled past — and the pool is already the 30 best, so nothing poor gets through either way.',
              'WHY BATCH APPLY IS THE EXCEPTION. It is the screen where somebody ticks several jobs at once, so position really does decide what gets applied to. There the order is strictly by score, highest first, and nothing is shuffled.',
              'THE SCORE IS INTERNAL. The jobseeker never sees a percentage anywhere. It picks the 30 and orders Batch apply; that is all it does.',
            ],
          },
          {
            label: '1 · How we pick the jobs to show',
            text: 'Three stages: NARROW → SCORE → ARRANGE.\n\nREMOVING a job they already applied to, or that has expired is **not a fourth stage** — it happens inside the narrow query, in the same WHERE clause. Nothing that will be thrown away is ever scored.\n\nThe score is an internal number. The jobseeker never sees it — it only decides what order the cards come in.\n\nVN — Ba bước: thu hẹp → chấm điểm → sắp xếp. Việc **loại** tin đã nộp đơn / đã hết hạn nằm **ngay trong câu truy vấn thu hẹp**, không phải một bước riêng sau khi chấm. Điểm số chỉ dùng nội bộ để xếp thứ tự, ứng viên không nhìn thấy con số đó.',
            table: {
              cols: ['Stage', 'What happens', 'Written up in'],
              rows: [
                ['**1 · Narrow**', 'ONE database query, and it does two things at once. It **drops** every job they have already applied to (any status), or that is closed, expired, unexposed or from a company that is not public. Then it **keeps** what matches what they want and what they have been doing.', 'sections 4, 5 and 6'],
                ['**2 · Score**', 'Every job that survived gets a number from 0 to 100.', 'sections 7 and 9'],
                ['**3 · Arrange**', 'Keep the top 30, at most 3 per company, then shuffle them across the on-site surfaces — except Batch apply and the weekly email, which take them in score order.', 'section 2'],
              ],
            },
            items: [
              'WE USE WHAT THEY SAID **AND** WHAT THEY DID. Work preference and CV say what they want and what they can do. Their saves, views and applications say what they actually go for. The second one is new, and section 5 is where it is written up.',
              'WE NEVER HIDE THE LIST. Even a brand-new jobseeker still sees jobs — just less personalised ones, under the same heading as everybody else. Section 10.',
              'WE CALCULATE FRESH EVERY TIME and never store the list. Jobs expire and new ones arrive daily, so a stored list is wrong within hours.',
              'EVERY TIME THE FEED IS SHOWN, IT ALSO WRITES — one log row per card displayed. That log is the only way the score can ever be checked or improved. Section 16.',
            ],
          },
          {
            label: '2 · One pool of 30, shuffled across the surfaces',
            text: 'Scoring produces a ranked list. We do NOT then print the top 6 of that list on every screen.\n\nTHE RULE: keep the **top 30**, and let each surface draw from that pool in a shuffled order. The jobseeker meets different cards on the dashboard than on a job detail page, and all of them are still drawn from their own 30 best.\n\nTHE ONE EXCEPTION: **Batch apply** takes the pool in strict score order, highest first, with no shuffling.\n\nVN — Giữ 30 tin tốt nhất, rồi mỗi chỗ lấy ra theo thứ tự xáo trộn. Riêng Batch apply xếp đúng theo điểm, không xáo.',
            table: {
              cols: ['Surface', 'Order', 'Why'],
              rows: [
                ['End of **onboarding**', 'Shuffled', 'First impression. Variety matters more than precision — they have told us very little at this point anyway.'],
                ['**Job detail** page', 'Shuffled', 'Sits beside the job↔job list, which is already ordered. Two ranked lists on one page compete with each other.'],
                ['**My dashboard**', 'Shuffled', 'The screen they return to most. A list frozen in rank order looks dead on the third visit.'],
                ['**Batch apply**', '**Strict score order**', 'They tick several jobs at once here, so position decides what actually gets applied to. This is the one place rank has to be honest.'],
              ],
            },
            items: [
              'SEEDED SHUFFLE — REQUIRED. Never call a plain random function. The seed is **jobseeker id + today’s date + the surface** — and on the job detail page, the id of the job on screen as well. Then the order is **stable all day on a given screen** — they can find the card they saw this morning — **different on each screen** (the dashboard, a job detail page and the onboarding results deal three different sixes from the same 30, and every job detail page deals its own) and **different tomorrow**. A truly random order, or a reshuffle on every reload, means they can never go back to a job they half-remember, and we can never reproduce what they were shown when they complain. Decided 2026-11-04 — Thu asked whether the three screens should reshuffle on every view so the feed does not go stale; the answer is the surface in the seed, not randomness.\n\nVN — Seed = id ứng viên + ngày + màn hình (+ id tin đang xem ở job detail). Cùng màn hình thì cả ngày không đổi; khác màn hình thì khác thẻ; ngày mai đổi hết. Không xáo lại mỗi lần tải trang.',
              'WANT MORE VARIETY WITHIN A DAY? Do it with a control, not with randomness: an optional “Gợi ý khác →” on the dashboard rail deals the NEXT six in the same seeded order. Reproducible, and the jobseeker decides. Not in SRM-1338 — add it only if the log shows the six get exhausted.',
              'AT MOST 3 JOBS PER COMPANY — decided 17/11/2026 (Thu), on **Onboarding, Job detail and My dashboard**. Walk the scored list from the top and skip a job once that company already holds 3. Nothing is reordered, no score changes and no slot is reserved — a company that earns one place keeps one. It is a CAP, not a quota.\n\nWHY IT EXISTS: onboarding on prod showed five pages of six cards that were all MB Bank. The old “one company per row” only spaced the first few apart, and once the pool ran out of distinct companies the row filled with repeats anyway — so without a cap the whole pool can be one employer.\n\nWHERE 3 COMES FROM: it is **a tenth of the pool of 30**. That is how the number was CHOSEN, not how it is COMPUTED — **3 is a constant in the code**, and if the pool moves again the cap is re-decided by hand rather than recalculated. A live percentage would tighten exactly when the list is already short (10% of 8 surviving jobs is one), and each surface draws a different number of cards from the same pool, so it would mean a different count on every screen and could not be written as one testable rule. (v3 carried a cap of its own, `max(2, size ÷ 10)`; the v4 rewrite dropped it. This puts it back, as a plain number.)\n\nNOT ON BATCH APPLY — that list keeps every company; section 12f has its own, looser rule.\n\nVN — Tối đa 3 tin / công ty (≈ 10% của pool 30), áp cho Onboarding, Job detail, My dashboard. **3 là hằng số trong code, không phải công thức %.** Batch apply KHÔNG áp cap này (mục 12f).',
              'NO TWO JOBS FROM ONE COMPANY WITHIN SIX POSITIONS — decided 17/11/2026 (Thu). This REPLACES the old “one company per row of six”. A row is a layout, not a rule: on a phone a row is one card, so the old rule protected nothing there. Count POSITIONS in the list instead.\n\nTHE RULE: after the shuffle, build the list one position at a time. Take the highest-placed remaining job whose company has not appeared in the **last 5 positions**. Two jobs from one company therefore always sit at least 6 apart.\n\nWHAT IT GIVES YOU FOR FREE: a 6-card surface (Job detail, My dashboard) can never show one company twice — six positions apart does not fit inside six cards. On the 30-card onboarding list, paged 6 to a page, the two cards a company is allowed can never land on the same page. One rule, and both of the old guarantees survive.\n\nTHE ESCAPE HATCH STAYS AND IT IS CORRECT: when no remaining job qualifies, fill the position anyway rather than leave a hole that would shift every later card. Flag it on the log row. With the cap above it almost never fires.\n\nVN — Hai tin cùng công ty phải cách nhau ít nhất 6 vị trí. Luật này thay cho “một công ty một hàng” — hàng phụ thuộc vào bề ngang màn hình, vị trí thì không. Hệ quả: màn 6 thẻ không bao giờ lặp công ty; onboarding 6 thẻ/trang thì hai thẻ cùng công ty không bao giờ cùng một trang.',
              'REMOVE DUPLICATE POSTINGS BEFORE THE 30 IS CUT. Same company + same job title + same location = one job, keep the newest. Otherwise one job posted twice takes two of the 30 places.',
              '30 IS A SETTING, not a fixed rule. It wants to be large enough that four surfaces do not run out of distinct cards, and small enough that everything in it is genuinely a good match. It has moved twice: **80 → 50 on 16/11/2026** (80 reached too far down the list and let in postings that were plainly unrelated) and **50 → 30 on 17/11/2026**.\n\nKNOW WHAT 30 COSTS: the pool is now no larger than the two surfaces that ask for 30 cards — onboarding and Batch apply. For those two there is no reserve left to draw from, so they simply show what the pool holds, and after the cap above that is usually fewer than 30. The 6-card surfaces are unaffected. Move it again only when the log says so.',
            ],
          },
          {
            label: '4 · A job they applied to never comes back',
            text: 'Once a jobseeker has applied to a job, that job is gone from their recommendations. Permanently.\n\nIt does not matter what happened to the application afterwards — whether they withdrew it, the employer rejected it, or they were hired. Applied is applied.\n\nVN — Đã ứng tuyển là ẩn vĩnh viễn. Không quan tâm hồ sơ sau đó bị huỷ, bị từ chối hay đã trúng tuyển.',
            items: [
              'ONE CHECK, NOT A STATUS TABLE: does an application row exist for this jobseeker and this job? Yes → the job never appears in the feed again. There is nothing else to look at.',
              'THE SAME ANSWER ON EVERY SCREEN that asks this question — this feed, the relevant-jobs list on a job detail page, the Batch apply picker, and the “ẩn việc đã ứng tuyển” switch on Saved jobs. One definition — an application row EXISTS, whatever its status — no per-screen variation. (Relevant jobs 1c used to say “live applications only”; reconciled to this rule 2026-11-03.)',
              'HIDDEN IS NOT DELETED. The job still appears in search, on the company page, and in the jobseeker’s own “Việc làm đã ứng tuyển” list. It is only kept out of a feed whose whole purpose is “what to do next”.',
              'IT STILL COUNTS AS BEHAVIOUR. An application is the strongest signal we have about what this person wants, so the job’s role, category and city go on shaping their feed (section 5) even though the job itself is now hidden.',
              'NO “HIDE THIS JOB” FOR JOBSEEKERS — decided 20/11/2026 (Thu). Nothing on the jobseeker site lets somebody dismiss a recommended job, and nothing will. Every earlier mention of a dismissed job has been struck from this section.\n\nWHAT IS IN THE BUILD TODAY, AND HAS TO COME OUT. Backend: the `candidate_job_dismissal` table, the `NOT EXISTS` clause against it inside the narrow query, and the two endpoints `PUT` / `DELETE /me/job-recommendations/{jobId}/dismissed`. Frontend: `DismissJobButton` and `dismiss-job.api.ts` — rendered by exactly one component, `features/home/ui/recommended-for-you-section`, a homepage band that **left the page on 27/08/2026 and was never re-composed**. So the button has not been reachable on any screen for nearly three months, the table is empty, and that WHERE clause has never removed a single row.\n\nDEV ACTION: delete all of it. Dropping the clause cannot change a result, because the table it reads is empty.\n\nVN — Bỏ hẳn tính năng “ẩn job này” phía ứng viên. Nút ✕ có trong code nhưng nằm trong một khối đã bị gỡ khỏi trang chủ từ 27/08/2026, nên chưa bao giờ bấm được; bảng `candidate_job_dismissal` rỗng và mệnh đề lọc đó chưa từng loại dòng nào. Dev gỡ: bảng, mệnh đề trong câu truy vấn, hai API, và hai file FE.',
              'THE NARROW QUERY FILTERS ON **JOB CATEGORY**, NEVER ON INDUSTRY. Three master-data fields sit close enough to be mixed up, and only one of them is ever a filter: **job role** (`job_role` — “Senior Frontend Engineer”), **job category** (`job_category` — “Lập trình / Phần mềm”) and **industry** (`industry` — “Công nghệ thông tin”). The gate reads `job_category_link`, so a posting spanning two categories passes on either of them; `job.industry_id` never appears in a WHERE clause at all.\n\nWHY INDUSTRY IS STILL SCORED. It is a separate 5-point criterion. A job from any industry reaches scoring, so those points are the only thing that separates them — the gate is not doing it.\n\nAND THE CATEGORY GATE CAN BE OFF ENTIRELY. It switches on only when the jobseeker **declared** a role or a category; once on, it also admits what their behaviour inferred. Somebody who declared neither has no category gate, so every live job is scored for them.\n\nVN — Cổng lọc chỉ lọc theo **nghề** (`job_category`), **không bao giờ** lọc theo **ngành** (`industry`). Cổng chỉ bật khi ứng viên tự khai vị trí hoặc nghề; đã bật thì nhận cả tập suy từ hành vi. Chưa khai gì thì không có cổng nghề nào cả.',
              'REMOVE THEM IN THE NARROW QUERY — the same WHERE clause that picks the jobs worth scoring (section 1), alongside anything closed, expired or unexposed. NOT as a pass after scoring.\n\nTWO REASONS, and the second is the one that bites. **(1)** Scoring a job you are about to throw away is wasted work, once per CV, every time the feed is shown. **(2)** If the cut to 30 runs on a list that still holds applied jobs, the pool comes out SHORT: a jobseeker who applied to twenty jobs this month gets 10 real cards where they should have 30, and the feed quietly shrinks the more they use the product. The 30 must be 30 jobs they can actually apply to.',
            ],
          },
          {
            label: '5 · What we know about the jobseeker — what they SAID and what they DID',
            text: 'Until now the feed only read what the jobseeker TYPED: their work preference and their CV. That is one wizard, filled in once, often in a hurry.\n\nWhat they actually open, save and apply to describes them better — and we already store all three. Nothing new has to be collected.\n\nTHE RULE: behaviour does not replace what they typed. It ADDS to it. The result is a slightly wider set of job roles, categories and cities. The scoring in section 7 then runs exactly as before, on the wider set.\n\nVN — Hành vi KHÔNG thay thế những gì ứng viên khai, chỉ MỞ RỘNG thêm. Kết quả là tập job role / category / tỉnh thành rộng hơn một chút; cách chấm điểm giữ nguyên.',
            table: {
              cols: ['What they did', 'How many times before it counts', 'Why'],
              rows: [
                ['**Applied** to a job', '**1**', 'Applying takes real effort. One application is already a clear statement.'],
                ['**Saved** a job', '**1**', 'Nobody saves a job by accident either.'],
                ['**Opened** a job', '**3 different jobs**', 'One click means almost nothing — a title caught their eye. Three jobs of the same role is a pattern.'],
              ],
            },
            items: [
              'WHAT WE TAKE FROM EACH JOB THEY ACTED ON: its **job role**, its **category**, its **city**. Nothing else — not the salary, not the company, not the skills.',
              'ONLY THE LAST 90 DAYS. What somebody looked at a year ago is not what they want now.',
              'KEEP AT MOST 3 OF EACH — top 3 roles, top 3 categories, top 3 cities, by how often they appear. Without a limit the set grows until it matches everything, and the feed stops being personal at all.',
              'WORKED EXAMPLE. The jobseeker declared **Marketing · HCMC** in their profile. Over the last month they saved 2 accounting jobs and opened 5 more. **Kế toán** now joins their role set, so accounting jobs in HCMC start appearing beside the marketing ones — and we never had to ask them to go back and edit their profile.',
              'DO **NOT** ALSO GIVE BONUS POINTS FOR BEHAVIOUR. That would count the same evidence twice — once by widening the set, once by scoring it. Behaviour changes **which jobs are considered**, never **how a job is scored**.',
              'ONE MORE USE, AND ONLY ONE: when two jobs have the SAME score, show the one they have not opened yet first. A job they already looked at and walked away from should not take the top slot twice.',
              'NOTHING HERE NEEDS A NEW TABLE. `job_view`, `scrap` and `job_application` all exist today and the feed reads none of them. ⚠ One limit to design around: `job_view` keeps ONE row per (jobseeker, job) holding the LAST view time — so we can count how many DIFFERENT jobs they opened, never how many times they opened one.',
              'IT IS PERSONAL DATA. Behaviour is read to order one person’s own feed and for nothing else. It is never shown to employers, never joined into anything employer-facing, and never used to explain a card (“because you looked at…” is not copy we want to write).',
            ],
          },
          {
            label: '6 · Which jobs get scored at all — the filter, then the 500 limit',
            text: 'Stage 1 does not score every open job on the site. ONE query throws most of them away first, using only what the jobseeker picked in the **Work-preference wizard** — plus the categories and cities their behaviour added (section 5). Only what survives gets a score, and if more than **500** survive, the list is cut to 500 before scoring.\n\nVN — Bước 1 lọc bằng chính những gì ứng viên đã chọn trong wizard Work preference (cộng tập mở rộng từ hành vi, mục 5). Chỉ phần còn lại mới được chấm điểm; quá 500 thì cắt về 500 trước khi chấm.',
            table: {
              cols: ['Condition', 'Which Work-preference answer switches it on', 'What it does'],
              rows: [
                ['**The job is live**', 'None — always on', 'Status OPEN · not past its expiry date · not past its posting expiry · exposure switched on · company account ACTIVE. The same checks public search makes.'],
                ['**Category**', '**Step 1 — “What work”: the job role(s) they picked** (every role belongs to one category), or a desired category on My profile.\nPicked no role and no category → this condition is **OFF**.', 'The job must be linked (`job_category_link`) to at least one category in their set: the categories of their picked roles **∪** their desired category **∪** the top-3 categories their behaviour added (section 5).'],
                ['**Province**', '**Step 2 — “Where”: the location(s) they picked**, and the “sẵn sàng chuyển chỗ ở” tick (`open_to_relocate`, My profile) is OFF.\nPicked no location, or ticked “will relocate” → this condition is **OFF**; the city then only earns points (section 7).', 'The job’s province, or one of its company locations, must be in their set — their picked locations **∪** the top-3 cities their behaviour added — **OR the job is REMOTE**, which passes from anywhere.'],
                ['**Same category as the posting on screen**', 'Not a Work-preference answer — switched on by the **job detail** page only', 'The pool is narrowed to the categories of the posting they are reading. Nowhere else — NOT on Batch apply (decided 2026-11-03): the popup draws from the plain pool, because with 42 points on occupation the top of the pool is already the same field.'],
                ['**Everything else**', 'Never', 'Industry, contract type, work type, salary, years, education and skills are **not** filters — they only earn points (section 7). Filtering on them would hide jobs the jobseeker could still want.'],
              ],
            },
            items: [
              'WORKED EXAMPLE — LAN. Wizard step 1: **Frontend Developer** (category IT – Phần mềm). Step 2: **Hồ Chí Minh**, relocate not ticked. The site has 3,000 live jobs → 700 are linked to IT – Phần mềm → 260 of those are in HCM, have an HCM company location, or are remote. **260 jobs are scored**, nothing is cut. Last month she saved two jobs in Đà Nẵng, so section 5 adds Đà Nẵng to her cities and the province condition lets Đà Nẵng IT jobs through as well.',
              'WORKED EXAMPLE — MINH skipped the wizard. No role, no location → the category and province conditions are both OFF → all 3,000 live jobs pass → the cut below keeps 500. Someone who told us nothing gets the WIDEST pool, not the narrowest; it is just the least personal one.',
              'ONLY 18 SURVIVE → all 18 are scored and the pool is 18. 30 is a CEILING on the pool, never a target, and nothing is added to make it up to 30. Every surface still fills its row from those 18 (6 cards; Batch apply up to 30 — section 12).',
              'FEWER THAN 6 SURVIVE (one row) → WIDEN, in two steps — decided 2026-11-04. Step A: drop the province condition and run again (a Frontend job in Hà Nội or remote beats a random HCM job). Still under 6 → step B: drop the category condition too. Mark the list `relaxed` in the log; the heading does NOT change (section 10). The **job detail** page never widens — “jobs like this one” quietly becoming “any job at all” is worse than a short row, so it shows what it has.',
              '800 SURVIVE → CUT TO 500, AND THIS IS HOW — decided 2026-11-04. Order the survivors by **(1) the job has one of the roles in their set (declared + behaviour) — yes first, (2) publish date, newest first**, and keep the first 500. In Lan’s case: of 800 IT jobs in HCM, the 150 that are literally Frontend Developer go in first, then the 350 newest of the rest. The 300 thrown away had no role hit, so none of them could have scored more than 30 of the 42 occupation points anyway (section 7). One extra ORDER BY, no second score.',
              'FOR SOMEONE WITH NO ROLE AT ALL (Minh) that order is simply newest first — the best we can do for a person we know nothing about. Their pool gets personal by itself as section 5 picks up what they open, save and apply to.',
              'WRITE IT DOWN WHEN THE CUT HAPPENS. One flag on the log row (section 16) saying “more than 500 passed the filter”. It is the only way to learn whether the limit ever matters, and whether 500 should move.',
              '30 AND 500 ARE NAMED CONSTANTS in one place, not numbers scattered through queries. Either can move once the log says so; neither is an admin setting (section 16).',
              'WHY NOT SCORE ALL 800? The arithmetic is cheap — seven comparisons per job. The cost is READING 800 jobs with their roles, skills and locations, once per CV, every time the feed is shown (section 1 — it is never stored). 500 keeps that bounded; the order above keeps the RIGHT 500.',
            ],
          },
          {
            label: '7 · How the score is calculated',
            text: 'Seven signals, 100 points in total. ONE table: what each signal reads from the jobseeker, and what a job earns for matching it. The jobseeker has three sources and only the first is guaranteed — **Profile** (always there), **Work preference** (often empty), **CV** (often absent) — so the middle column lists everything we look at, and what to do when all of it is empty.\n\nThe point values are FIXED IN THE CODE, versioned. There is no admin screen for them (section 16).\n\nVN — Bảy tiêu chí, tổng 100. Mỗi dòng đọc ngang: lấy thông tin ứng viên từ đâu, rồi tin tuyển dụng khớp thì được bao nhiêu điểm. Trọng số cố định trong code, không có màn hình admin.',
            table: {
              cols: ['Signal', 'Points', 'From the jobseeker', 'What a job scores'],
              rows: [
                ['**Occupation & role**', '**42**',
                 '**Declared:** desired roles (≤3) + desired category.\n**Behaviour:** roles and categories of jobs they applied to, saved, or opened 3+ times (section 5) — used TOGETHER with declared, always.\n**Only if both are empty:** the job title and category of the latest position on their CV.',
                 'Same **role** → **42** declared / **34** inferred\nSame **Group**, other role → **30** / **24**\nSame **Category**, other group → **17** / **14**\nDifferent category → **0**'],
                ['**Location & work type**', '**20**',
                 '**Declared:** desired cities + work type (remote / hybrid / on-site).\n**Behaviour:** cities of jobs they applied to, saved, or opened 3+ times — used together with declared.\n**Only if both are empty:** the city on their Profile.',
                 'Right city **and** right work type → **20** declared / **16** inferred\nA **REMOTE** posting → **20**, from anywhere\nRight city, other work type → **14**\nNeighbouring province → **10**\nAny other province → **0**'],
                ['**Experience & level**', '**14**',
                 'Years of experience on their **Profile**.\n**If empty:** computed from the work history on their CV.',
                 'Inside the posting’s range → **14**\nPosting says “no experience required” → **14**\nUp to 2 years over → **10**\nUp to 1 year under → **7**\nMore than 2 years over → **5**\nMore than 1 year under → **0**\n\n**Posting states no year band but states a LEVEL** (most self-served postings — only ~22% carry a band): map their years to a rung with the 12d table — same rung → **14** · one rung apart → **7** · further → **0**\nNeither band nor level → **0** (section 9)'],
                ['**Salary**', '**12**',
                 'Desired salary + currency in their work preference.\n**No fallback** — nobody can guess this.',
                 'Inside the band, or the band is entirely above it → **12**\nAsking up to 10% over → **8**\nAsking 10–20% over → **4**\nEither side says “Thỏa thuận” → **6**\nAsking more than 20% over → **0**\nDifferent currencies → convert the JOB’s band with the admin-held rate first; no rate configured → **0**'],
                ['**Industry**', '**5**',
                 'Desired industries in their work preference.\n**If empty:** the industries of the companies on their CV.',
                 'The company’s industry is one they want → **5**\nA sibling industry under the same parent → **3**\nUnrelated → **0**\n\n**No inferred rung.** Industry is read from “Ngành mong muốn” and nowhere else (16/11/2026) — nothing is worked out from the CV, so the 4-point inferred step can never be reached.'],
                ['**Skills**', '**4**',
                 'The skills on their CV — ids from the one master list, never text.\n**No fallback.**',
                 'Every skill the posting asks for is on the CV → **4**\nSome of them → 4 × (matched ÷ required); a skill marked ESSENTIAL counts twice on both sides of that fraction\nNone in common → **0**'],
                ['**Education**', '**3**',
                 'The education on their CV.\n**No fallback.**',
                 'Meets or exceeds what is asked → **3**\nPosting says “no requirement” → **3**\nOne level below → **1**\nTwo or more levels below → **0**'],
                ['**Total**', '**100**', '', ''],
              ],
            },
            items: [
              'ONE RUNG ONLY, THE HIGHEST THAT APPLIES. Role and category are ONE signal — every job role belongs to exactly one category, so matching the role already matches the category; the rungs are steps on a ladder, never added up. Until SRM-1315 imports the new taxonomy there is no Group tier: build all four rungs and let Group return nothing (42 → 17 → 0); do not hard-code two.',
              'DECLARED vs INFERRED. A value the jobseeker TYPED scores the left number. A value we worked out — from behaviour, or from the “only if empty” line — scores 80% of it, rounded; they never said it, so we claim slightly less. Experience, salary, skills and education are read from one place and have one number each.',
              'THE ORDER PER SIGNAL, three steps: ① build the set from declared **and** behaviour together; ② only if that set is EMPTY, read the fallback line; ③ still nothing → the signal scores **0** (section 9). Behaviour widens WHICH jobs are considered and which values count as a match — it never adds bonus points on top (section 5).',
              'A POSTING WITH SEVERAL ROLES takes its best-scoring role, not an average. A different category scores 0 but is NOT excluded here — section 6 already narrowed the pool; do not add a second gate inside the score.',
              'OVER-QUALIFIED BEATS UNDER-QUALIFIED, on purpose: someone with 6 years against a 2–4 year posting can do the job; someone with 1 year cannot yet.',
              '“THỎA THUẬN” IS AN ANSWER, NOT A BLANK — 6 points, on either side. A salary field that is genuinely EMPTY scores 0.',
              'SALARY ACROSS CURRENCIES: convert the JOB’s band with the one rate an admin keeps in master data (1,200–1,800 USD × 25,000 = 30–45 triệu), then compare. Never compare raw numbers — 3,000 USD against “up to 30,000,000 ₫” would read as a match. Nobody is ever shown a converted figure, and every logged score carries the rate version. No rate configured → salary scores 0, never full points.',
              'SKILLS ARE 4 POINTS BECAUSE THE DATA IS NOT READY: 731 skill rows, zero aliases, skills authored for 26% of job roles, 3–5 skills from a typical parsed CV. The weight goes up by measurement — coverage past ~70% of roles with aliases in place — not by opinion. Skills rank, they never exclude. The ESSENTIAL flag comes from `occupation_skill` (per occupation, not per job); when skills go up, add a must-have checkbox to the job form. On the employer board ONLY, CV skills that did not resolve to the master list count as UNKNOWN and are redistributed — a chef whose trade has no vocabulary in our list must not rank as a blank CV.',
              'NEIGHBOURING PROVINCES need a small table in master data — roughly 10 pairs (HCMC ↔ Bình Dương / Đồng Nai / Long An, Hà Nội ↔ Bắc Ninh / Hưng Yên). Without it that rung scores 0 and somebody in Thủ Đức never sees a job in Dĩ An, 8 km away.',
              'ROUND ONCE, AT THE END. Round each signal and two jobs that matched identically differ by a point.',
              'THE JOBSEEKER NEVER SEES THE NUMBER — it sorts the cards and nothing else (section 10). The employer side runs the same calculation read from the other end, and there the number IS printed; section 9 says what changes on that one screen.',
            ],
          },
          {
            label: '8 · Worked example — Linh and three jobs, signal by signal',
            text: '**Linh** typed **Marketing Executive · Marketing · Hồ Chí Minh · 20 triệu** in her work preference. Her Profile says 3 years. Her CV carries Facebook Ads · Google Analytics · Content Writing, a Bachelor’s degree and a previous job at an e-commerce company; she never filled in a desired industry. In the last 90 days she applied to one job (Chuyên viên Marketing · Shopee), saved one (Content Marketing) and opened six — four of them in Bình Dương, two in e-commerce.\n\nEvery number below comes off the table in section 7. Read a row across: what Linh has, then what each job earns for it.\n\nVN — Cột “Linh” là những gì mình biết về cô ấy (tự khai, hành vi, CV); ba cột sau là từng tin ăn bao nhiêu điểm cho tiêu chí đó.',
            table: {
              cols: ['Signal', 'Linh', 'A · Content Marketing · Lazada · HCMC', 'B · Chuyên viên MKT · Lazada · Bình Dương', 'C · Marketing Executive · VNG · HCMC'],
              rows: [
                ['Occupation & role · 42', 'Typed: **Marketing Executive**. Behaviour: Chuyên viên Marketing (applied), Content Marketing (saved)', 'Content Marketing — right role, inferred → **34**', 'Chuyên viên MKT — right role, inferred → **34**', 'Marketing Executive — the role she TYPED → **42**'],
                ['Location · 20', 'Typed: **Hồ Chí Minh**. Behaviour: Bình Dương (opened 4 jobs there)', 'HCMC, declared → **20**', 'Bình Dương, inferred → 80% → **16**', 'HCMC, declared → **20**'],
                ['Experience · 14', '3 years (Profile)', 'wants 2–4 → **14**', 'wants 3–5 → **14**', 'wants 1–2, she is 1 year over → **10**'],
                ['Salary · 12', '20 triệu', '18–25 → **12**', '20–28 → **12**', 'caps at 16 — she asks 25% more → **0**'],
                ['Industry · 5', '**Nothing typed in “Ngành mong muốn”, and there is no fallback** — decided 16/11/2026: industry is read from that one field and nowhere else, so the e-commerce company on her CV is not used', '**0**', '**0**', '**0**'],
                ['Skills · 4', 'Facebook Ads · Google Analytics · Content Writing (CV)', '2 of the 3 asked → **2.7**', 'both asked → **4**', 'asks Google Ads → **0**'],
                ['Education · 3', 'Bachelor (CV)', 'Bachelor asked → **3**', '⚠ nothing stated → **0**, not redistributed', 'Bachelor asked → **3**'],
                ['**Total**', '', '**85.7 → 86**', '**80**', '**75**'],
              ],
            },
            items: [
              'JOB C KEEPS 42 OF ITS 75 FROM ONE FACT — Marketing Executive is the role Linh TYPED. Pay 25% short, not one skill in common, no industry points — nobody in this example gets any — and it still lands at 75: what she says she wants outranks almost everything else.',
              'JOBS A AND B SCORE 34, NOT 42 — right role, but learned from a job she applied to and one she saved. Inferred, so 80%. B is only in the list at all because of behaviour: Bình Dương is nowhere in her profile.',
              'JOB B LOSES 3 POINTS FOR A FIELD THE EMPLOYER LEFT BLANK, and they are NOT handed to the other signals. Spread them and B would read 80 ÷ 97 = **82%** instead of 80 — a higher number for having stated less. Here that is not enough to overtake A at 86; section 9 is the case where it does flip the order.',
              'ROUNDED ONCE: A is 85.7 → 86. The Shopee job she applied to is in none of the columns — applied is gone for good (section 4) — but its role is why A and B score 34 at all.',
              'WHAT SHE SEES: all three go into her pool of 30. Batch apply lists A, B, C in that order; the dashboard, job detail and onboarding draw their own shuffled cards from the same pool, and A and B are both Lazada, so they can never be within six positions of each other — on a six-card rail that means only one of them is ever on screen (section 2). No number is ever printed.',
            ],
          },
          {
            label: '9 · A signal with nothing to compare scores 0 — we never re-scale',
            text: 'This is the most important rule on the page.\n\nA signal with nothing to compare scores **0**, and the total is still out of 100. The points are never stretched to fill the gap.\n\nVN — Tiêu chí nào không so sánh được thì 0 điểm. KHÔNG chia lại điểm. Tổng luôn trên thang 100.',
            table: {
              cols: ['Signal', 'Job A — states everything', 'Job B — no experience / industry / education'],
              rows: [
                ['Occupation & role', '17 / 42 — same category, different group', '17 / 42'],
                ['Location & work type', '20 / 20', '20 / 20'],
                ['Experience & level', '0 / 14 — stated, did not match', '— not stated'],
                ['Salary', '12 / 12', '12 / 12'],
                ['Industry', '0 / 5 — stated, did not match', '— not stated'],
                ['Skills', '4 / 4', '4 / 4'],
                ['Education', '0 / 3 — stated, did not match', '— not stated'],
                ['**Points actually earned**', '**53**', '**53**'],
                ['**The rule — missing scores 0**', '53 / 100 = **53%**', '53 / 100 = **53%**'],
                ['If the points were stretched instead', '53 / 100 = 53%', '53 / 78 = **68%** — wrong'],
              ],
            },
            items: [
              'READ THE TWO COLUMNS AGAIN. Both jobs earned exactly **53 points** from exactly the same comparisons, so they must score the same. Stretching the points to fill the gap would put Job B 15 points ahead — not for being a better match, but for giving itself fewer chances to lose. That is why we do not do it: it REWARDS A JOB FOR STAYING SILENT.',
              'WHO THIS ACTUALLY AFFECTS. Every field on the job form is required, so a job created on the site always states everything. This rule exists for **migrated jobs**, which may arrive with gaps. Without it those migrated jobs float to the top of every feed — quietly, with nothing broken, nothing logged and nobody able to see why.',
              'A FIELD THE **JOBSEEKER** LEFT BLANK IS SCORED 0 TOO, and that costs nothing. A blank in their profile takes the same points off EVERY job, so the order does not move at all — and since they never see the number, a lower total is not something they can notice.',
              '⚠ THE EMPLOYER BOARD IS THE EXCEPTION, because there the number is printed next to a person. Two rules hold only on that screen. ① When FEWER THAN HALF the signals could be compared, show no percentage at all rather than a low one — an applicant with a thin profile must not read as a weak candidate. The back end already has a value meaning “nothing measurable”; this is what it is for. ② Keep the protection in section 7: when a CV’s skill terms failed to RESOLVE against our list — a chef, a driver, a site foreman — skills count as unknown and are redistributed, never scored as “no evidence”. Our data gap is not their fault.',
              'WHY THE EXCEPTION IS SAFE THERE BUT NOT HERE. On the feed we rank JOBS for one person, so a gap in the person affects every card equally and changes no order. On the employer board we rank PEOPLE for one job, so a gap in a person moves them against the others — which is exactly when re-scaling earns its keep.',
            ],
          },
          {
            label: '10 · If the jobseeker has not filled in everything',
            text: 'Not everyone completes their profile. The calculation does not change — there is simply less to compare, so the results are less accurate.\n\nTHE HEADING DOES NOT CHANGE EITHER. Each surface has ONE heading — the Figma’s wording for that screen (“Việc làm phù hợp với bạn” on My dashboard, “Recommended jobs” on the job detail) — and it never varies with how much we know about the person. No FOR_YOU / LIKE_YOUR_CV / MATCHING / FEATURED grades, no “relaxed” heading: the build’s four-grade heading is retired with this page.\n\nVN — Mỗi màn hình một tiêu đề cố định theo Figma. Không đổi theo lượng thông tin, không còn 4 cấp tiêu đề như build hiện tại.',
            table: {
              cols: ['The jobseeker has…', 'What the feed can judge', 'What carries the weight'],
              rows: [
                ['Profile only', 'Almost nothing — most signals score 0', 'Newest and most-applied-to jobs, in their city if the Profile states one'],
                ['Profile + work preference', 'What they WANT — right city, right field, right salary', 'Role, location, category, salary'],
                ['Profile + CV', 'What they CAN DO, plus role and city via the “if empty” lines in section 7', 'Role (from the CV’s job title), experience, skills, education'],
                ['Profile + work preference + CV', 'Everything — the full 100 points are reachable', 'All seven signals'],
                ['Any of the above, **plus 90 days of behaviour**', 'Wider and more accurate, without them typing anything', 'Roles, categories and cities learned from what they opened, saved and applied to (section 5)'],
              ],
            },
            items: [
              'WHY ONE HEADING. Wording that changes per jobseeker is a heading that has to be translated three ways, tested three ways, and explained to anyone who asks why their friend’s page says something different. The quality difference is already visible in the cards themselves.',
              'ASK FOR THE MISSING PIECE UNDER THE LIST instead — “Cho biết bạn muốn làm gì để nhận gợi ý chính xác hơn”. It is true, not a sales line: the score really does improve, and work preference also feeds employer search and job alerts.',
              'A HALF-FINISHED CV IS FINE. Fewer skills simply means fewer of the 4 skill points; nothing breaks and nothing is hidden.',
              'NO PERCENTAGE ON THE CARD, ever. The score orders the list and does nothing else.',
            ],
          },
          {
            label: '11 · SPECIAL CASE — the jobseeker has more than one CV',
            text: 'A jobseeker can have up to 3 CVs. One of them can be marked “let employers find me by this CV”. That mark is ONLY about employer search. It has nothing to do with recommendations.',
            table: {
              cols: ['Situation', 'What the recommendation feed does'],
              rows: [
                ['3 CVs, one is marked for employer search', 'Uses ALL 3 CVs. The mark is ignored here.'],
                ['3 CVs, none is marked', 'Uses all 3 CVs. Works exactly the same — nothing is missing.'],
                ['1 CV', 'Uses that CV.'],
                ['No CV at all', 'Uses the profile only. See section 10, first or second row.'],
                ['Account is set to Hidden', 'Still gets recommendations. Hidden only stops EMPLOYERS from finding them.'],
              ],
            },
            items: [
              'THE ARITHMETIC, since it is easy to picture wrongly: 3 CVs × 100 jobs = 300 score calculations. Then we COLLAPSE them — for each job keep only its best score — which leaves 100 jobs with one score each. We rank those 100. The list the jobseeker sees has at most 100 rows, never 300: a job appears ONCE, carrying the score of whichever CV suited it best. (3 CVs is the cap, so 300 is the worst case.)',
              'WORKED EXAMPLE: a jobseeker has a Developer CV and a Sales CV. A React job scores 88 against the Developer CV and 31 against the Sales CV → the job is listed once, at 88. An Account Manager job scores 24 and 79 → listed once, at 79. Both appear high in the same list, each judged by the CV that argues for it.',
              'Do NOT merge the CVs into one before scoring. Mixing a Developer CV and a Sales CV creates a profile that is neither, and the jobs recommended would fit neither.',
              'Show which CV matched, on the card: “Phù hợp với CV Business Developer của bạn”. Otherwise a mixed list looks random.',
              'We do NOT add a second setting like “choose a CV for recommendations”. It is one more thing to explain, most people would never touch it, and using all CVs is better anyway.',
              'Note: work preference is ONE record for the whole account, not one per CV. So all CVs share the same desired job role, city and salary. The CVs only differ in skills and experience.',
            ],
          },
          {
            label: '12 · Where recommended jobs appear',
            text: 'Four places, all fed from the same pool of 30 (section 2). Three of them shuffle it; Batch apply does not. The shuffle is seeded on jobseeker + date + surface (+ job id on job detail), so the three shuffled screens never deal the same six — section 2. Card counts are the Figma’s (SRM-1338), recorded here so the four screens stop quoting four different numbers.\n\nVN — Bốn chỗ, cùng lấy từ một pool 30 tin. Ba chỗ xáo trộn, riêng Batch apply xếp theo điểm. Số thẻ mỗi chỗ ghi trong bảng.',
            table: {
              cols: ['Page', 'Who sees it', 'Order', 'Cards', 'Note'],
              rows: [
                ['**End of onboarding** — section 1 of the results screen', 'Jobseekers who just finished the wizard', 'Shuffled', '**6 per page, 30 in all** (pager 1/5)', 'Built on the work preference they just typed. Read ONCE, after the answers are saved, then paged in the browser — the endpoint has no offset, and re-reading re-scores. Section 2 of that screen is a plain search on the roles AND locations they picked — 12a.'],
                ['**My dashboard** — “Việc làm phù hợp với bạn”', 'Every signed-in jobseeker', 'Shuffled', '**6**, carousel; each arrow click moves ONE card, not three', 'The screen they come back to. One rail — section 13.'],
                ['**Job detail** — “Recommended jobs”, below “Similar jobs”', 'Signed in: this feed. **Not signed in: Relevant jobs rows 7–12** (decided 2026-11-03)', 'Shuffled', '**6** rows', 'Relevant jobs draws FIRST — it is public and cached. This section then skips every id Relevant jobs is showing, so no card appears twice. Pool narrowed to the on-screen job’s category (section 6).'],
                ['**Batch apply** — the after-apply popup', 'The jobseeker who just applied', '**Strict score order**', 'Up to **30** rows, **5** ticked per batch', 'The one place rank is honest. NOT anchored on the applied job (section 6) and NOT fed by Relevant jobs — one feed, one popup. The popup itself: 12f.'],
              ],
            },
            items: [
              'A VISITOR WHO IS NOT SIGNED IN HAS NO PROFILE TO MATCH, so the job-detail “Recommended jobs” section cannot be personal for them. Rather than leave a hole in the page, it shows the NEXT six rows of the Relevant jobs list (rows 7–12 — that list already fetches ~12 for its own reasons), under a heading that does not claim to know them: “Có thể bạn quan tâm”. Everywhere else a visitor sees nothing from this feature.',
              'THE JOB DETAIL PAGE IS THE ONE PEOPLE CONFUSE. “Việc làm tương tự” compares the job on screen with other jobs and is the same for everybody. “Recommended jobs” compares the READER with other jobs. Same page, two questions, two specs — and ONE de-duplication rule: Relevant jobs claims first, this feed skips its ids.',
              'BATCH APPLY IS THE MOST IMPORTANT SURFACE and should be built first. It is the only one where the order directly decides what gets applied to, and the only one that does not shuffle.',
              'TWO MORE CONSUMERS EXIST IN THE BUILD — the keyword strip on the search page and the job-alert email. Both read this same feed today. They keep doing so (pool of 30, shuffled; the alert never repeats a job it already sent) and are NOT in SRM-1338’s scope.',
            ],
          },
          {
            label: '12a · ONBOARDING RESULTS — two sections, two sources',
            text: 'The results screen (“Based on what you entered, here are your best matches!”) has TWO lists, and they are not the same feature.\n\nCHANGED 2026-11-25 — section 2 filters by the LOCATIONS picked too; it widens one role at a time instead of always printing the single busiest one; and it finally has a ceiling, NINE jobs. CHANGED 2026-11-17 — it stopped widening to the category, and it disappears below three cards.\n\nVN — Màn kết quả onboarding có hai danh sách: trên là feed cá nhân (xáo trộn), dưới là tìm kiếm thuần theo ĐÚNG vị trí đã chọn VÀ ĐÚNG nơi muốn làm việc. Mở dần từng vị trí một, tối đa 9 tin. Tin đã hiện ở trên không hiện lại ở dưới. Còn dưới 3 tin thì ẩn hẳn cả khối.',
            table: {
              cols: ['Section', 'Source', 'Rule'],
              rows: [
                ['**1 · Best matches** — 6 per page, pager 1/5', 'This feed — the pool of 30, shuffled', 'Read once after the answers are saved; paged in the browser. The pool IS 30, so **five pages is the maximum** and the cap in section 2 often leaves fewer — never padded. One company can reach three of these 30 cards, but six positions apart means **never two on the same page**.'],
                ['**2 · “Jobs for {the roles taken in}”** — 3 per page, **9 in all**', 'A plain job SEARCH on the picked roles AND the picked locations, not the score', 'ONE search: every role picked in step 1 (≤3), every location picked in step 2, newest first, each job once. Drop every id section 1 is showing. Group what is left BY ROLE and take the biggest role alone — a second role joins only if the first cannot reach **9**, a third only if those two still cannot. The heading names exactly the roles taken in. Fewer than **3** jobs in all → do not render the section.'],
              ],
            },
            items: [
              'THE RIGHT ROLE IN THE WRONG PROVINCE IS NOT A MATCH. A jobseeker who said they want to work in Hồ Chí Minh cannot apply to the same job in Hà Nội, so a row that offers it is a row of jobs they will not open. Both answers from the wizard are filters here: role AND location, AND-ed. A posting that names no province at all does NOT appear here: `/jobs/search` matches a province either on the posting or on its work-location branch (svn-be job-search rulings §6). That is deliberately unlike the wizard counter in 12c, where a blank field never removes a job — the counter is encouragement before anyone has seen a posting, this row is a promise with a heading attached.',
              'ONE ROLE AT A TIME, WIDEST FIRST. Of the roles picked in step 1, the one with the most jobs LEFT AFTER the location filter and after section 1’s ids are removed goes in alone; ties go to the role they picked first. Only when that role cannot fill the row does the next-biggest join it, and only then the third. Counting the FILTERED remainder, not the role’s total openings, is the whole point — what matters is how much of this row the role can actually fill.',
              'THE THRESHOLD IS THE DISPLAY CAP, AND THAT IS WHAT KEEPS THE HEADING HONEST. The row shows at most NINE jobs, so nine is also the number a role must reach to stand alone. A second role is admitted only when the first fell short of nine, which means the shortfall is filled from that second role and it is guaranteed at least one visible card. Pick two different numbers — widen below five, show fifteen — and the guarantee is gone the same day: the heading names a role whose jobs all sit below the cut.',
              'NINE JOBS, THREE PER PAGE, THREE PAGES. Before this the row had no ceiling at all: it read up to 100 rows and paged them three at a time, which is a thirty-page pager on a screen that is seen ONCE, below the “finish your CV” button. Nine is three pages against section 1’s five — generous for a secondary row nobody scrolls back to.',
              'THE HEADING NAMES EXACTLY THE ROLES TAKEN IN — not all three picked, only the ones whose jobs are in the row. In the order they were taken, commas between and the word AND before the last: “Việc làm cho Hành chính marketing, Nhân viên kinh doanh và Content marketing”. Two roles take the conjunction and no comma (“A và B”); one role is just its name, which is the common case and keeps the heading short. EN builds say “and”.',
              'WHY WIDENING IS SAFE HERE AND WAS NOT SAFE ON 17/11. Widening to the category put jobs under a heading the jobseeker never asked for. Widening to their SECOND picked role puts jobs they asked for by name under a heading that names it. And this screen is seen exactly once — a reload hard-navigates home — so nobody can ever compare today’s heading with yesterday’s.',
              'EXACT ROLES ONLY — NEVER THE CATEGORY. Every card under the heading has to BE one of the roles named in it. This reverses the original rule (“the role’s rows first, then the rest of its category”), which existed to keep the row full and kept it full by putting the wrong jobs under a heading that promised otherwise.',
              'WHAT WENT WRONG, SEEN ON PRODUCTION 2026-11-17: somebody who picked **Hành chính marketing** got a row headed “Việc làm cho Hành chính marketing” holding ONE card — *Platform Operations Specialist*. Section 1 had already taken every real Hành chính marketing posting, so the only thing left to draw was category filler. The heading was the only part of the row still talking about marketing.',
              'THE CATEGORY IS NOT A NEAR MISS. The taxonomy is TWO levels — `job_category` (level 1) → `job_role` (level 2) — and one category holds roughly fifty roles; *Kinh doanh & Thương mại* holds 52. “The rest of the category” beside *Bán dịch vụ tài chính* is *Bán bất động sản* and *Vận hành Livestream*. The middle rung that would have allowed a gentle widening — Group, section 7 — has no data until SRM-1315, so there is nothing between the exact roles and all fifty.',
              'FEWER THAN 3 → NO SECTION AT ALL. The row is a three-column grid: one card leaves two empty columns and reads as a page that failed to load. Hiding it is already how the Blue zone band behaves (Job management → Job display — “hidden entirely when fewer than 3 jobs qualify”), so this is the site’s existing answer to the same problem, not a new idea. Count AFTER the role filter, the location filter and the removal of section 1’s ids — that removal is what empties the row in practice.',
              'NO SCORE, NO SHUFFLE, NO LOG in section 2 — it is a search result. Section 1 writes the recommendation log as usual (section 16).',
              'NOTHING PICKED IN STEP 1 → no section 2. NO LOCATION PICKED IN STEP 2 → the location filter simply does not run, and the roles alone decide. Section 1 still renders either way (section 6 — an empty profile has the widest pool).',
              'THE WIZARD COUNTER (12b, 12c) STAYS AT CATEGORY LEVEL, deliberately. It answers “is there a market for me?” before the jobseeker has seen a single posting, where a wide number is honest encouragement. This row answers “here are jobs of the kind you asked for, where you asked for them”, where a wide list is a broken promise. Two questions, two levels — do not “fix” the counter to match this change.',
              '⚠ THE BUILD DOES NOT DO THIS YET (checked 2026-11-25). Today it picks ONE role by its total openings, ignores the locations, has no ceiling, and renders from one card. The 17/11 half — exact role only, hidden below three — IS on dev already.',
            ],
          },
          {
            label: '12b · ONBOARDING — the two numbers in the wizard (steps 3 and 4)',
            warn: 'THIS COUNTER DOES NOT USE THE SCORE ON THIS PAGE. No CV, no profile, no weights, no threshold — it counts jobs that match the ANSWERS TYPED IN THE WIZARD, nothing else. It needs no sign-in, so the endpoint can be public. Everything above section 12 is about ranking jobs for a person; this is about counting jobs that fit a set of answers. Two different questions.',
            text: 'The wizard prints a number above the progress bar on **step 3** and **step 4** only. Steps 1, 2 and 5 carry a sentence with no number in it, and that is deliberate.\n\nEach banner reports everything answered **up to the previous step**. That is what the copy already says, and it means the number holds still while the person fills in the field in front of them instead of twitching as they type.\n\nVN — Chỉ có **hai con số**, ở bước 3 và bước 4. Mỗi con số tính trên những câu trả lời đã xong **trước bước đó** — nên nó đứng yên trong lúc ứng viên đang gõ, không nhảy liên tục.',
            table: {
              cols: ['', 'Shown on', 'Counts jobs matching'],
              rows: [
                ['**N₃**', 'Step 3 — years of experience', 'job role · industry · contract type · location — **steps 1 and 2**'],
                ['**N₄**', 'Step 4 — highest education', 'the same, **plus years of experience** — steps 1, 2 and **3**'],
              ],
            },
            items: [
              'STEP 4 CREDITS THE EXPERIENCE ANSWER, not the education one — read its own copy: “by reflecting the experience requirements”. Education is being answered ON step 4, so it cannot already be in step 4’s number.',
              'WHICH JOBS ARE COUNTABLE AT ALL — status OPEN · published · not expired · exposure on · company publicly active. Nothing else. No “already applied” rule is needed: the person signed up minutes ago.',
              'NO ACCOUNT NEEDED. This is a filter count over job fields, so there is no candidate to look up. **Make the endpoint public** — that removes the “not signed in, no number” failure mode completely.',
              'EDUCATION AND SALARY NEVER MOVE A NUMBER. They are answered on steps 4 and 5, and there is no banner after them. That is a consequence of having only two banners, not an oversight — section 12c says what to do about it.',
            ],
          },
          {
            label: '12c · The one rule the two numbers stand on',
            text: 'A job that leaves a field blank is **never removed by that field**. Only a STATED contradiction removes a job.\n\nThis is the whole design. Most VN postings leave industry, contract type and the experience band empty — under plain equality matching they would all vanish the moment somebody answers step 3, and N₄ would read 0 for everyone.\n\nVN — Tin nào **bỏ trống** một trường thì không bao giờ bị loại vì trường đó. Chỉ loại khi tin **ghi rõ** một điều trái với câu trả lời.',
            table: {
              cols: ['Criterion', 'Job field', 'A job is removed ONLY when'],
              rows: [
                ['Job role (≤3)', '`job_category_link`', 'its category is not the category of any picked role — matched at **category** level, not exact role'],
                ['Industry (≤3)', '`industry_id`', 'it **states** an industry and it is not one of theirs'],
                ['Contract type', '`contract_type_id`', 'it **states** one and it is not theirs'],
                ['Location (≤3)', '`province_code` / `city_codes` / `job_location_link`', 'it states provinces and none is picked — a **remote** job always survives'],
                ['Years (N₄ only)', 'see 12d', 'they are below what the posting asks — see the two sources in 12d'],
              ],
            },
            items: [
              'EVERY CRITERION IS AND-ED ACROSS FIELDS, OR-ED WITHIN ONE. Three cities means any of the three; three cities AND a role means both conditions.',
              'MATCH THE ROLE AT CATEGORY LEVEL, NOT EXACT ROLE. Exact-role matching returns numbers like 2. The category is the level the posting form actually enforces, so it is the level that can carry a count.',
              'OVER-QUALIFIED NEVER REMOVES. Somebody with more years than the posting asks for stays in the count. In VN postings an upper bound is the top of an advertised band, not a ceiling.',
              'THE NUMBER IS A FILTER COUNT AND MUST BE REPRODUCIBLE. The same conditions are a job-search URL: anybody — QA, the BA, the jobseeker — can open the job list with those filters and count the rows. A number nobody can check is a number nobody can fix.',
            ],
          },
          {
            label: '12d · Experience has TWO sources, not one',
            text: '`min_experience_years` is optional on the posting form and is empty on most self-served postings. If experience read only that column, N₄ would equal N₃ almost every time — and step 4 would claim “khớp chính xác hơn” while printing the same number as step 3.\n\nSo experience reads the year band FIRST and falls back to the posting’s **level** (`job_level_link`). The posting form collects it, a job may carry several levels, and — the part that makes this work — **empty levels already means “Any level”** on that form. A blank is not missing data to guess around; it is the employer saying any seniority is welcome.\n\nVN — Đọc dải năm kinh nghiệm trước; nếu tin không ghi thì đọc **cấp bậc**. Tin để trống cấp bậc nghĩa là “mọi cấp bậc” — đúng bằng luật “bỏ trống thì không loại”.',
            table: {
              cols: ['Order', 'Source', 'Removes a job when'],
              rows: [
                ['**1**', '`min_experience_years`', 'the person is **below** the stated minimum'],
                ['**2 — fallback**', '`job_level_link`', 'their rung is **two or more below** the lowest level stated. An **adjacent** rung survives.'],
                ['—', 'neither stated', '**Never.** “Any level” — the job stays in the count.'],
              ],
            },
            items: [
              'A JOB ONLY ESCAPES THE EXPERIENCE CRITERION when the employer said nothing about seniority in EITHER field. That is a far smaller set than “left the year band blank”.',
              'THE YEARS → RUNG MAPPING IS A PRODUCT DECISION, agreed once and written here — not improvised per screen. **Decided 2026-11-03**, on the real `job_level.sort_order` ladder (intern 1 · fresher 2 · junior 3 · mid 4 · senior 5 · lead 6 · manager 7 · director 8 · c-level 9): Fresher tick or 0 years → **fresher (2)** · under 1 year → **2** · 1–2 years → **junior (3)** · 3–4 → **mid (4)** · 5–7 → **senior (5)** · 8–11 → **lead (6)** · 12–14 → **manager (7)** · 15+ → **director (8)**. A posting with several levels compares against its LOWEST. The same table serves the match score (section 7, experience row) and the candidate score — one table, one place.',
              'ADJACENT SURVIVES deliberately. One rung apart is a stretch, not a mismatch; two rungs apart is an intern against a director. This is the same tolerance the match score already uses, so the two never disagree about who is under-qualified.',
              'CHECK THE COVERAGE BEFORE BUILDING. Count OPEN jobs with a year band, and OPEN jobs with at least one `job_level_link` row. If BOTH are near zero, no rule will separate the two numbers, and step 4 should carry no number at all — that is the one case where “the numbers are the same” is the right answer, and it has to be written here when it happens.',
            ],
          },
          {
            label: '12e · N₄ is never larger than N₃ — and what to do when they are equal',
            text: 'With AND filters, one more criterion can only ever remove jobs. **N₄ ≤ N₃, always.** The copy is already right about this: “khớp chính xác hơn” means more PRECISE, not more numerous.\n\nThe Figma mock shows 2 then 20 — the number going UP. Those are placeholders, recorded as such by the FE team when the banner was built. Do not implement a rule to make the number grow; with one filter set counted twice it cannot, and faking it is how the banner stops being checkable.\n\nVN — Con số ở bước 4 **không bao giờ lớn hơn** bước 3. Số 2 → 20 trong Figma chỉ là số minh hoạ.',
            warn: 'IF N₄ EQUALS N₃, STEP 4 SHOWS THE COUNT-FREE SENTENCE INSTEAD OF THE NUMBER. One display rule, no data needed, no lying. Two banners reading “20” and “20” while the second claims to be more accurate is the one outcome worth engineering against — the person can see that answering changed nothing, and concludes the whole wizard is decorative.',
            table: {
              cols: ['Situation', 'What the banner shows'],
              rows: [
                ['N₄ < N₃', 'The number, as designed.'],
                ['**N₄ = N₃**', '**The count-free sentence.** Step 4 stops claiming the answer changed something.'],
                ['N under 5 at either step', 'Drop the LOCATION filter, count nationwide, and **say so in the sentence**: “Chỉ có 3 tin ở Đà Nẵng — **128** tin trên cả nước.”'],
                ['Still nothing after widening', 'The count-free sentence. **Never print 0.**'],
                ['Nothing answered yet, or any error', 'The count-free sentence.'],
              ],
            },
            items: [
              'WIDENING IS ALLOWED ONLY WHEN THE SENTENCE DECLARES IT. Silently dropping a filter and reporting the bigger number is the banner lying about what it just measured. Saying “3 here, 128 nationwide” is simply a useful fact.',
              'NEVER PRINT 0 IN AN ONBOARDING WIZARD. It reads as a verdict on the person, on the second screen they have ever seen. Zero is an honest result of the calculation and still must not be the thing on screen.',
              'OPTIONAL — A THIRD NUMBER ON THE RESULTS SCREEN. Education and salary move neither banner. The results screen headline (“Chúng tôi đã tìm thấy … tin tuyển dụng tốt nhất”) is the one place all five answers can pay off, if we want them to count for something visible.',
              'DEBOUNCE ~300ms AND DISCARD OUT-OF-ORDER REPLIES — the count fires on every pick. Cap the count at 500 and display “500+”, so the banner can never turn into a full table scan.',
            ],
          },
          {
            label: '12f · BATCH APPLY — the after-apply popup itself',
            text: 'The popup that opens the moment an application is submitted (“Job application complete!”) lists this feed in strict score order and lets the candidate apply to several at once. Each row has to answer one question fast — “should I apply to this one too?”. Fields below; anything not listed is not on the row.\n\nMoved here from the Relevant jobs page on 2026-11-03: the popup is fed by THIS feed, not by job↔job similarity.\n\nVN — Popup sau khi nộp đơn lấy feed cá nhân, xếp đúng theo điểm. Không tick sẵn, tối đa 5 tin một lượt, footer ghi CV sẽ gửi.',
            table: {
              cols: ['Field', 'Reads from', 'Rule'],
              rows: [
                ['Checkbox', '—', 'Selects the row for the bulk button. **NOT pre-checked.** At most **5** ticked per batch — the sixth checkbox disables with a one-line hint.'],
                ['Job title', '`job.title` in the UI language', 'One line, ellipsis. Never wraps — the row height is fixed so the list scans.'],
                ['Company', '`company.name`', 'Second line, regular weight.'],
                ['Reason chips', 'The score’s own reasons for this row, highest-earning first', 'Up to **2** chips, positive signals only (“Cùng Hồ Chí Minh”, “Đúng vị trí mong muốn”, “2 kỹ năng chung”). Never a miss, never a chip for something the score ignores. No percentage.'],
                ['Salary', '`salaryType` · `salaryMin/Max` · `salaryCurrency`', 'Same rendering as every other job card: “Thỏa thuận”, or the band with its one-sided forms. One format across the product.'],
                ['Contract · work type · location', '`contractType` · `jobType` · provinces', '“Full-time · Hybrid · Hồ Chí Minh”. One line.'],
                ['Deadline', '`deadline`', '“Còn 29 ngày”. Amber at ≤ 3 days. Expired jobs never reach the list.'],
                ['Save', 'Saved jobs', 'Star toggle, same component as the job list. “Lưu tất cả việc làm” saves every visible row not yet saved; when every row is saved it flips to “Bỏ lưu tất cả”.'],
                ['Apply (per row)', '—', 'A single application for that row — one confirmation, the same email as a normal apply.'],
                ['Info strip', '—', '“Gợi ý theo hồ sơ của bạn — xếp theo mức phù hợp.” One sentence, the same words as the rule. NOT “similar to the one you applied for”.'],
              ],
            },
            items: [
              'SAME COMPANY NEVER TWICE IN A ROW — decided 17/11/2026 (Thu), and deliberately looser than the three shuffled surfaces. This list is ranked by score and that ranking has to survive, so there is **no per-company cap here**: a jobseeker may well meet four jobs from one employer, and on this screen that is useful rather than annoying.\n\nTHE RULE: walk the score order; if the next job is from the same company as the one just placed, look **at most 3 places further down** for one from a different company and take that instead. If those three are the same company too, accept the repeat and carry on. No card ever moves more than three places from its rank, so the order is still honestly the score order — and a long run of one employer will still occasionally put two side by side, which is accepted.\n\nVN — Không để hai tin cùng công ty liền nhau; tìm xuống tối đa 3 dòng để đổi chỗ, không thấy thì chấp nhận. Không giới hạn số tin / công ty ở đây.',
              'NOT PRE-CHECKED. Saramin KR and TopDev pre-check every suggested row, so one tap on the bulk button fires five applications the candidate may not have read. We start with nothing selected and the button shows the count: an accidental mass-apply is unrecoverable for the candidate, and low-intent applications flood the employer inbox.',
              'THE BULK BUTTON reads “Ứng tuyển (n) việc đã chọn”, disabled at n = 0, one confirmation, then ONE request that applies to each row in its own transaction and sends ONE confirmation email for the batch. The Korean label “Simultaneous support” is a machine translation of 동시지원 and must not ship.',
              'THE FOOTER NAMES THE CV THAT WILL BE SENT — “CV dùng để ứng tuyển: Frontend Engineer CV ✎”, defaulting to the CV used for the application just made. It MUST be a Qualified CV: if the candidate switches to one that is Not enough information or Can’t read, the bulk button disables and says why (“CV chưa đủ điều kiện”).',
              'SORT ON THE CLIENT, over the rows already fetched. “Matching” (default) is the order the feed sent — the score order; “Newest” re-sorts the same rows. Never re-fetch with a sort parameter: the feed would re-score and could hand back a different 30, deleting rows the candidate had ticked.',
              'THE LIST IS HIDDEN ONLY WHEN THE POOL IS EMPTY — the popup then shows the confirmation, the CV line and a **View my applications** link. With a pool, show what there is; two rows are an honest answer.',
              'REPLACE THE KOREAN “RESUME HIGHLIGHT” BANNER. That slot is worth keeping for ONE prompt: if the candidate’s CV search is OFF, show “Cho phép nhà tuyển dụng tìm thấy bạn →” linking to the My CVs toggle; hide it when already on.',
            ],
          },
          {
            label: '13 · MY DASHBOARD ① — “Việc làm phù hợp với bạn” (the score rail)',
            text: 'One rail, fed from the pool of 30 like every other surface.\n\nREWRITTEN 2026-11-03: the earlier text here was carried over from the OLD page and contradicted sections 2, 7 and 10 — it asked for a 50-point floor, a percentage and a reason line on the card, quoted the old weights (26 / 23 / 9 / 5) and a Language signal that no longer exists.\n\nVN — Một dải, lấy từ pool 30. Không sàn điểm, không in %, 6 thẻ, mỗi lần bấm mũi tên trượt đúng một thẻ.',
            table: {
              cols: ['Rule', 'Value'],
              rows: [
                ['Source', 'The pool of 30 (section 2), seeded shuffle — the same cards all day, different ones tomorrow'],
                ['Cards', '**6**, in a carousel showing 3; each arrow click moves ONE card (SRM-1338)'],
                ['Excluded', 'Applied (section 4) · saved jobs (they have their own rail)'],
                ['Floor', '**None.** The pool is already the 30 best; fewer than 6 in the pool → show fewer, never pad'],
                ['On the card', 'Title · company · level · deadline · Apply · star. **No percentage, no reason line** (section 10)'],
                ['Heading', '“Việc làm phù hợp với bạn” — fixed. Onboarding not done yet → the onboarding banner above the rail is the prompt; the rail still renders from whatever the profile has (section 10)'],
              ],
            },
            items: [
              'THE COMPANY RULES OF SECTION 2 APPLY HERE: at most 3 jobs per company in the pool, and two jobs from one company never within six positions of each other. Six cards is six positions, so in practice this rail never shows one company twice — on desktop or on a phone.',
              'NO “CV: {name}” LINE on the card for now — the build parses `matchedResumeId` but this page has no cheap way to print the CV’s name; section 11’s wording is the target for a surface that already holds the CV list.',
            ],
          },
          {
            label: '14 · MY DASHBOARD ② — “Tương tự việc bạn vừa xem” (the seeded rail)',
            text: 'DEFERRED — not in SRM-1338, and not drawn in the current Figma of My dashboard. Kept here as the design to reach for when a second rail is wanted, so it is not re-invented.',
            items: [
              'IF BUILT: one seed = a job the candidate VIEWED in the last ~7 days; the rail is that job’s → [Relevant jobs](/m/job-management/relevant-jobs-matched-to-another-job) list, unchanged (new logic: every posting scored, no category gate, 2 per company). The heading names the seed: “Tương tự: Senior Frontend Engineer · FPT Software”.',
              'EXCLUDED — the seed itself · applied (section 4) · saved. NO score on these cards; hide the rail below 3 cards rather than pad it; a new user with no views sees nothing here, and that is correct.',
            ],
          },
          {
            label: '15 · MY DASHBOARD — the rules that connect the two sections',
            text: 'Only relevant once section 14 is built. Two rules, both already used on the job detail page (section 12).',
            items: [
              'THE NARROW RAIL CLAIMS FIRST. Section ② has a tiny pool (one seed); section ① draws on the whole board. ② picks its cards, then ① skips those ids — the same order as Relevant jobs before this feed on a job detail page. ONE JOB APPEARS IN ONE SECTION ONLY.',
              'SECTION ② IS PERSONAL, THE LIST BEHIND IT IS NOT. Relevant jobs stays “the same list for everyone” and cached per job; what is personal is only WHICH job seeds it. Nobody should read this rail as a reason to make that cache per-user.',
            ],
          },
          {
            label: '16 · The log — the one thing we must build so the score can be improved',
            text: 'The point values in section 7 are our estimate. Some of them are wrong. This section is about how we find out WHICH.\n\nDECIDED: there is **no admin screen for the weights**. They live in the code, as a numbered version. Changing one is a code change, reviewed like any other.\n\nVN — Không làm màn hình admin cho trọng số; trọng số nằm trong code và có đánh số version. Nhưng BẮT BUỘC phải có log.',
            table: {
              cols: ['What', 'Build it?', 'Why'],
              rows: [
                ['The weights', 'In code, with a version number', 'A weight is part of the calculation, not a setting — see below.'],
                ['**The log**', '**Yes — Phase 1**', 'One row every time a job is SHOWN, plus what happened next. Without it the numbers stay a guess for the life of the product.'],
                ['A report over the log', 'Later', 'The log runs to millions of rows and nobody reads it by hand. But the TABLE has to exist from day one.'],
                ['Admin screen for the weights', '**No — remove it**', 'Dropped. The tab that exists in the build (`/system/general-settings?tab=recommended-jobs`) is REMOVED in SRM-1338; the weights move into code. The exchange-rate setting on that page stays.'],
                ['Admin screen for the VND/USD rate', 'Yes — keep', 'Different thing entirely: a rate is a number an operator maintains and reviews, not part of the formula.'],
              ],
            },
            items: [
              'WHY DROPPING THE WEIGHTS SCREEN IS RIGHT. Weights are not configuration — they are part of the calculation. Moving one changes what every score on the site means, so it deserves the review a code change gets, not a text box. A screen like this is also easy to get wrong in a way nobody notices: once the stored row and the code drift apart, the row is rejected for not totalling 100 and the screen goes on displaying numbers that are **not the ones being used**. A setting nobody can trust is worse than no setting.',
              'KEEP THE VERSION NUMBER even with no screen. Every score that is stored or logged carries the version that produced it. Without that, “why did my match drop from 92 to 84 after Tuesday’s release” has no answer.',
              'THE LOG ROW — candidateId · jobId · score · weightVersion · rateVersion · which page (homepage / job detail / after apply / onboarding) · **position in the list** · **whether the 500-job limit was hit** (section 6) · shown at · clicked yes/no · applied yes/no.',
              'POSITION IS NOT OPTIONAL. Cards at the top get clicked more whatever they score, so without position a good SCORE cannot be told apart from a good SLOT — and every conclusion drawn from this log depends on telling them apart.',
              'THE THREE QUESTIONS IT ANSWERS, which are the whole reason to build it. ① **Does the score work** — if jobs scored 90+ are applied to no more often than jobs scored 70, a weight is wrong. ② **Which signal earns its points** — compare applications on jobs that matched mainly on role against those that matched mainly on location. ③ **Was a change an improvement** — move one weight, ship it, compare the next period against the last.',
              'IT IS PERSONAL DATA. It records what a named person was shown and what they did. Keep roughly 12 months, then delete. Never exposed to employers and never joined into anything employer-facing.',
              'BUILD IT IN PHASE 1, even though nobody looks at it until the report exists. Adding the log later means throwing away every month of data from before it existed — which is precisely the data needed to justify the first tuning round.',
            ],
          },
        ],
      },
    },
    {
      name: 'Recommended jobs (OLD logic) — matched to a jobseeker’s profile',
      // The slug is PINNED to what the name used to slugify to, so every link already
      // shared with the client and the dev team still lands on this page.
      slug: 'recommended-jobs-matched-to-a-jobseeker-s-profile',
      site: 'Logic',
      scope: ['BE', 'FE'],
      ready: true,
      notes: '⚠ OLD LOGIC — KEPT FOR REFERENCE ONLY, do not build from this page. The design we are building is → Recommended jobs (NEW logic). JOBSEEKER ↔ JOB. The personal feed — “jobs for you”, from the profile and every CV. Needs a signed-in jobseeker. Not to be confused with Relevant jobs, which compares one job to another and needs nobody signed in.',
      detail: {
        requirements: [
          {
            label: '0 · This page is the OLD logic, kept for reference',
            text: 'Nothing on this page is being built. It is here so the reasoning behind the earlier design stays readable — the weights, the renormalise rule and the four different headings.',
            warn: 'DO NOT IMPLEMENT FROM THIS PAGE. The current design is → [Recommended jobs (NEW logic)](/m/job-management/recommended-jobs-new-logic). Where the two disagree, the NEW page wins.',
            items: [
              'WHAT CHANGED, in one line each, so you know why to look at the other page. Role and category became ONE signal on a four-rung Category › Group › Role ladder. A signal with nothing to compare now scores 0 instead of having its points redistributed. Behaviour — views, saves, applications — now widens what the jobseeker is matched against. The admin weights screen is gone. The four headings became one.',
            ],
          },
          {
            label: '1 · How we pick the jobs to show',
            text: 'We give every open job a score from 0 to 100 for this jobseeker, then show the highest first. It is the same score the employer side uses to rank applicants — one calculation, read from the other direction. Section 2 below shows exactly how the score is worked out.',
            table: {
              cols: ['Step', 'What we do'],
              rows: [
                ['1', 'Take the jobseeker’s profile (basic info + work preference) and all of their CVs.'],
                ['2', 'Take every job that is open, not expired, and approved.'],
                ['3', 'Score each job against the jobseeker. Higher score = better fit.'],
                ['4', 'Remove jobs they already applied to (section 1d) and jobs that have expired.'],
                ['5', 'Sort by score. If two jobs score the same, show the newer one first.'],
                ['6', 'Remove duplicates — the same job posted twice by the same company (same title, same location) appears once.'],
                ['7', 'Take at most 2 jobs per company: walk down the list and skip a job if that company already has 2. See section 1b.'],
                ['8', 'Rotate: on a repeat visit the same day, show the same list. On a new day, rotate it so the jobseeker sees something new.'],
              ],
            },
            items: [
              'We use BOTH the profile and the CV. The profile says what they WANT (job role, city, salary). The CV says what they CAN DO (skills, experience). Using only one gives bad results: profile-only recommends jobs they cannot get, CV-only recommends jobs they do not want.',
              'We never hide the list. Even a brand-new user with almost no information sees jobs — just less personalised ones. See section 3.',
              'We calculate fresh each time, we do not save the list. Jobs expire and new ones appear every day.',
            ],
          },
          {
            label: '1b · One extra rule: at most 2 jobs from the same company',
            text: 'Sorting by score alone has one problem. If FPT Software has five matching jobs, the first five cards are all FPT and the page looks like one company’s advertisement.\n\nTHE RULE: go down the list from the highest score. Take a job only if that company has fewer than 2 jobs taken already. Otherwise skip it and keep going. Stop when the row is full.\n\nVN — Đi từ trên xuống theo điểm. Mỗi công ty chỉ lấy tối đa 2 việc. Việc thứ 3 trở đi của công ty đó thì bỏ qua, đi tiếp xuống dưới.',
            table: {
              cols: ['Rule', 'What it means'],
              rows: [
                ['Remove duplicate postings first', 'Same company + same job title + same location = one job. Keep the newest. Do this BEFORE counting, or one job posted twice uses up both of a company’s slots.'],
                ['At most 2 jobs per company', 'The 3rd job from that company is skipped. Nothing is reordered and no score changes.'],
                ['A skipped job is not deleted', 'It still appears in search and on the company’s page, and it can appear on the row tomorrow.'],
                ['Change the order a little each day', 'Only among jobs with close scores (within about 5 points). A 92 never moves below an 80.'],
                ['Push down jobs they ignore', 'If we showed a job 3 times and they never clicked it, move it down the list.'],
              ],
            },
            items: [
              'WHY NOT JUST LOWER THE SCORE of a company’s later jobs? Because the card shows the real score. The row would read 92% → 84% → 90%, and a jobseeker who sees 90 below 84 decides the number is fake. Skipping keeps the order clean.',
              'THE ORDER TO DO IT IN: remove duplicates → sort by score → go down and apply the limit of 2 → stop when the row is full.',
              '2 IS A SETTING, not a fixed rule. On a row of 4 cards it means at most half from one company. On a row of 8 cards, 3 may look better.',
              'DO NOT SHUFFLE RANDOMLY. If the order is random, the jobseeker cannot find the job they saw this morning, and we cannot check what they were shown when they complain. Changing the order by DATE gives something new each day and is still reproducible.',
            ],
          },
          {
            label: '1c · Worked example — the 2-per-company limit',
            text: 'The jobseeker’s six highest-scoring jobs after duplicate postings were removed. The row shows 4 cards. Four of the six jobs are at FPT Software.',
            table: {
              cols: ['Job', 'Company', 'Score', 'Taken?'],
              rows: [
                ['Senior Frontend Engineer', 'FPT Software', '92', '✅ Card 1 — FPT count 1'],
                ['React Developer', 'FPT Software', '90', '✅ Card 2 — FPT count 2'],
                ['Frontend Lead', 'FPT Software', '88', '⤫ Skipped — FPT already has 2'],
                ['Web Developer', 'FPT Software', '86', '⤫ Skipped — same reason'],
                ['Frontend Engineer', 'Tiki', '84', '✅ Card 3'],
                ['UI Engineer', 'VNG', '80', '✅ Card 4'],
              ],
            },
            items: [
              'THE ROW SHOWS: FPT 92% · FPT 90% · Tiki 84% · VNG 80%. Three companies, scores still running high to low, and no extra UI.',
              'WITHOUT THE LIMIT: FPT 92 · FPT 90 · FPT 88 · FPT 86 — every card is the same company, which is the problem this rule exists to prevent.',
              'THE TWO SKIPPED JOBS ARE FINE. They keep their 88 and 86, they still appear in search and on FPT’s company page, and tomorrow they can appear on the row.',
            ],
          },
          {
            label: '1d · Jobs they are already applying to are hidden — and what “applied” means',
            text: 'Step 4 above removes jobs the jobseeker has already applied to. “Applied” needs ONE definition, because three different screens ask this same question: this feed, the relevant-jobs list on a job detail page, and the “ẩn việc đã ứng tuyển” switch on Saved jobs.\n\nTHE RULE: hide the job while the application is still LIVE. Once the application has ENDED — the jobseeker cancelled it, the employer rejected it, or they were hired — the job is allowed to appear again, because the product lets them apply to it again.\n\nVN — Ẩn việc làm khi hồ sơ ứng tuyển còn hiệu lực. Hồ sơ đã kết thúc (tự huỷ / bị từ chối / đã trúng tuyển) thì việc làm được phép hiện lại.',
            table: {
              cols: ['State of the application', 'Hide the job?', 'Why'],
              rows: [
                ['Đã nộp · Đang sàng lọc · Phỏng vấn · Đã nhận offer', '**Hidden**', 'The application is live. Showing the job again offers something they cannot do — the apply button refuses a second application while one is live.'],
                ['Đã huỷ — the jobseeker withdrew', 'Not hidden', 'They told us they are no longer applying, and they are allowed to apply again. Hiding it for good would be us making that decision for them.'],
                ['Bị từ chối', 'Not hidden', 'Re-applying is allowed — they may have added the missing skill or a better CV since. One rejection does not blacklist a job.'],
                ['Đã trúng tuyển', 'Not hidden', 'Allowed by the same rule, but almost never seen: an employer closes the posting once they hire, and closed jobs never reach this feed anyway.'],
              ],
            },
            items: [
              'ONLY FOR A SIGNED-IN JOBSEEKER — which is automatic here, because this feed does not exist for a visitor. The same rule on the PUBLIC job detail page is harder and is written up separately in → [Relevant jobs](/m/job-management/relevant-jobs-matched-to-another-job), section 1b.',
              'WHY NOT HIDE REJECTED JOBS TOO? Because the apply button does not block them. A feed that hides what the product still allows is a feed the jobseeker cannot trust — they see the job in search, open it, and the apply button works. If we ever decide a rejection should hide the job permanently, it has to change in BOTH places on the same day, or the feed and the apply button will disagree about the same job.',
              'HIDDEN IS NOT DELETED. The job still appears in search, on the company page, and in the jobseeker’s own “Việc làm đã ứng tuyển” list. We are only keeping it out of a list whose entire purpose is “what to do next”.',
              'REMOVE THEM BEFORE THE LIMIT OF 2 PER COMPANY IS APPLIED. If a company’s two slots are filled by jobs the jobseeker already applied to and only then removed, that company contributes nothing and the row quietly loses a card.',
            ],
          },
          {
            label: '2 · How the score is calculated',
            text: 'Eight things are compared between the jobseeker and the job. Each is worth a fixed number of points, adding up to 100. Add up what the jobseeker earns — that is their score for that job.\n\nWEIGHTS v4 (2026-09-19): skills cut from 20 to 4 because the skill master data is not ready. The 16 points moved to years, location and role — the three signals both sides state on purpose and that we can read for every category today.',
            table: {
              cols: ['What we compare', 'Points', 'Full points when…', 'Fewer points when…'],
              rows: [
                ['Skills', '4', '**1 point for each skill that matches, up to 4** — so 4 matching skills is full points. Deliberately small (cut from 20 on 2026-09-19): the taxonomy covers 26% of roles and has no aliases yet, so this is a tie-breaker, not a driver, until the data earns more — see 2c.', 'Two matching skills → 2 points. It is a straight count, NOT a fraction of the skills the job listed: a job that lists many skills must not score worse than one that lists few.'],
                ['Years of experience + level', '28', 'Their years are inside the range the job asks for.', 'Below the minimum: points drop in proportion. Above the maximum: a small deduction per extra year, never below 14.'],
                ['Location + work type', '26', 'The job is in a city they want (or it is remote and they accept remote).', '18 for a neighbouring province · 15 if they will relocate · 9 if the city is right but the work type is wrong.'],
                ['Desired job role + category', '23', 'The job’s role is exactly the role they said they want.', '12 if only the category matches · 5 for a related category.'],
                ['Expected salary', '9', 'Their expected salary is inside the job’s range.', '4 if up to 20% above the job’s maximum. 0 if more than 20% above.'],
                ['Industry', '5', 'The company’s industry is one they asked for.', '2 for a related industry.'],
                ['Education level', '3', 'Equal to or higher than the job asks for.', '1.5 for one level below.'],
                ['Foreign language', '2', 'They have the language the job asks for, at the level it asks for.', '1 if they have the language but at a lower level, or no level recorded.'],
              ],
            },
            items: [
              'LANGUAGE AND CERTIFICATES ARE TWO DIFFERENT SECTIONS on the CV, and only the first is scored. **Foreign language** holds a language plus a level, both from master data — that is what the 2 points read. **Certificates** is a separate list and adds NO points, because there is no reliable way to check that a certificate matches what a job needs. Certificates are still shown on the CV for a recruiter to read.',
              'IF THE JOB DOES NOT SAY — skip that item and share its points among the others, so the total is always 100. A job that asks for no language is scored out of the remaining 98 points, then converted back to 100. Otherwise a job written with less detail would always give lower scores, which is not the jobseeker’s fault.\n\nVN — Nếu tin tuyển dụng KHÔNG yêu cầu mục nào thì bỏ mục đó ra, chia lại điểm cho các mục còn lại, tổng luôn là 100.',
              'IF THE JOBSEEKER LEFT IT BLANK — two different rules, and mixing them up turns the score into a test of who filled in the most fields. Salary, education, location → GIVE FULL POINTS: saying nothing means they have no requirement, so do not punish them. Skills and years → GIVE LOW POINTS: saying nothing means we have no proof.\n\nVN — Ứng viên bỏ trống mục “mong muốn” (lương, nơi làm việc, học vấn) thì CHO ĐỦ ĐIỂM, vì không nói nghĩa là không kén. Bỏ trống mục “năng lực” (kỹ năng, số năm) thì CHO ĐIỂM THẤP, vì không có gì chứng minh.',
              'SALARY IN TWO CURRENCIES — convert first, then compare, using one exchange rate stored in master data (an admin types it in and reviews it every few months; it is a setting, not a live service). Never compare the raw numbers. Never show a converted number to anyone — both sides keep seeing the figure they wrote. If no rate is set, give full points. See the worked example below.',
              'NEVER USE gender, age or marital status. Not directly, and not indirectly — for example, do not calculate age from date of birth and use it as “experience”.',
              'SAME INPUT, SAME SCORE — no randomness. Save the weight version and the exchange-rate version with every score, so “why did my match drop from 92 to 84” has an answer.',
              'WHERE THE WEIGHTS COME FROM — our own estimate. NOT research, and NOT from Saramin KR: their public API has no skill list at all and matches on free text, so there was nothing to copy. Do not present these numbers to the client as researched figures. What is defensible is the ORDER — years and location first because those are what recruiters actually filter on, role next because both sides state it on purpose, and skills LAST of the real signals for now: the one field whose master data is not ready (26% of roles covered, zero aliases, 3–5 skills extracted per CV). A weight must fit the data it reads. See 2c for what raises it again.',
              'THE WEIGHTS MUST BE CHANGEABLE without a code deploy, and every score must record which version produced it. See section 6.',
              'WHY 4 AND NOT 0 (2026-09-19). Removing skills outright was considered. Kept at 4 for three reasons: the plumbing — reason chips, the unmatched-term queue, the must-have flag — keeps running on real pairs instead of going dark; the Matching report can only tell us whether the signal works while it still scores something; and the weight is a CONFIG value (Matching settings, version v4), so raising it later is a saved version, not a release. At 4 points a typical 2-skill match moves a score by 2 — invisible against the 77 points of years, location and role, which is the intent.',
              'LOG EVERY RECOMMENDATION SHOWN, together with what the jobseeker did next. It is the only way to check whether a higher score really leads to more applications. See section 6.',
            ],
          },
          {
            label: '2b · Worked example',
            text: 'Job: Senior Frontend Engineer · role **Frontend Engineer** · Hồ Chí Minh · 3–5 years · needs React, TypeScript, Git, Docker, AWS · 30–45 triệu · IT category · Software industry · Bachelor. It states no language requirement.\n\nJobseeker: 4 years’ experience · has React, TypeScript, Git · wants role **Frontend Engineer** · wants Hồ Chí Minh · wants 35 triệu · wants IT · wants Software · has a Bachelor.\n\nRECALCULATED 2026-09-19 (weights v4). The same pair scored 85% under v2, 95% under v3 and scores 99% now. The candidate did not change: skills fell from 38 to 20 to 4 points, and the points moved to signals we can actually read — so a candidate whose PREFERENCES and EXPERIENCE line up scores high even when only 3 of 5 skills matched. Missing two skills now costs 2 points, where it cost 15 under v2. If that feels too generous, the lever is the weights, not the formula.',
            table: {
              cols: ['What we compare', 'Points possible', 'Points earned', 'Why'],
              rows: [
                ['Skills', '4', '3', 'Matched 3 skills × 1 point'],
                ['Years + level', '28', '28', '4 years is inside 3–5'],
                ['Location + work type', '26', '26', 'Wants HCMC, job is in HCMC'],
                ['Desired job role + category', '23', '23', 'Wants Frontend Engineer, the job’s role IS Frontend Engineer — an exact role match, so full points rather than the 12 a category-only match would earn'],
                ['Expected salary', '9', '9', '35 triệu is inside 30–45'],
                ['Industry', '5', '5', 'Wants Software, company is Software'],
                ['Education level', '3', '3', 'Bachelor = Bachelor'],
                ['Foreign language', '~~2~~', '—', 'The job asks for no language, so we skip this row'],
                ['**TOTAL**', '**98**', '**97**', 'Out of 98, because language was skipped'],
                ['**FINAL SCORE**', '**100**', '**99%**', '97 ÷ 98 × 100 = 98.98, rounded to 99'],
              ],
            },
            items: [
              'Show whole numbers only. “84.5% match” suggests a precision that nine estimates cannot support.',
              'Show the two reasons that earned the most points next to the number — here “4 năm kinh nghiệm · Hồ Chí Minh” — the two highest-CONTRIBUTING signals (weight × credit earned), which is why skills, worth 3 of 4 points, no longer make the cut. A percentage on its own tells the jobseeker nothing they can act on.',
            ],
          },
          {
            label: '2bb · Worked example — salary in two currencies',
            text: 'Job: 1,200–1,800 USD / month. Jobseeker: expects 35,000,000 VND / month. Do they fit? The salary signal is worth 9 points, and there are three possible behaviours. Exchange rate held in master data: 1 USD = 25,000 VND.',
            table: {
              cols: ['Approach', 'What the system does', 'Result', 'Verdict'],
              rows: [
                ['① Compare the raw numbers', 'Reads “35,000,000” against “1,200–1,800” and sees a number far above the maximum.', '0 points — “asking far too much”', '❌ WRONG, and the reverse is worse: a jobseeker asking 3,000 USD against a job paying up to 30,000,000 ₫ reads as 3,000 ≤ 30,000,000 → FULL points, when they are really asking 2.5× the maximum.'],
                ['② Skip it (our earlier rule)', 'Sees two different currencies and gives full points — “we cannot tell”.', '9 points', '⚠️ Safe but blind. It gives the same 9 points to someone asking 35 triệu (a good fit) and someone asking 60 triệu (far too expensive).'],
                ['③ Convert, then compare (agreed)', 'Converts the JOB’s range: 1,200–1,800 USD × 25,000 = 30,000,000–45,000,000 ₫. Then checks 35,000,000 against that.', '9 points — genuinely inside the range', '✅ Correct, and it stays correct in the case ② cannot see: a jobseeker asking 60,000,000 ₫ is 33% above the 45,000,000 ₫ maximum → more than 20% over → 0 points.'],
              ],
            },
            items: [
              'THIS IS WHAT THE CLIENT WAS ASKING FOR — not a live currency service, just one number an admin types in and reviews every few months. That is why it is safe: it behaves like a setting, not like an external dependency.',
              'THE JOBSEEKER AND THE EMPLOYER NEVER SEE A CONVERTED NUMBER. The job still shows “1,200–1,800 USD”, the profile still shows “35,000,000 ₫”. The conversion happens only inside the comparison, so nobody is ever shown a figure they did not write.',
              'STORE THE RATE VERSION on every score, next to the weight version. When a score changes after the rate is updated, that is the record which explains it.',
              'IF NO RATE IS CONFIGURED, fall back to approach ② — full points. Never fall back to ①.',
            ],
          },
          {
            label: '2c · How skills are matched (the part that decides the score)',
            text: 'Skills are 4 of the 100 points — cut from 38 to 20 on 2026-09-02 because extraction returns only 3–5 skills from a typical CV, and to 4 on 2026-09-19 because the master data itself is not ready: 731 rows, zero aliases, job titles and typos still in the list, skills authored for 26% of roles. The signal cannot carry more than that yet, and it is raised by measurement, not by opinion — coverage past ~70% of roles with aliases in place, and a median of 5+ readable skills per uploaded CV. The short version: skills are NOT free text on either side. Both the CV and the job store a link to the same row in one master list, and matching compares those links — not words.',
            table: {
              cols: ['Question', 'Answer'],
              rows: [
                ['Where do a CV’s skills come from?', 'BOTH. The parser reads them from the uploaded file, then the jobseeker confirms or removes them. Nothing is saved as a skill until a person accepts it — see “Upload-only CVs” in this module.'],
                ['Are “JS”, “JavaScript”, “ReactJS”, “React” the same skill?', 'Partly automatic. Lower-casing, removing accents and stripping punctuation already make “reactjs” and “React JS” find “React”, with nothing to maintain. Genuinely different words — “CSKH” ↔ “Chăm sóc khách hàng”, “PTS” ↔ “Photoshop” — need an ALIAS written by hand.'],
                ['Who maintains the dictionary?', 'The client. It is `skill` + `skill_alias` in their own backend. ⚠ TODAY: 731 skill rows and ZERO aliases, and the skill list still contains job titles (Product Manager), languages (Japanese - N2) and typos. This needs an owner and a date before launch.'],
                ['How do we guarantee a job’s skill matches the CV’s skill?', 'By never comparing text. The employer picks from the same master list, the CV resolves to the same master list, and the match is `cv_skill.skill_id = job_skill.skill_id`. If either side could type free text, matching would silently return nothing.'],
                ['Is missing “React” penalised the same as missing “Docker”?', 'No — a skill flagged ESSENTIAL for the job’s occupation counts DOUBLE. But see the gap below: that flag is per OCCUPATION, not per job.'],
              ],
            },
            items: [
              'WHAT IS STILL MISSING — the employer cannot mark which skills are must-have on THEIR job. The double weighting comes from `occupation_skill`, which says “React is essential for a Software Developer” in general, not for this particular posting. RECOMMENDATION: add a must-have checkbox beside each skill on the job form. One click per skill, the employer already knows the answer, and it is the only way “missing React” can cost more than “missing Docker” on a specific job.',
              'MUST-HAVE MUST WEIGHT, NOT FILTER — even brought forward. A required skill that EXCLUDES candidates empties the result set four picks in, and the employer never learns why their shortlist is empty. Double or triple the points instead.',
              'EMERGING AND RELATED SKILLS — a real weakness, and the client’s example is the right one. A growth candidate with Python and n8n scores low against a job asking for SQL and A/B testing, because exact matching cannot see that they are neighbours. Three things soften it, and all three should be said out loud rather than implied.',
              '① THEY ARE NOT FILTERED OUT. Skills rank, they never exclude. That candidate still scores on desired role, category, years, location and salary — 96 of the 100 points do not involve skills at all, so a candidate we could extract nothing from is still ranked on the seven signals we CAN read. They rank lower; they do not disappear.',
              '② `skill_relation` ALREADY EXISTS in the client’s database — skill↔skill edges, currently 0 rows. A few dozen hand-written edges (Python → Data Analysis, n8n → Automation) give partial credit for a neighbouring skill immediately, with no new table and no model.',
              '③ THE UNMATCHED-TERM QUEUE IS THE DISCOVERY MECHANISM. When 200 candidates type “n8n” and it is not in the list, that queue is what tells the taxonomy owner to add it. An emerging skill is invisible until someone tries to type it — which is exactly why the queue has to be staffed.',
              'ONLY 26% OF ROLES HAVE SKILLS TODAY — 122 of 477, in IT, Marketing, Design, HR and Planning. The other 16 categories (service, construction, accounting, driving, education, medical…) have none, so for those candidates and those jobs the score runs on role, location and years. That is fine for the JOB side, because the renormalise rule redistributes the skills points automatically.',
              'IT IS NOT FINE FOR THE CANDIDATE, so one rule protects them: if a CV’s extracted skill terms did not resolve to the taxonomy, score skills as UNKNOWN and redistribute — never as “no evidence”. A chef whose trade has no vocabulary in our list must not rank as though they submitted a blank CV. Our data gap is not their fault, and the unmatched-term queue already tells us which case it is.',
              'AND NEVER SHOW THEM AN EMPTY PICKER — a candidate in an unauthored category gets no suggestions and almost no autocomplete hits. Either hide the skills step, or say what is happening: “Chúng tôi đang xây dựng danh sách kỹ năng cho ngành của bạn — hãy nhập kỹ năng bạn dùng, chúng tôi sẽ thêm vào.”',
              'PHASE 2, no UI change: replace exact skill matching with embedding nearness, so React ↔ Next.js and Python ↔ Pandas score partial credit automatically instead of waiting for someone to write the edge. The screen consumes one number and a reason list either way.',
            ],
          },
          {
            label: '3 · If the jobseeker has not filled in everything',
            text: 'Not everyone completes their profile. The calculation does not change — there is simply less information to work with, so the results are less accurate. What changes is the TITLE we put above the list, so we do not promise more than we can deliver.',
            table: {
              cols: ['The jobseeker has…', 'How good the match can be', 'Title to show'],
              rows: [
                ['Basic info only', 'Weak — we do not know what job they want, or what they can do', '“Việc làm nổi bật” (Featured jobs). Do NOT say “for you”.'],
                ['Basic info + work preference', 'Good on WHAT THEY WANT — right city, right field, right salary. But we do not know their skill level.', '“Việc làm phù hợp” (Matching jobs)'],
                ['Basic info + CV', 'Good on WHAT THEY CAN DO. But we have to guess what they want from their last job title.', '“Việc làm giống hồ sơ của bạn” (Jobs like your CV)'],
                ['Basic info + work preference + CV', 'Best — this is the full calculation', '“Việc làm phù hợp với bạn” (Jobs for you), and show the match % on each card'],
              ],
            },
            items: [
              'Ask for the missing piece under the list, e.g. “Cho biết bạn muốn làm gì để nhận việc phù hợp hơn” (tell us what you want, to get better matches). It is true, not a sales trick — the score really does improve.',
              'A CV that is not finished yet is fine. Fewer skills just means a lower score on those jobs; nothing breaks.',
              'The match % only appears when the score is 60 or higher. Below that we show the job with no number. A “32% match” label helps nobody.',
            ],
          },
          {
            label: '4 · SPECIAL CASE — the jobseeker has more than one CV',
            text: 'A jobseeker can have up to 3 CVs. One of them can be marked “let employers find me by this CV”. That mark is ONLY about employer search. It has nothing to do with recommendations.',
            table: {
              cols: ['Situation', 'What the recommendation feed does'],
              rows: [
                ['3 CVs, one is marked for employer search', 'Uses ALL 3 CVs. The mark is ignored here.'],
                ['3 CVs, none is marked', 'Uses all 3 CVs. Works exactly the same — nothing is missing.'],
                ['1 CV', 'Uses that CV.'],
                ['No CV at all', 'Uses the profile only. See section 3, first or second row.'],
                ['Account is set to Hidden', 'Still gets recommendations. Hidden only stops EMPLOYERS from finding them.'],
              ],
            },
            items: [
              'THE ARITHMETIC, since it is easy to picture wrongly: 3 CVs × 100 jobs = 300 score calculations. Then we COLLAPSE them — for each job keep only its best score — which leaves 100 jobs with one score each. We rank those 100. The list the jobseeker sees has at most 100 rows, never 300: a job appears ONCE, carrying the score of whichever CV suited it best. (3 CVs is the cap, so 300 is the worst case.)',
              'WORKED EXAMPLE: a jobseeker has a Developer CV and a Sales CV. A React job scores 88 against the Developer CV and 31 against the Sales CV → the job is listed once, at 88. An Account Manager job scores 24 and 79 → listed once, at 79. Both appear high in the same list, each judged by the CV that argues for it.',
              'Do NOT merge the CVs into one before scoring. Mixing a Developer CV and a Sales CV creates a profile that is neither, and the jobs recommended would fit neither.',
              'Show which CV matched, on the card: “Phù hợp với CV Business Developer của bạn”. Otherwise a mixed list looks random.',
              'We do NOT add a second setting like “choose a CV for recommendations”. It is one more thing to explain, most people would never touch it, and using all CVs is better anyway.',
              'Note: work preference is ONE record for the whole account, not one per CV. So all CVs share the same desired job role, city and salary. The CVs only differ in skills and experience.',
            ],
          },
          {
            label: '5 · Where recommended jobs appear',
            text: 'Four places. Two of them are attached to a specific job, which changes the calculation slightly.',
            table: {
              cols: ['Page', 'Who sees it', 'Based on'],
              rows: [
                ['After onboarding', 'Only users who just answered the onboarding questions', 'Their new work preference. This is the reward for filling in the form.'],
                ['Homepage section', 'Everyone (all 4 cases in section 3)', 'The jobseeker’s profile + CVs'],
                ['Job detail page', 'Everyone, including visitors who are NOT signed in', 'Mostly the job on screen — a different calculation, specced in **Relevant jobs**'],
                ['After applying to a job', 'Everyone', 'Mostly the job just applied to — the **Relevant jobs** calculation, minus jobs already applied to'],
              ],
            },
            items: [
              'On the job detail page and the after-apply page, “similar jobs” must also look at the job on the screen — same category, similar skills, similar level — not only at the jobseeker. Otherwise someone browsing outside their usual field gets a list that ignores what they are reading.',
              'The after-apply page is the most useful one for a brand-new user. We may know nothing about them, but the job they just applied to tells us a lot.',
            ],
          },
          {
            label: '5b · MY DASHBOARD ① — “Việc làm phù hợp với bạn” (the score rail)',
            text: 'The signed-in dashboard carries TWO job sections, and they must answer two different questions — otherwise they return overlapping lists and the page reads as one rail printed twice. Neither introduces a new ranking model: this one is the match score above, section ② is the [Relevant jobs](/m/job-management/relevant-jobs-matched-to-another-job) job↔job sort. Anything wanting a third model has to justify why the two we have are wrong.',
            items: [
              'SOURCE — the match score, computed against the jobseeker’s PROFILE plus EVERY CV they hold, best score per job. Not the searchable CV specifically.',
              'GATE — open · not expired · moderation approved · exposure on. Deliberately NOT the candidate’s own visibility or searchable flag: a Hidden candidate still gets recommendations, because hiding controls who can find THEM, not what they are shown.',
              'EXCLUDED — already applied · saved (those belong to their own rail) · anything section ② has already taken.',
              'ORDER — drawn from the pool of 30 in the seeded shuffle, like every surface except Batch apply (section 2). The score picks WHICH 30; it does not rank this rail. Ties inside the pool cut break on profile completeness, then last-active, then CV updated-at. Recency never enters the score itself.',
              'THE CARD SHOWS THE SCORE PLUS ONE REASON LINE — “Cùng Hồ Chí Minh · Frontend Engineer”. Never the bare number: a percentage with no reason invites exactly one question and answers none of it.',
              '★ THERE IS A MINIMUM SCORE, and it is not optional. The heading is a PROMISE — “việc làm phù hợp” — and a 28% match printed under it breaks that promise in a way the user can check for themselves. Start at a provisional floor of 50 and SHOW FEWER THAN 3 RATHER THAN PAD. TopDev’s own recommendation engine lists the absence of this threshold as a known defect — a very weak match is still shown as a match whenever nothing better exists. Do not inherit it.',
              'THE FLOOR IS A MEASUREMENT, NOT A GUESS — the recommendation log required in section 6 is what sets it: the score band at which application rate stops falling is the real threshold. 50 is a placeholder until that data exists.',
              '★ COLD START — IT WORKS WITH NO CV AT ALL, and this is the assumption most likely to be got wrong. Work preference is collected at ONBOARDING and is worth 63 of 100 (location + work type 26, role + category 23, salary 9, industry 5); with education and years, a candidate holding ZERO CVs is still scored on about 94 points. Only skills (4) and language (2) need a CV — so “no CV → no recommendations” is false, and the empty state for it must not be built.',
              'IF THEY HAVE NOT DONE ONBOARDING EITHER — show the onboarding prompt, NOT jobs. Newest-jobs padding under a heading that says “phù hợp với bạn” is a claim the user can disprove at a glance, and it teaches them to distrust the rail permanently.',
              'COUNT — 3 cards visible, up to about 9 behind a horizontal scroll.',
            ],
          },
          {
            label: '5c · MY DASHBOARD ② — “Tương tự việc bạn vừa xem” (the seeded rail)',
            text: 'The behaviour rail. It answers a different question from ① — “what else is like the thing I am weighing up right now?” — and it reuses the job↔job list wholesale rather than scoring anything.',
            items: [
              'SOURCE — the Relevant jobs job↔job list for a job the candidate recently VIEWED. That list is already computed and cached per job, so this rail costs one cache lookup and no per-user ranking at all.',
              'ORDER — that feature’s own priority sort, unchanged: same category is a hard gate, then role, then location, then level, then newest breaks ties.',
              '★ ONE SEED PER RAIL, AND NAME IT IN THE HEADING — “Tương tự: Senior Frontend Engineer · FPT Software”. Same principle as the skill suggestion chips: every suggestion carries its source, which makes it checkable and stops it reading as surveillance. For more breadth add a SECOND rail for the second seed; never blend two seeds into one list, which produces a rail nobody can explain.',
              'SEED ONLY FROM THE LAST ~7 DAYS. “Similar to” a job they have forgotten looking at is noise wearing the clothes of personalisation.',
              'EXCLUDED — the seed job itself · other jobs from the SAME COMPANY as the seed (those get their own section, per Relevant jobs) · already applied · saved.',
              'NO SCORE ON THESE CARDS. The rail is not ordered by score, and a number that does not explain the order is worse than no number.',
              'HIDE THE WHOLE RAIL BELOW 3 CARDS — never pad it. A padded “similar jobs” rail is how a recommendation surface starts lying.',
              'NEW USERS SEE NOTHING HERE, and that is correct. No views, no seed, no rail — section ① is the floor that keeps the dashboard from being empty.',
            ],
          },
          {
            label: '5d · MY DASHBOARD — the rules that connect the two sections',
            items: [
              '★ SECTION ② CLAIMS ITS JOBS FIRST, and this is counter-intuitive enough to be worth stating plainly. Its pool is tiny — one category, one seed — while ① draws on the whole board. If ① picked first it could strip ②’s best cards and push it under its 3-card minimum, hiding the rail entirely, while ① backfills without noticing anything was taken. THE NARROW RAIL ALWAYS CLAIMS BEFORE THE WIDE ONE.',
              'ONE JOB APPEARS IN ONE SECTION ONLY. Without this the same card repeats down the page, and a dashboard that repeats itself reads as broken rather than as helpful.',
              'COMPUTE ONCE PER SESSION AND CACHE. Any dashboard that reshuffles on every load feels unreliable. Recompute when the profile or a CV changes, or after an application.',
              'THE ONLY NEW DATA EITHER SECTION NEEDS IS LAST-N VIEWED JOB IDS. Everything else — the score, the job↔job lists, their caches — already exists. Worth knowing before anyone scopes this as a large piece of work.',
              'SECTION ② IS PERSONAL, THE LIST BEHIND IT IS NOT. Relevant jobs is deliberately “the same list for everyone, signed in or not” and cached per job; what is personal here is only WHICH job seeds it. Nobody should read this rail as a reason to make that cache per-user.',
            ],
          },
          {
            label: '6 · Two things we must BUILD so the score can be tuned later',
            text: 'The weights on this page are our estimate, not research. We expect some of them to be wrong. These two pieces are what let us find out which ones and fix them — without either, the numbers stay a guess for the life of the product.',
            table: {
              cols: ['#', 'What to build', 'Where it lives', 'Why'],
              rows: [
                ['① Matching settings', 'One screen listing the 8 signals with their point values, plus the VND/USD exchange rate. HQ edits and saves; saving creates a new VERSION rather than overwriting.', 'Admin → **System**, beside Master data and Chất lượng tìm kiếm. It is HQ-only configuration that changes how another module behaves — the same reason Products and Membership tiers sit there.', 'Tuning must not need a code deploy. A deploy means a developer, a release window and a rollback plan, for what is a number change.'],
                ['② Matching report', 'A report over the recommendation log: score band vs application rate, per signal, per page.', 'Admin → **Analytics**, beside Recruit report. NOT a browsable list — the log itself is millions of rows and no operator reads it row by row.', 'It is the only way to answer “do higher scores actually lead to more applications”.'],
                ['— the log table itself', 'One row every time a job is SHOWN to a jobseeker, plus what they did next.', 'No screen. It is a backend table that only the report above reads.', 'Recording it is Phase 1 work even though nobody looks at it until the report exists.'],
              ],
            },
            items: [
              'THE WEIGHTS CONFIG — signal · points · active from · who changed it. Points must total 100 before it can be saved. Old versions are kept, never edited, so any score can still be explained months later.',
              'STAMP THE VERSION ON EVERY SCORE — `weightVersion` and `rateVersion` stored beside the score itself. Without this, changing a weight silently rewrites history and “why did my match drop from 92 to 84” has no answer.',
              'THE LOG ROW — candidateId · jobId · score · weightVersion · rateVersion · which page (homepage / job detail / after apply / onboarding) · position in the list · shown at · clicked (yes/no) · applied (yes/no).',
              'THE THREE QUESTIONS IT ANSWERS — and they are the reason to build it. (1) DOES THE SCORE WORK — if jobs scored 90+ get applied to no more often than jobs scored 70, a weight is wrong. (2) WHICH SIGNAL EARNS ITS POINTS — compare applications on jobs that matched mainly on skills against those that matched mainly on location. (3) IS A CHANGE AN IMPROVEMENT — change one weight, then compare the next period against the last.',
              'POSITION IN THE LIST IS NOT OPTIONAL. Jobs at the top get clicked more no matter what they score, so without position you cannot tell a good score from a good slot. Every conclusion drawn from the log depends on it.',
              'IT IS PERSONAL DATA — it records what a named person was shown and what they did. Keep roughly 12 months, then delete. Never expose it to employers, and never join it into anything employer-facing.',
              'PERMISSIONS: Matching settings is a **System** resource (same level as Master data — very few operators), the Matching report is an **Analytics** resource (read-only for most roles). Neither should be writable by Sales or Content roles.',
              'BUILD BOTH IN PHASE 1 — even though neither is visible to a user. Adding the log later means throwing away every month of data before it existed, which is exactly the data needed to justify the first tuning round.',
            ],
          },
        ],
      },
    },
    {
      name: 'Relevant jobs — matched to another job',
      site: 'Logic',
      scope: ['BE', 'FE'],
      ready: true,
      notes: 'JOB ↔ JOB. The “Similar jobs” section on a job detail page — “jobs like this one” — and, for a visitor who is not signed in, the page’s second section too. Works for visitors because it never reads a profile. NOT the after-apply popup: that is fed by Recommended jobs (JOBSEEKER ↔ JOB) since 2026-11-03.',
      detail: {
        requirements: [
          {
            label: '1 · EVERY job is scored — there is no category gate',
            text: 'The job detail page shows jobs similar to THE JOB ON SCREEN, not jobs matching the jobseeker. Every open posting is scored against the anchor out of 100 and the best six are shown.\n\nTHERE IS NO HARD FILTER. An earlier draft required the same job category and dropped everything else; that can leave a posting with no similar jobs at all, and an empty section is the one outcome this feature must never produce. Scoring everything removes that failure by construction — and the fallback writes itself: a posting with nothing in its own field still scores on location, level, salary and work type, so the list becomes “same city, same seniority, similar pay”. That is a reasonable suggestion, not filler.\n\nIt also has to work for a reader we know nothing about: a job detail page is PUBLIC, most readers are not signed in, and the same list is served to all of them — which is what lets it cache.\n\nVN — Mọi tin đều được chấm điểm, không lọc cứng theo category. Nhờ vậy không bao giờ có tin nào thiếu “việc làm tương tự”.',
            table: {
              cols: ['Signal', 'Points', 'Full points when…', 'Partial'],
              rows: [
                ['**Taxonomy** — where the two postings sit in the Category › Group › Role tree', '**45**', 'Same ROLE.', 'Same **Group**, different role → **32**. Same **Category**, different group → **18**. Different category → **0**.'],
                ['**Job level**', '**15**', 'Same seniority.', 'One rung apart → **9**. Two rungs → **4**. Three or more → **0**.'],
                ['**Location**', '**15**', 'Same province — or either posting is REMOTE, which is reachable from anywhere.', 'Neighbouring province in the same region → **9**. Different region → **0**.'],
                ['**Salary band**', '**10**', 'The two bands overlap. Convert first when the currencies differ, using the rate in master data.', 'Within 20% of each other → **5**. No overlap → **0**.'],
                ['**Skills**', '**8**', 'The candidate posting lists every skill the anchor lists.', 'Proportional to the ANCHOR’s count: 3 shared of 5 → 8 × 3/5 = **4.8**.'],
                ['**Industry**', '**4**', 'Same industry.', 'Same industry group → **2**.'],
                ['**Work type**', '**3**', 'Same job type.', 'Compatible (remote ↔ hybrid) → **2**.'],
              ],
            },
            items: [
              'THE TAXONOMY IS THE BACKBONE, and the middle tier is why. With 21 categories and 477 roles, jumping straight from “same role” to “same category” is too big a step — 42 roles share “IT Development · Data”, and a Frontend Developer is not a Data Engineer. **Group** is the missing rung, and the new master data has it. Until the new taxonomy is imported, Group scores as Category.\n\nVN — Cùng Role 45 · cùng Group 32 · cùng Category 18. Tầng Group là nấc thang mà build hiện tại đang thiếu.',
              'MULTI-ROLE POSTINGS TAKE THE STRONGEST RELATIONSHIP, not a ratio: compare every role of the anchor against every role of the candidate and keep the closest one. A posting that lists five roles is not penalised for being broad, and cannot raise its own score by listing more.',
              'LOCATION EARNS POINTS — it is not a tie-break. A Senior role in Hà Nội is not a substitute for someone reading a posting in Hồ Chí Minh, however well the titles line up. Jobseekers filter on location harder than on anything else, so it carries real weight here. **This is the dial to turn first** if the list feels wrong: raising it to 20 makes “same city, nearby role” beat “same role, far away”.',
              'SKILLS ARE DELIBERATELY SMALL — 8 of 100. Both sides pick from one master list, so the comparison is exact rather than text matching, but the OVERLAP between two postings is thin in practice: a typical posting lists 5–6 skills and two related postings share two or three. At 8 points a strong overlap is a useful nudge between near-equal postings, and a thin one cannot overturn the taxonomy relationship. It also degrades safely while the skill list is being rebuilt — a category whose postings carry few skills simply scores near zero here instead of behaving differently from the rest.\n\nVN — Kỹ năng chỉ 8 điểm: đủ để tách hai tin xấp xỉ nhau, không đủ để lật ngược quan hệ taxonomy.',
              'WHAT IS NOT IN THE SCORE: company size, benefits, education level, contract type, posting age. Age is the final tie-break only. Everything else either repeats a signal already counted or does not change whether one posting substitutes for another.',
            ],
          },
          {
            label: '1a · Missing data — who gets penalised and who does not',
            text: 'Two postings rarely state the same fields. ONE rule, the same as the other two scored features: a signal that cannot be compared scores 0, and the total stays out of 100.',
            table: {
              cols: ['Case', 'What we do', 'Why'],
              rows: [
                ['The ANCHOR does not state it', 'Every candidate scores **0** on that signal. The total stays out of 100 — nothing is redistributed.', 'The order is unchanged either way (the same points are missing from every row), so redistribution bought nothing but a second rule. One rule across all three scored features — Recommended jobs section 9.'],
                ['The anchor states it, the CANDIDATE does not', 'The candidate scores **0** on that signal. No redistribution.', 'The anchor asked a question this posting does not answer, so it genuinely is less comparable.'],
                ['Neither states it', '**0**, like the first row.', 'Nothing to compare.'],
              ],
            },
            items: [
              'VN — Bên nào không khai thì mục đó 0 điểm. Không chia lại điểm. Tổng luôn trên thang 100 — cùng một luật với Recommended jobs.',
              'REVISED 2026-11-03. An earlier draft of this block dropped an anchor-silent signal and redistributed its points. That changed no ordering — every candidate lost the same points — and it was the one place the three matching features disagreed about missing data. It is also what `JobSimilarity` already does today, so the build has less to change, not more.',
              'WHAT IT COSTS: an anchor that states little tops out lower, so its list more often carries the “Việc làm khác tại {tỉnh}” headline (1b). That is honest — the postings really are held together by less.',
              'SALARY IN TWO CURRENCIES is converted before comparing, using the admin-held rate — never a raw number comparison. Same rule as the jobseeker match score.',
            ],
          },
          {
            label: '1b · Filtering, ordering, and what the reader finally sees',
            table: {
              cols: ['Step', 'Rule'],
              rows: [
                ['Always exclude', 'The job being viewed · closed and expired postings · exposure off · companies that are not active. For a SIGNED-IN reader, also every job they have applied to — any application row, any status — see 1c.'],
                ['Per company', 'At most **2** postings from one company, keeping its two highest-scoring.'],
                ['Order', 'Score ↓ → posted date ↓ → id ↓.'],
                ['Show', '**6 cards.** No minimum score — the list is always full while the market has six postings to give. The API returns ~12 rows: 7–12 feed the page’s second section for a visitor who is not signed in (Recommended jobs section 12).'],
                ['Headline', 'If the TOP score is below 40, the section renders as “Việc làm khác tại {tỉnh/thành}” instead of “Việc làm tương tự”. Still six cards, no false promise.'],
              ],
            },
            items: [
              'NO MINIMUM SCORE, by design — that is the whole point of removing the gate. A low-scoring list is still the six most related postings that exist, and the reader is better served by them than by an empty strip.',
              'THE HEADLINE CHANGES INSTEAD OF THE LIST. When nothing scores well we show the same six cards under an honest title rather than hiding them. 40 is the suggested line: below it, taxonomy contributed nothing and the cards are held together by location and level alone.\n\nVN — Nếu điểm cao nhất < 40, đổi tiêu đề thành “Việc làm khác tại {tỉnh}”, vẫn hiện đủ 6 thẻ.',
              'THE SAME COMPANY IS CAPPED, NOT EXCLUDED. Two postings is enough to stop one employer filling the row, and excluding it outright throws away genuinely good matches when that company is the main employer in a niche. A separate “Việc làm khác tại {công ty}” section is a nice-to-have, not part of this rule.',
              'CACHEABLE, and this matters more than it looks: job detail pages are the highest-traffic pages on the site, and the score reads nothing about the viewer. Compute once per job, cache, recompute hourly or when the job changes. The signed-in subtraction in 1c must not break this.',
              'COMPUTE LAZILY, NOT ON A SCHEDULE — this is what makes scoring everything affordable. Build a job’s list on the first request after its cache expires, not for every open posting on a timer. Jobs nobody opens cost nothing, and the cost of the ones people do open is paid once and then shared by every viewer for the rest of the hour.',
              'DO NOT COPY THE 500-ROW POOL FROM RECOMMENDED JOBS. That limit protects a PER-REQUEST budget: the personal feed is computed for one reader, on one page view, and cannot be shared. This list is computed once per JOB and serves everyone who opens it, so the budget is thousands of times looser. Carrying the number across would import one problem’s constraint into another.',
              'IF A LIMIT IS EVER NEEDED, LIMIT BY RELEVANCE — NEVER BY RECENCY. Score `same category ∪ same province` rather than “the N newest postings”. It is a union of two broad conditions, so it is not a gate — a posting with nothing in its category is still caught by its province — and both arms are indexed. Taking the newest N instead is random with respect to what we are measuring: a posting from three months ago in a thin field is most similar to OTHER older postings, and a recency cut removes exactly those while keeping hundreds of unrelated new ones.',
              'AND TRUNCATE AFTER SCORING, NEVER BEFORE. Cutting the candidate set first throws away rows that were never compared; cutting the scored set keeps the best six by definition.',
            ],
          },
          {
            label: '1c · A signed-in reader does not see jobs they are already applying to',
            text: 'Someone signed in should not be offered a job they have already applied to — opening it would only show an apply button that refuses. So we SUBTRACT those rows. Nothing else changes: same scores, same order, same cards.\n\nThe difficulty is that this page is cached and must STAY cached. So the subtraction does not happen on the server.\n\nVN — Người đã đăng nhập không thấy những việc mình đang ứng tuyển. Chỉ bỏ bớt dòng, không đổi thứ tự.',
            table: {
              cols: ['Who is reading', 'What they see'],
              rows: [
                ['Not signed in', 'The full list, exactly as cached. Nothing is hidden — we do not know who they are.'],
                ['Signed in, never applied to any of them', 'The same list as everyone else.'],
                ['Signed in, has applied to some of them', 'The same list minus those jobs. Everything left keeps its position.'],
              ],
            },
            items: [
              '“APPLIED” MEANS THE SAME THING HERE AS EVERYWHERE ELSE — an application row exists for this jobseeker and this job, in ANY status (Recommended jobs section 4). Withdrawn, rejected, hired: still hidden. One EXISTS check, one definition, every screen. (Revised 2026-11-03 — this block used to hide live applications only, and was the one page that disagreed.)',
              'HOW: THE SERVER SENDS ONE CACHED LIST TO EVERYBODY and the browser removes the reader’s own rows. The page already asks “have I applied to this one?” to draw the apply button, so the answer is already on its way — no extra round trip. Filtering on the server would make every job detail page a per-person page and the cache would be gone.',
              'ASK FOR MORE ROWS THAN THE SECTION SHOWS — about 12 for a row of 6. Removing two or three out of twelve still fills the row; removing them out of exactly six leaves a visibly short one.',
              'DO NOT LET CARDS VANISH IN FRONT OF THE READER. Draw the row once the answer about their own applications has arrived — the page already waits for it. Showing six cards and then deleting two makes the page jump and reads as a bug.',
            ],
          },
          {
            label: '2 · Worked example — the full arithmetic',
            text: 'The reader is on: **Senior Frontend Engineer · FPT Software · Hồ Chí Minh · Senior · IT/Software · 30–45 triệu · skills: React, TypeScript, Git, Docker, AWS** (5 skills — the denominator for the skills signal).',
            table: {
              cols: ['Candidate posting', 'Taxonomy 45', 'Level 15', 'Loc 15', 'Salary 10', 'Skills 8', 'Ind 4', 'Type 3', 'Total'],
              rows: [
                ['React Developer · Tiki · HCM · Senior · 32–48tr · shares React, TypeScript, Git', 'same role **45**', '**15**', '**15**', '**10**', '3/5 → **4.8**', '**4**', '**3**', '**96.8 → 97**'],
                ['Backend Engineer · Shopee · HCM · Senior · 30–45tr · shares Docker', 'same group **32**', '**15**', '**15**', '**10**', '1/5 → **1.6**', '**4**', '**3**', '**80.6 → 81**'],
                ['Frontend Engineer · VNG · **Hà Nội** · Senior · 30–45tr · shares React, TypeScript', 'same role **45**', '**15**', 'khác vùng **0**', '**10**', '2/5 → **3.2**', '**4**', '**3**', '**80.2 → 80**'],
                ['Frontend **Intern** · Base.vn · HCM · Intern · 8–12tr · shares React', 'same role **45**', 'lệch 3 → **0**', '**15**', 'no overlap **0**', '1/5 → **1.6**', '**4**', '**3**', '**68.6 → 69**'],
                ['Data Engineer · MoMo · HCM · Senior · 35–50tr · shares AWS', 'same category **18**', '**15**', '**15**', '**10**', '1/5 → **1.6**', '**4**', '**3**', '**66.6 → 67**'],
                ['**Kế toán trưởng** · VNG · HCM · Manager · 30–45tr · shares nothing', 'khác category **0**', 'lệch 1 → **9**', '**15**', '**10**', '**0**', '**0**', '**3**', '**37**'],
              ],
            },
            items: [
              'THE ORDER: Tiki 97 · Shopee 81 · VNG 80 · Base.vn 69 · MoMo 67 · Kế toán trưởng 37.',
              'SHOPEE (81) EDGES VNG (80) — and this is the design working, not a rounding accident. “Different role, same city” and “same role, another region” are genuinely close substitutes, and the model says so by one point. Raise Location to 20 and VNG drops below Base.vn; that single number is the main dial on this feature.',
              'THE ACCOUNTING JOB IS STILL THERE at 37, and that is deliberate. If these six are all the market has, the reader sees six cards rather than an empty strip — under the honest headline “Việc làm khác tại Hồ Chí Minh”, because the top score cleared 40 here but would not in a thinner market. With fifty IT postings available it never appears at all.',
              'THE INTERN POSTING (69) OUTSCORES Data Engineer (67) despite paying a fifth as much: same role and same city beat same category. If that reads wrong in production, the fix is Level — raising it from 15 to 20 pushes a three-rung gap further down. Do not fix it by filtering out levels; that reintroduces the empty-section failure this design exists to remove.',
              'NOTHING HERE DEPENDS ON THE READER. Every number above is the same for a signed-out visitor and for a logged-in jobseeker, which is what lets the whole list be cached per job.',
            ],
          },
          {
            label: '3 · Phase 2 — the two things to change once there is data',
            table: {
              cols: ['When', 'Change', 'Why wait'],
              rows: [
                ['The rebuilt skill master data is live and postings routinely carry 5+ resolved skills', 'Raise **Skills** from 8 to about 15, taking the points from Taxonomy (45 → 38).', 'Skill overlap only becomes a reliable signal once both sides reliably have skills. Raising it early would make the five authored categories behave differently from the other sixteen.'],
                ['There is enough click data in the recommendation log', 'Tune every weight against it, same method as the jobseeker match score.', 'The numbers above are a reasoned starting point, not research. They are configuration and should be moved on evidence, never on opinion.'],
              ],
            },
            items: [
              'THE WEIGHTS ARE CONFIGURATION, not code — one version row, stamped on nothing (this score is never stored or shown), but changeable without a deploy and recorded so “why did this list change” has an answer.',
              'THE SCORE IS NEVER SHOWN AND NEVER LEAVES THE BACKEND. No percentage on the card, no field in the response. A reader comparing two jobs does not need a number, and publishing one invites arguments about a model that is admittedly approximate.',
            ],
          },
          {
            label: '4 · The after-apply popup — what each card shows',
            text: 'MOVED 2026-11-03. The popup is fed by **Recommended jobs** — the reader’s own best matches in strict score order — not by this job↔job list. Its fields, the not-pre-checked rule, the 5-per-batch cap, the CV footer and the bulk button are specified at → [Recommended jobs §12f](/m/job-management/recommended-jobs-new-logic#12f-batch-apply-the-after-apply-popup-itself).\n\nThis page feeds ONLY the “Similar jobs” section of the job detail page — and rows 7–12 to its second section for a visitor who is not signed in (1b).\n\nVN — Popup sau khi nộp đơn KHÔNG lấy danh sách này nữa; nó lấy Recommended jobs. Trang này chỉ nuôi section “Việc làm tương tự”.',
            items: [
              'WHY: one popup fed by two features is two lists to explain. The reader has just applied; the most useful next applications are their best matches overall — and with 42 of 100 points on occupation, those are already in the same field as the job they applied to.',
              'THE EARLIER TEXT HERE described reason chips for a gate-and-sort model (“category is the gate so no chip”), a fixed sort (role → location → level → newest) and a “hide below 3 cards” rule. All three are gone with the move; the popup’s chips are the feed’s own reasons (12f).',
            ],
          },
        ],
      },
    },

    {
      name: 'Recommended candidates — matched to an employer’s job',
      site: 'Logic',
      scope: ['BE', 'FE'],
      ready: true,
      notes: 'JOB ↔ JOBSEEKER — the EMPLOYER’S half of the match, on the company Home. The same calculation as Recommended jobs, read from the other end: there we rank jobs for one person, here we rank people for one job. SRM-1345.',
      detail: {
        requirements: [
          {
            label: '1 · What the list is anchored to — a job, picked by status then by last edit',
            text: 'The section is anchored on A JOB. It used to be anchored on a Talent pool folder, and that can never work: `talent_pool` holds `id · company_id · name · kind · created_by · created_at · updated_at` and nothing else. No role, no level, no location, nothing to match against. **A folder is where results are SAVED. It is not the brief that produces them.**\n\nTHE ANCHOR IS THE EMPLOYER’S MOST REAL JOB, NOT THEIR NEWEST. Status decides the tier; inside a tier, the most recently edited job wins. Confirmed 2026-11-03.\n\nVN — Chọn theo trạng thái trước (OPEN → SCHEDULE → DRAFT), trong cùng một bậc thì lấy tin sửa gần nhất. Không neo vào thư mục.',
            table: {
              cols: ['Priority', 'Status', 'Why it sits here'],
              rows: [
                ['**1**', '`OPEN` — and not past its deadline', 'Actually hiring. Anyone surfaced for it can be contacted today.'],
                ['**2**', '`SCHEDULE`', 'Decided and signed off, only waiting for its date.'],
                ['**3**', '`DRAFT`', 'May never be published, but it still beats having no anchor at all.'],
                ['—', '`CLOSED`', '**Never anchors.** A closed posting is not hiring.'],
                ['—', '`REVIEW`', 'A dead value — see below. A legacy row ranks with `DRAFT`.'],
                ['—', 'No job in any tier', 'Heading becomes **Hồ sơ mới cập nhật** — see section 5.'],
              ],
            },
            items: [
              'INSIDE A TIER, ORDER BY LAST UPDATED — NOT BY CREATED. This matters more than it looks: a company with twenty OPEN jobs has no idea why “the newest” was chosen, whereas “the one you were last editing” explains itself in a sentence. It also stops a draft abandoned six months ago from outranking a job the recruiter touched this morning.',
              'THERE IS NO `REVIEW` TIER, AND NOBODY SHOULD ADD ONE. The enum still lists the value, but `JobStatus` states that nothing has produced it since **V468**: a company self-service publish used to be redirected there when the owning company’s `jobApprovalMode` was MANUAL, and it now always publishes straight to `OPEN`. The value survives only so a row written before that change still reads back. If such a row exists, rank it with `DRAFT`.',
              'AN `OPEN` JOB PAST ITS DEADLINE COUNTS AS CLOSED and drops out of tier 1 — otherwise Home offers candidates for a posting nobody can apply to any more.',
              'THE `exposure` FLAG IS IRRELEVANT HERE. It hides a posting from JOBSEEKERS. This is the company’s own dashboard, so a job with exposure off still anchors normally: they are still hiring, they are just not advertising.',
              'CONSIDERED AND NOT TAKEN — anchoring on the job that NEEDS candidates most, i.e. the OPEN job with the fewest applicants for its age. It is better product thinking (a posting with 50 applicants does not need help; one with none after two weeks does), but rejected for phase 1 on two grounds: the default stops being explainable to the recruiter, and the dropdown already makes a wrong default cost one click. Revisit when there is real data on which postings starve.',
              'THE HEADING NAMES THE JOB, and the Figma already does this — the chip reads “Backend developer with 3+ years experience…”, not a folder name. A recruiter has to be able to see what the list is answering without clicking anything.',
              'GIVE THEM A DROPDOWN to switch to another of their jobs. The most recent one is only the default.',
              'THE FOLDER DOES NOT DISAPPEAR — it changes job. It stops being the question and becomes the destination: “Lưu vào thư mục…” on each card.',
            ],
          },
          {
            label: '2 · ONE calculation — a draft is NOT a special case',
            text: 'A draft and a published job go through exactly the same scoring. There is no minimum-information check on a draft, no “is this draft good enough” gate, and no second code path.\n\nA half-filled draft is not rejected — it simply scores LOW, automatically, because of the rule in section 3. That is the whole mechanism.\n\n**Decided 2026-11-03.** VN — Một logic duy nhất. Tin nháp thiếu thông tin thì tự khắc điểm thấp, không cần luật riêng.',
            items: [
              'WHY NO GATE. A gate is a second rule that has to be maintained, argued about and kept in sync with the first one — and it would have to answer “how much information is enough?”, which nobody can answer. Letting the score fall on its own needs no answer and no extra code.',
              'A DRAFT IS WORTH ANCHORING ON. The moment a recruiter is writing a job is the single best moment in the funnel to show them matching people. Nothing is leaked: it is their own company’s draft.',
              'THE SCORING ENGINE IS `ApplicantMatch` — the same seven signals, the SAME POINTS and the same ladders as → [Recommended jobs §7](/m/job-management/recommended-jobs-new-logic#7-how-the-score-is-calculated), read from the other end. It does not care whether the job is published. Two things change against the build: the weights (unified 2026-11-03) and the missing-data rule — both in section 3.',
            ],
          },
          {
            label: '2b · Who counts as a candidate for this job at all — the step that carries the logic',
            text: 'Before anything is scored, the pool is narrowed to people who are plausibly candidates FOR THIS JOB. This is not a performance trick. It is the definition.\n\nTake a candidate when ANY of these is true:\n\n• their desired roles overlap the job’s roles\n• their desired category is the job’s category\n• the skills on their CV overlap the skills on the job\n\nCap the pool at **500** — the same constant the jobseeker-side feed already uses.\n\nVN — Chỉ lấy người trùng role, hoặc trùng nhóm nghề, hoặc trùng kỹ năng. Tối đa 500 người rồi mới chấm điểm.',
            table: {
              cols: ['Read from the job', 'Compared against'],
              rows: [
                ['`job_role_link` — every role on the posting', '`candidate_desired_role` (up to 3)'],
                ['`job_category_id`', '`candidate_profile.desired_category_id`'],
                ['The job’s skills', 'The skills on the candidate’s CV'],
              ],
            },
            items: [
              'WITHOUT THIS STEP THE SCORE LETS STRANGERS THROUGH. Location (20) plus experience (14) plus salary (12) is 46 — over the floor in section 4 — so somebody in the same city with the right years and the right salary would qualify for a job in a completely unrelated field. The floor cannot catch that; only this step can.',
              'IT IS AN **OR**, NOT AN AND. This is a recommendation, not a search: cast wide here, then let the score in section 3 do the ranking. An AND would return almost nobody on a VN database this size.',
              'IT IS ALSO WHAT MAKES A THIN DRAFT RESOLVE ITSELF. A draft with no role, no category and no skills matches nobody at this step, so the list comes back empty and the panel falls through to section 5 — no draft-specific rule anywhere, exactly as decided in section 2.',
              'MATCH ON BOTH WHAT THEY WANT AND WHAT THEY CAN DO. Desired role and category say what they are looking for; the CV’s skills say what they are able to do. An employer needs both to be true, so both are allowed to admit a candidate here and both are scored later.',
            ],
          },
          {
            label: '3 · Information the job does not state is worth 0 — it is NOT thrown away',
            text: 'This is the one real change, and everything else above depends on it.\n\nTODAY the calculation **renormalises**: a signal the job does not state is removed, and the remaining weights are stretched back up to 100. A job that states only a location would score every candidate in that city at 100%.\n\nFROM NOW: every signal keeps its full weight, and a signal the job does not state earns **0** of it. The total is always out of the same 100. And the weights are the SAME TABLE as Recommended jobs — unified 2026-11-03; this page used to print the build’s v3 table (22 / 21 / 20 / 20 / 9 / 5 / 3) while calling itself “the same calculation”.\n\nVN — Tín hiệu nào tin không khai thì được 0 điểm, không bị loại ra khỏi mẫu số. Luôn tính trên thang 100. Trọng số dùng chung với Recommended jobs.',
            table: {
              cols: ['Signal', 'Points', 'From the job', 'From the candidate — DECLARED only', 'Draft states only a location'],
              rows: [
                ['Occupation & role', '42', '`job_role_link` + category', 'desired roles (≤3) + desired category; if both empty, the latest job title on the CV (inferred → 34). NO behaviour — that is personal data', '0'],
                ['Location & work type', '20', 'province(s) + job type', 'desired cities + work type; if empty, the Profile city (inferred → 16)', '**20**'],
                ['Experience', '14', 'year band, else level (12d rung table)', 'years on the Profile; if empty, computed from the CV', '0'],
                ['Salary', '12', 'band + currency', 'desired salary + currency — converted first', '0'],
                ['Industry', '5', '`company.industry_id`', 'desired industries; if empty, the CV’s companies’ industries (→ 4)', '0'],
                ['Skills', '4', 'the job’s skills', 'the CV’s skills', '0'],
                ['Education', '3', 'required level', 'education on the CV', '0'],
                ['**Total**', '**100**', '', '', '**20**'],
              ],
            },
            items: [
              'THAT IS THE POINT: a draft with only a city in it can never produce a card above 20%, so it can never look like a confident match. No gate needed — the number tells the truth by itself.',
              'THE LADDERS ARE THE ONES IN RECOMMENDED JOBS §7 — same role 42 / same group 30 / same category 17; inside the year band 14, adjacent rung 7; and so on. Do not copy them here; one table, one place. The inferred-value discount (80%) applies the same way.',
              'DECLARED ONLY. The jobseeker feed widens a person’s roles and cities from what they open, save and apply to (Recommended jobs §5). That behaviour is never joined into anything employer-facing, so this score reads the declared fields and the CV fallbacks — nothing learned.',
              'IT ALSO FIXES A REAL DEFECT. With renormalising, two cards side by side in one row are not on the same scale: one was scored out of 4 signals and the other out of 7, and both print a percentage. A job that states LESS scores HIGHER. Absolute scoring puts every card on the same 100.',
              '**KNOCK-ON FOR THE APPLICANT BOARD** (section 7 — not a blocker). `ApplicantMatch` is shared with the employer’s applicant list. Absolute scoring does NOT change the ORDER there (every applicant to one job is divided by the same number) — it only lowers the percentage printed on a lightly-filled posting. The printing rule is already set in → [Recommended jobs §9](/m/job-management/recommended-jobs-new-logic#9-a-signal-with-nothing-to-compare-scores-0-we-never-re-scale): fewer than half the signals comparable → no percentage; CV skills that did not resolve → skills count as unknown.',
            ],
          },
          {
            label: '4 · One floor, applied to the result — not to the draft',
            text: 'Because a thin job scores low on purpose, there has to be a point below which the row is not worth showing. This is a floor on the OUTPUT and it applies to published jobs exactly as it does to drafts — it is not a draft rule.\n\nTHE RULE: if the best candidate scores below **40**, the anchor produced nothing usable. Drop to section 5 and change the heading. **Confirmed 2026-11-03.**',
            items: [
              'WHY A FLOOR AT ALL: at 15% the cards are not wrong, they are meaningless, and a row of meaningless cards under a confident heading is how a recruiter learns to stop looking at that part of the page.',
              '40 IS A SETTING, not a constant in the code — it sits beside the match weights so it can be moved without a deploy. The value is agreed; where it lives is not negotiable.',
              'ONE RULE, BOTH CASES. A published job with nothing filled in gets the same treatment as a thin draft. No branch, no exception.',
            ],
          },
          {
            label: '5 · When there is no usable job — “Hồ sơ mới cập nhật”',
            text: 'The section still renders. It does NOT go blank and it does NOT show an empty state here — but **the heading changes**, because the content changed.\n\nThe original problem was never “showing people when there is no job”. It was **promising a match that never happened**. Rename the section and the problem is gone.\n\nVN — Vẫn hiện section, nhưng đổi tiêu đề thành “Hồ sơ mới cập nhật”. Không gắn badge.',
            table: {
              cols: ['Step', 'Rule'],
              rows: [
                ['1 · Filter', 'The hard filters in section 6. Nothing else may appear.'],
                ['2 · Prefer', 'Candidates whose desired industry or job category matches **the company’s own industry** (`company.industry_id`) come first. Even with no job posted, we know what business they are in.'],
                ['3 · Sort', 'Most recently updated CV first — a fresh CV means someone actually looking.'],
                ['4 · Spread', 'At most ONE card per job category, or the row comes out as three QA testers.'],
                ['5 · Rotate', 'Daily, by the general rule in section 5b — it is not a fallback-only behaviour.'],
              ],
            },
            items: [
              'NO “TOP PICK!” BADGE IN THIS MODE, and no percentage. There is no score, so a confidence label would be a lie. The badge belongs only to section 1–4.',
              'SAY WHY THEY ARE THERE — one quiet line under the heading: “Hồ sơ vừa cập nhật trong ngành Truyền thông – Giải trí”. One sentence is the whole difference between a suggestion and a random list.',
              'DO NOT USE YEARS OF EXPERIENCE AS A QUALITY SIGNAL, and never age or gender. More years is not better, it is only different, and it depends entirely on the role.',
            ],
          },
          {
            label: '5b · The list changes every day — a general rule, in BOTH modes',
            text: 'A recruiter opens Home most mornings. If the same three faces sit there all week the section becomes wallpaper, and the day it finally has someone worth seeing, nobody looks.\n\nTHE RULE, and it is the same shape the jobseeker feed already uses: **the score picks the POOL, a shuffle seeded on today’s date picks who is shown from it.** This applies to the scored mode AND to “Hồ sơ mới cập nhật” — it is not a fallback-only trick.\n\nVN — Điểm chọn ra pool, còn hôm nay hiện ai thì do phép xáo trộn gieo theo ngày quyết định. Áp dụng cho cả hai chế độ.',
            table: {
              cols: ['', 'Scored mode', '“Hồ sơ mới cập nhật”'],
              rows: [
                ['The pool', 'Everyone above the 40-point floor, capped at the **top 30**', 'Everyone who passes section 6, ordered by CV recency, capped at the **top 30**'],
                ['Who shows today', 'A shuffle of that pool, seeded on **company id + today’s date**', 'Same mechanism, same seed'],
                ['Reload at lunch', 'The same people — the seed has not changed', 'The same people'],
                ['Tomorrow', 'A different draw from the same pool', 'A different draw'],
              ],
            },
            items: [
              'SEEDED, NEVER RANDOM. Two reasons, both practical: a recruiter who saw someone this morning must be able to find them again this afternoon, and when they ask “who did you show us on Tuesday?” we have to be able to answer. A random shuffle makes both impossible. Seed it on company id + date and the answer is reproducible forever.',
              'INSIDE THE CHOSEN SET, STILL ORDER BY SCORE. The shuffle decides WHO appears; it does not decide the order they appear in. This is the one place this feature differs from the jobseeker rail, and deliberately: that rail is a long row where position matters little, this is three cards where the best match should read first. Daily variety and best-first are not in conflict — they are answering different questions.',
              'IT COMPOSES WITH THE IGNORE RULE, and the order matters: drop anyone shown 3 times without a click (section 3) FIRST, then shuffle what is left. Shuffling first would keep re-dealing people the recruiter has already passed over.',
              'A POOL SMALLER THAN THE ROW IS NOT A BUG. If only two candidates clear the floor, the row shows two, every day, until the data changes. Do not pad it from below the floor to fill the row — that is the exact failure the floor exists to prevent.',
              'WHY 30 AND NOT 80. The jobseeker feed keeps 80 because four different surfaces draw from it. Here there is one surface showing three cards, so 30 gives roughly ten days of variety before anyone repeats, without reaching so far down the ranking that the row stops being a recommendation.',
            ],
          },
          {
            label: '6 · Who is allowed to appear at all',
            text: 'These run BEFORE any scoring or sorting, in every mode including section 5. A candidate who fails any of them is not in the pool.',
            table: {
              cols: ['Filter', 'Why'],
              rows: [
                ['CV search is switched ON by the candidate', 'We have no right to show someone who did not agree to be found. Non-negotiable.'],
                ['The CV is Qualified', 'The CV-quality gate already exists — see → [CV qualification](/m/resume-management/cv-qualification-apply-cv-search). A CV we could not read must never reach the company Home.'],
                ['The CV has **work experience and education** filled in', 'Below that there is nothing for a recruiter to judge, whatever the score says. **Skills are NOT required here** — decided 2026-11-03. Only 26% of roles have authored skills, so demanding them would empty the pool for three quarters of the catalogue; and a candidate with no skills on file can still reach the list through desired role or category in section 2b.'],
                ['Not already in one of this company’s pools', 'A person the company has already saved is not a discovery. Showing them again wastes the slot.'],
              ],
            },
            items: [
              'WHAT THE CARD SHOWS IS NOT THIS PAGE’S BUSINESS. This feature decides WHICH candidates appear and in what order; the card layout is the Figma’s. Nothing here adds, removes or renames a field on it.',
            ],
          },
          {
            label: '7 · Two decisions this feature is waiting on — SRM-1345',
            text: 'The selection logic in sections 1–6 is complete and buildable. What follows is two closed decisions and one knock-on for a different screen — none of them holds this feature up.',
            warn: 'Whoever changes `ApplicantMatch` must tell the Applicants screen’s owner. The ranking there does not move — every applicant to one job is divided by the same number — but the printed percentage drops on a lightly-filled posting.',
            table: {
              cols: ['#', 'Decision', 'Status'],
              rows: [
                ['1', 'The **40-point floor** in section 4.', '**Confirmed 2026-11-03** — 40 it is, held as a setting beside the weights.'],
                ['2', 'The **Applicants board** shares `ApplicantMatch`, so absolute scoring changes the percentage it prints on a thin posting. Its ranking is unaffected.', 'A consequence for whoever builds that screen — **not a blocker here**, and not a question for this ticket.'],
                ['3', 'The **weight table** — this page printed the build’s v3 weights (22 / 21 / 20 / 20 / 9 / 5 / 3) while calling itself “the same calculation” as Recommended jobs (42 / 20 / 14 / 12 / 5 / 4 / 3).', '**Unified 2026-11-03 (audit)** — one table, Recommended jobs §7; section 3 of this page now reads from it. Declared sources only on this side.'],
              ],
            },
            items: [
              'THE ORDER ON THE APPLICANT BOARD DOES NOT MOVE. Every applicant to one job is divided by the same number, so absolute scoring ranks them identically. Only the printed percentage changes, and only on a posting that states little.',
              'TICKET: **SRM-1345** (sub-task · reviewer Thu). The three-step logic was posted there as a comment on 2026-11-03, and that comment links back to this page.',
            ],
          },
        ],
      },
    },
    {
      name: 'Job tags — keyword links on the job detail',
      site: 'Jobseekers',
      scope: ['FE'],
      ready: true,
      notes: 'A strip of keyword chips at the foot of the job detail, BUILT FROM FIELDS THE JOB ALREADY HAS — industry, category, role, level, location, skills, company. Each chip opens the job search with that filter already applied. Nothing new for the employer to fill in. Decided 2026-10-28 after a client asked why the page has no tags; option A only (no SEO landing pages).',
      detail: {
        requirements: [
          {
            label: '1 · What a job tag is, and why the page has them',
            text: 'A job tag is a **link**, not a label. It takes one value the job already carries — “Kế toán / Kiểm toán”, “Hà Nội”, “React” — and opens the list of OTHER open jobs with that same value. Saramin KR (hashtags under the posting) and VietnamWorks (“Từ khoá”) both ship it.\n\nIt does two jobs, neither of them for the employer:\n\n1. **Keeps a candidate who landed on the wrong job.** Most job-detail visits come from Google or a shared link. When the job is close but not right, the reader has nowhere to go but back. One tap on “Kiểm toán” or “Hà Nội” gives them the alternatives.\n2. **Internal links for search engines.** Every job page links to the same handful of filtered lists, which tells Google those lists matter. This comes free with the chips; building real SEO landing pages for them is a separate, LATER piece of work and is NOT part of this feature.',
            items: [
              '**DECIDED 2026-10-28 — option A only.** Auto-generated chips linking to the existing search page with a filter pre-applied.\n\nConsidered and NOT taken now: (B) dedicated SEO landing pages per tag (clean URL, own title / meta) — real SEO work, deferred, not dropped; (C) employers typing their own tags — rejected outright: free-text tags invite keyword stuffing, spell the same thing five ways, and would need moderation.',
              '**THE STRIP THE BUILD HID ON 2026-09-15 IS THE STARTING POINT, NOT A NEW COMPONENT.** svn-web already has `FooterUtilities` → `TagChips` at the foot of the job detail, commented out because it (1) only printed the skill list a second time, as keyword searches, and (2) rendered a doubled hash (`##A/B Testing`). This feature replaces its DATA and fixes both faults; the slot and the chip component stay.',
              '**YES, THE CHIPS REPEAT VALUES FROM “THÔNG TIN VIỆC LÀM” — ON PURPOSE.** That block states facts; the strip is the place to act on them. VietnamWorks repeats them the same way. What was wrong in September was repeating ONLY the skills, as plain keyword searches, which added nothing.',
            ],
          },
          {
            label: '2 · Which chips, in what order, and where each one goes',
            text: 'Chips are built from the posting’s STRUCTURED fields, in the order below. A field the posting leaves empty simply produces no chip. The chip text is the catalogue name in the page language (VI / EN / KO) — the same words the “Thông tin việc làm” block prints.',
            table: {
              cols: ['#', 'Chip from', 'Posting field', 'Click opens', 'Max'],
              rows: [
                ['1', 'Industry', '`hiringBrief.industryId`', '`/search?industry=<code>`', '1'],
                ['2', 'Job category', '`jobCategoryId`', '`/search?category=<code>`', '1'],
                ['3', 'Job role', '`roleIds`', '`/search?role=<code>` — one chip per role', '3'],
                ['4', 'Job level', '`jobLevelIds`', '`/search?level=<code>` — one chip per level', '3'],
                ['5', 'Location (province)', '`hiringBrief.cityCodes`, else the working locations’ provinces', '`/search?province-code=<code>` — one chip per province', '3'],
                ['6', 'Skill', '`tags[]` where `kind = SKILL`', '`/search?skill=<code>`', '8'],
                ['7', 'Company', '`company.slug`', 'The company’s jobs page `/companies/<slug>/jobs`', '1'],
              ],
            },
            items: [
              '**ORDER IS BROAD → NARROW → COMPANY.** Industry and category first (the widest lists), then role, level, place, skills, and the employer last. The reader who wants alternatives meets the broad links first.',
              '**NEVER A CHIP FOR:** benefits (`kind = BENEFIT` — “Bảo hiểm” is not a way to find a job), salary, contract or work type, education, headcount. Only fields the search page can filter on become chips.',
              '**NO DUPLICATES.** Two chips with the same text in the same language (e.g. an industry and a category both named “Bất động sản”) collapse into the FIRST one in the order above.',
              '**ANONYMOUS POSTING (SRM-737) — NO COMPANY CHIP.** The posting hides its employer everywhere else; a company link here would undo that.',
              '**NO CODE, NO CHIP.** The search page filters on catalogue CODES; the job detail payload carries ids (and skill names). Resolve id → code through the catalogues the page already fetches. A value that cannot be resolved to a code (catalogue down, row deactivated) is DROPPED — never fall back to a free-text `?keyword=` link, which lands on a different, fuzzier list than the chip promises. If the skill tags do not carry a code today, svn-be adds it to the tag payload.',
            ],
          },
          {
            label: '3 · How the strip looks and behaves',
            items: [
              '**WHERE:** the foot of the job detail panel — the slot `FooterUtilities` already occupies — after the company block and the relevant-jobs carousel, before the page’s ad banner. Same on desktop and mobile.',
              '**HEADING:** “Từ khoá” / “Keywords” / “키워드”, then the chips wrapping onto as many lines as they need.',
              '**CHIP TEXT HAS NO “#”.** Plain catalogue name, so nothing can double it. Same chip style the page uses elsewhere; hover darkens it.',
              '**FIRST 10 CHIPS SHOW, THE REST BEHIND “+”** (the existing `TagChips` toggle; “−” collapses again). The collapse is in the markup only — every chip is in the HTML from the first render, so search engines see all the links.',
              '**REAL LINKS, SAME TAB.** Each chip is an `<a href>` rendered on the server, followable (no `nofollow`). Opening in the same tab is deliberate: the reader is leaving this job for a list, and “back” returns them here.',
              '**ZERO CHIPS → NO STRIP.** No heading, no empty gap.',
              '**THE SEARCH PAGE SHOWS THE FILTER IT WAS GIVEN.** Landing on `/search?industry=…` shows that industry selected in the filter bar, removable like any filter the reader picked. Nothing new to build here as long as the param is one `/search` already reads.',
              '**MEASURED.** Every chip link carries `entry=job-tag`, a new search-entry token next to `header-panel` / `search-bar` / `suggest`, so analytics can say how many searches the tags start. That number is what decides whether option B is ever worth building.',
              '**PREVIEW PAGE:** the employer’s job preview (`/jobs/preview`) shows the strip exactly as the live page will.',
            ],
          },
        ],
      },
    },
  ],
}
