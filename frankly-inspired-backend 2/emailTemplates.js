/**
 * Email templates for the Frankly Inspired backend.
 *
 * Keep the acknowledgement copy here in sync with the copy Franklin
 * approved (see the main site's README.md, "Automated acknowledgement
 * email"). Do not embellish or add claims not already on the site —
 * same content guardrails as the rest of the project.
 */

const SITE = 'https://franklyinspired.associates';

const BRAND = {
  navy: '#11233D',
  gold: '#B28E42',
  lightGray: '#F3F5F7',
};

function wrapEmail(bodyHtml) {
  return `
  <div style="background:${BRAND.lightGray};padding:32px 16px;font-family:Georgia,'Times New Roman',serif;color:#23282D;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border-top:3px solid ${BRAND.gold};padding:32px;">
      <p style="font-family:Arial,sans-serif;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:${BRAND.gold};margin:0 0 16px;">
        Frankly Inspired and Associates, LLC
      </p>
      ${bodyHtml}
    </div>
  </div>`;
}

/** Sent to the person who submitted the Contact form. */
function contactAcknowledgementEmail(fields) {
  const firstName = (fields.name || '').trim().split(/\s+/)[0] || 'there';
  const html = wrapEmail(`
    <h1 style="font-size:20px;color:${BRAND.navy};margin:0 0 20px;">Thank you for contacting Frankly Inspired</h1>
    <p>Hi ${escapeHtml(firstName)},</p>
    <p>Thank you for reaching out to Frankly Inspired and Associates, LLC.</p>
    <p>I appreciate the opportunity to learn more about your organization and the work you're navigating. Your inquiry has been received and will be reviewed shortly.</p>
    <p>If you have not already scheduled a conversation, you are welcome to select a convenient time for a 30 minute introductory conversation:</p>
    <p style="margin:24px 0;">
      <a href="https://calendly.com/fparham/30min" style="background:${BRAND.gold};color:${BRAND.navy};text-decoration:none;padding:12px 24px;border-radius:4px;font-family:Arial,sans-serif;font-weight:bold;font-size:14px;display:inline-block;">Schedule a Conversation</a>
    </p>
    <h2 style="font-size:16px;color:${BRAND.navy};margin:28px 0 8px;">Before we talk (optional, about 15 minutes)</h2>
    <p style="margin:0 0 8px;">If you'd like our first conversation to go straight to what matters, these three things help most:</p>
    <ol style="margin:0 0 16px 18px;padding:0;">
      <li style="margin-bottom:6px;"><a href="${SITE}/assessment" style="color:${BRAND.navy};">Take the free 7-minute self-assessment</a>. It builds your Health Index across all seven dimensions; bring it or email it to me.</li>
      <li style="margin-bottom:6px;">Have these on hand if they exist: your latest filed Form 990, this year's budget, your bylaws, and any strategic plan.</li>
      <li style="margin-bottom:6px;"><a href="${SITE}/candid-seal" style="color:${BRAND.navy};">Check your Candid Seal path</a>, so we know where your public profile stands.</li>
    </ol>
    <p>None of this is required. I look forward to learning more about your organization, your goals, and what a useful engagement could look like.</p>
    <p style="margin-top:28px;">In partnership,<br>Franklin D. Parham<br>Founder and Principal<br>Frankly Inspired and Associates, LLC</p>
  `);
  return {
    subject: 'Thank you for contacting Frankly Inspired',
    html,
  };
}

/** Footer line on every lead notification. The daily Gmail import uses the
 *  "Lead reference" value as its de-duplication key, so a lead this backend
 *  already sent straight to the operations app is never imported twice. */
function leadRefHtml(leadRef, osAdded) {
  if (!leadRef) return '';
  return `
    <p style="font-family:Arial,sans-serif;font-size:12px;color:#6b7480;border-top:1px solid #e2e6ea;padding-top:10px;margin-top:20px;">
      Lead reference: ${escapeHtml(leadRef)}<br>
      ${osAdded ? 'Already added to Prospecting in your operating system.' : 'Your operating system was asleep; it is being added in the background within about five minutes.'}
    </p>`;
}

/** Sent to Franklin when a Contact form inquiry comes in. `scoreContext`
 *  is the decoded, verified score_ref payload ({stage, score, band}) when
 *  this visitor arrived via the free InstitutionalOS scorecard, or null -
 *  see scoreRef.js and grantpass-backend's auth.py for how it's signed. */
function contactNotificationEmail(fields, scoreContext, leadRef, osAdded) {
  const row = (label, value) => `
    <tr>
      <td style="padding:6px 12px 6px 0;color:#6b7480;font-family:Arial,sans-serif;font-size:13px;vertical-align:top;white-space:nowrap;">${escapeHtml(label)}</td>
      <td style="padding:6px 0;font-family:Arial,sans-serif;font-size:13px;">${escapeHtml(value || '—')}</td>
    </tr>`;
  const supportAreas = Array.isArray(fields.support_area) ? fields.support_area.join(', ') : (fields.support_area || '—');
  const scoreContextHtml = scoreContext ? `
    <p style="font-family:Arial,sans-serif;font-size:13px;background:${BRAND.lightGray};border-left:3px solid ${BRAND.gold};padding:10px 14px;margin:0 0 16px;">
      <strong>Arrived from the free InstitutionalOS scorecard:</strong> ${escapeHtml(scoreContext.stage || '')} stage, score ${escapeHtml(scoreContext.score != null ? String(scoreContext.score) : '—')}/100 (${escapeHtml(scoreContext.band || '')}).
    </p>` : '';
  const html = wrapEmail(`
    <h1 style="font-size:18px;color:${BRAND.navy};margin:0 0 16px;">New inquiry from the website</h1>
    ${scoreContextHtml}
    <table style="border-collapse:collapse;width:100%;">
      ${row('Name', fields.name)}
      ${row('Organization', fields.organization)}
      ${row('Title / Role', fields.title)}
      ${row('Email', fields.email)}
      ${row('Phone', fields.phone)}
      ${row('Org. website', fields.org_website)}
      ${row('Support area(s)', supportAreas)}
      ${row('Timeline', fields.timeline)}
      ${row('Referral', fields.referral)}
    </table>
    <p style="font-family:Arial,sans-serif;font-size:13px;color:#6b7480;margin-top:16px;">Challenge / opportunity:</p>
    <p style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap;">${escapeHtml(fields.challenge)}</p>
    ${leadRefHtml(leadRef, osAdded)}
  `);
  return {
    subject: `New inquiry: ${fields.organization || fields.name || 'Website contact form'}`,
    html,
  };
}

/** Sent to a visitor who asks to have their results emailed (any of the
 *  five tools; payload.toolName names which one). */
function assessmentResultsEmail(payload) {
  const toolName = payload.toolName || 'Nonprofit Sustainability Self-Assessment';
  const bars = (payload.pillarScores || []).map(p => `
    <tr>
      <td style="padding:4px 0;font-family:Arial,sans-serif;font-size:13px;width:55%;">${escapeHtml(p.label)}</td>
      <td style="padding:4px 0;font-family:Arial,sans-serif;font-size:13px;color:${BRAND.gold};font-weight:bold;">${Math.round(p.pct)}%</td>
    </tr>`).join('');
  const html = wrapEmail(`
    <h1 style="font-size:20px;color:${BRAND.navy};margin:0 0 8px;">Your ${escapeHtml(toolName)} Results</h1>
    <p style="font-family:Arial,sans-serif;font-size:36px;font-weight:bold;color:${BRAND.gold};margin:16px 0 0;">${Math.round(payload.scorePct)}%</p>
    <p style="font-family:Arial,sans-serif;font-size:13px;text-transform:uppercase;letter-spacing:0.06em;color:${BRAND.navy};font-weight:bold;margin:4px 0 20px;">${escapeHtml(payload.band || '')}</p>
    <table style="border-collapse:collapse;width:100%;margin-bottom:20px;">${bars}</table>
    ${payload.narrative ? `<p>${escapeHtml(payload.narrative)}</p>` : ''}
    <p>This is a directional self-assessment based on your own responses, not a formal audit or guarantee of any outcome. If you'd like to talk through what it means for your organization:</p>
    <p style="margin:24px 0;">
      <a href="https://calendly.com/fparham/30min" style="background:${BRAND.gold};color:${BRAND.navy};text-decoration:none;padding:12px 24px;border-radius:4px;font-family:Arial,sans-serif;font-weight:bold;font-size:14px;display:inline-block;">Schedule a Strategy Conversation</a>
    </p>
    <p style="margin-top:28px;">In partnership,<br>Franklin D. Parham<br>Founder and Principal<br>Frankly Inspired and Associates, LLC</p>
  `);
  return {
    subject: payload.tool === 'self-assessment' && payload.gap
      ? `Your free check-up results: ${payload.gap} breaks first`
      : `Your ${toolName} Results`,
    html,
  };
}

/** Sent to Franklin when someone completes a tool and asks for results by email.
 *  The "Email:", "Composite score:" and "By pillar:" lines are what the daily
 *  Gmail import parses, so keep their wording. */
function assessmentLeadNotificationEmail(payload, leadRef, osAdded) {
  const areas = (payload.pillarScores || []);
  const bars = areas.map(p => `${p.label}: ${Math.round(p.pct)}%`).join(' · ');
  const low = areas.length ? areas.reduce((a, b) => (b.pct < a.pct ? b : a)) : null;
  const row = (k, v) => `<p style="font-family:Arial,sans-serif;font-size:13px;margin:0 0 8px;"><strong>${k}:</strong> ${v}</p>`;
  const who = payload.name || payload.email;
  const orgName = payload.org ? payload.org.name : (payload.orgName || '');
  const pathShort = payload.path ? payload.path.split(':')[0] : '';
  const html = wrapEmail(`
    <h1 style="font-size:18px;color:${BRAND.navy};margin:0 0 6px;">New check-up lead</h1>
    <p style="font-family:Arial,sans-serif;font-size:13px;color:#6b7480;margin:0 0 16px;">Reply within two hours if you can: leads go cold fast.</p>
    ${payload.name ? row('Name', escapeHtml(payload.name)) : ''}
    ${row('Email', escapeHtml(payload.email))}
    ${payload.org ? row('Organization', `${escapeHtml(payload.org.name)} (EIN ${escapeHtml(payload.org.ein)}${payload.org.state ? ', ' + escapeHtml(payload.org.state) : ''}) &middot; <a href="https://projects.propublica.org/nonprofits/organizations/${escapeHtml(payload.org.ein.replace('-', ''))}">990s</a>`) : (payload.orgName ? row('Organization', escapeHtml(payload.orgName)) : '')}
    ${payload.path ? row('Path', escapeHtml(payload.path)) : ''}
    ${payload.trigger ? row('What is happening', escapeHtml(payload.trigger)) : ''}
    ${payload.stageFacts ? row('Stage', escapeHtml(payload.stageFacts)) : ''}
    ${row('Score', `${Math.round(payload.scorePct)}% (${escapeHtml(payload.band || '')})`)}
    ${payload.gap ? row('Most likely to break first', escapeHtml(payload.gap) + (areas.find((p) => p.label === payload.gap) ? ` (${Math.round(areas.find((p) => p.label === payload.gap).pct)}%)` : '')) : (low ? row('Most likely to break first', `${escapeHtml(low.label)} (${Math.round(low.pct)}%)`) : '')}
    ${payload.answer ? row('What their results told them', escapeHtml(payload.answer)) : ''}
    ${payload.recommendation ? row('Recommendation shown', escapeHtml(payload.recommendation)) : ''}
    ${payload.legacy ? row('Legacy Readiness', `${payload.legacy.met} of 6${payload.legacy.missing.length ? ' &middot; missing: ' + escapeHtml(payload.legacy.missing.join('; ')) : ''}`) : ''}
    ${row('By area', escapeHtml(bars))}
    ${payload.tool && payload.tool !== 'self-assessment' ? row('Tool', escapeHtml(payload.toolName || '')) : ''}
    ${payload.seal ? row('Candid Seal path', escapeHtml(payload.seal)) : ''}
    ${osAdded ? `<p style="font-family:Arial,sans-serif;font-size:13px;margin:16px 0 0;"><strong>Next:</strong> a first note drafted for you is waiting in your operations app's Outbox. Read it, make it yours, and send.</p>` : ''}
    ${leadRefHtml(leadRef, osAdded)}
  `);
  return {
    subject: `New check-up lead: ${who}${orgName ? ', ' + orgName : ''}${pathShort ? ' (' + pathShort + ' path)' : ''}`,
    html,
  };
}

/** Sent to a visitor who asks for their free InstitutionalOS scorecard
 *  result by email. `r` = {stage, stageName, overall, band, decision,
 *  dimensions:[{name, score, note, liftTarget}], continueUrl}. */
function scorecardResultsEmail(r) {
  const dims = (r.dimensions || []);
  const lowest = dims.length ? dims.reduce((a, b) => ((b.score ?? 0) < (a.score ?? 0) ? b : a)) : null;
  const rows = dims.map(d => `
    <tr>
      <td style="padding:6px 8px 6px 0;font-family:Arial,sans-serif;font-size:13px;vertical-align:top;width:45%;">${escapeHtml(d.name)}</td>
      <td style="padding:6px 8px;font-family:Arial,sans-serif;font-size:13px;color:${BRAND.gold};font-weight:bold;vertical-align:top;">${Math.round(d.score ?? 0)}</td>
      <td style="padding:6px 0;font-family:Arial,sans-serif;font-size:12px;color:#6b7480;vertical-align:top;">${escapeHtml(d.note || '')}</td>
    </tr>`).join('');
  const html = wrapEmail(`
    <h1 style="font-size:20px;color:${BRAND.navy};margin:0 0 8px;">Your InstitutionalOS Scorecard Result</h1>
    <p style="font-family:Arial,sans-serif;font-size:13px;color:#6b7480;margin:0;">${escapeHtml(r.stageName || r.stage || '')} stage</p>
    <p style="font-family:Arial,sans-serif;font-size:36px;font-weight:bold;color:${BRAND.gold};margin:16px 0 0;">${Math.round(r.overall ?? 0)}<span style="font-size:16px;color:#6b7480;">/100</span></p>
    <p style="font-family:Arial,sans-serif;font-size:13px;text-transform:uppercase;letter-spacing:0.06em;color:${BRAND.navy};font-weight:bold;margin:4px 0 20px;">${escapeHtml(r.band || '')}${r.decision ? ' &middot; ' + escapeHtml(r.decision) : ''}</p>
    <table style="border-collapse:collapse;width:100%;margin-bottom:20px;">${rows}</table>
    ${lowest ? `<p><strong>Where to look first:</strong> ${escapeHtml(lowest.name)} scored lowest. A 90-day target that closes a quarter of the gap would be ${Math.round(lowest.liftTarget ?? ((lowest.score ?? 0) + 0.25 * (100 - (lowest.score ?? 0))))}.</p>` : ''}
    <p>This is a self-described estimate from what you wrote, not a verified score. A paid InstitutionalOS Diagnostic verifies the evidence behind each dimension and ends with a written plan.</p>
    <p style="margin:24px 0;">
      <a href="${escapeHtml(r.continueUrl || 'https://calendly.com/fparham/30min')}" style="background:${BRAND.gold};color:${BRAND.navy};text-decoration:none;padding:12px 24px;border-radius:4px;font-family:Arial,sans-serif;font-weight:bold;font-size:14px;display:inline-block;">Talk Through This Result</a>
    </p>
    <p style="margin-top:28px;">In partnership,<br>Franklin D. Parham<br>Founder and Principal<br>Frankly Inspired and Associates, LLC</p>
  `);
  return { subject: 'Your InstitutionalOS Scorecard Result', html };
}

/** Sent to Franklin when a scorecard visitor leaves their email. */
function scorecardLeadNotificationEmail(r, email, leadRef, osAdded) {
  const dims = (r.dimensions || []).map(d => `${d.name}: ${Math.round(d.score ?? 0)}`).join(' · ');
  const html = wrapEmail(`
    <h1 style="font-size:18px;color:${BRAND.navy};margin:0 0 16px;">New scorecard lead</h1>
    <p style="font-family:Arial,sans-serif;font-size:13px;"><strong>Email:</strong> ${escapeHtml(email)}</p>
    ${r.orgName ? `<p style="font-family:Arial,sans-serif;font-size:13px;"><strong>Organization:</strong> ${escapeHtml(r.orgName)}</p>` : ''}
    <p style="font-family:Arial,sans-serif;font-size:13px;"><strong>Stage:</strong> ${escapeHtml(r.stageName || r.stage || '')}</p>
    <p style="font-family:Arial,sans-serif;font-size:13px;"><strong>Overall:</strong> ${Math.round(r.overall ?? 0)}/100 (${escapeHtml(r.band || '')})</p>
    <p style="font-family:Arial,sans-serif;font-size:13px;"><strong>By dimension:</strong> ${escapeHtml(dims)}</p>
    ${leadRefHtml(leadRef, osAdded)}
  `);
  return { subject: `New scorecard lead: ${r.orgName || email}`, html };
}

function escapeHtml(str) {
  if (str === undefined || str === null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/** The one opt-in 90-day re-check reminder. Sent once; the address is
 *  deleted from the reminders table as soon as it goes out. */
function recheckReminderEmail({ toolName }) {
  const html = wrapEmail(`
    <h1 style="font-size:20px;color:${BRAND.navy};margin:0 0 20px;">Time for your 90-day re-check</h1>
    <p>Ninety days ago you scored your organization with the ${escapeHtml(toolName || 'InstitutionalOS Health Index')} and asked for a reminder to check again.</p>
    <p>Retake the tools in the same browser you used last time, and your Health Index will show exactly which dimensions moved, and whether your Candid Seal level changed.</p>
    <p style="margin:24px 0;">
      <a href="${SITE}/health-index" style="background:${BRAND.gold};color:${BRAND.navy};text-decoration:none;padding:12px 24px;border-radius:4px;font-family:Arial,sans-serif;font-weight:bold;font-size:14px;display:inline-block;">See Your Health Index</a>
    </p>
    <p>If progress has stalled on your likely constraint, a 30-minute conversation is often the fastest way to find out why: <a href="https://calendly.com/fparham/30min" style="color:${BRAND.navy};">schedule a time</a>.</p>
    <p style="margin-top:28px;">In partnership,<br>Franklin D. Parham<br>Founder and Principal<br>Frankly Inspired and Associates, LLC</p>
    <p style="font-family:Arial,sans-serif;font-size:11px;color:#6b7480;margin-top:24px;">This is the one reminder you asked for; your address has now been deleted from our reminder list. You won't get any other emails from it.</p>
  `);
  return { subject: 'Your 90-day Health Index re-check', html };
}

/** Weekly check-in reminder for a client working a 90-Day Improvement
 * Plan in their InstitutionalOS portal. Sent only while a check-in is due. */
function checkinReminderEmail({ contactName, orgName, portalUrl, nextAction, actionsDone, actionsTotal, target }) {
  const hi = contactName ? `Hi ${escapeHtml(String(contactName).split(' ')[0])},` : 'Hello,';
  const html = wrapEmail(`
    <h1 style="font-size:20px;color:${BRAND.navy};margin:0 0 20px;">Your 15-minute weekly check-in</h1>
    <p>${hi}</p>
    <p>It's time for this week's check-in on ${escapeHtml(orgName)}'s 90-Day Improvement Plan${target ? `: <em>${escapeHtml(target)}</em>` : ''}.</p>
    ${actionsTotal ? `<p>${actionsDone} of ${actionsTotal} actions are done.${nextAction ? ` Next up: <strong>${escapeHtml(nextAction)}</strong>.` : ''}</p>` : ''}
    <p>Five quick questions: what got done, what's blocked, what evidence you added, what decision you need, and what happens before next week. You can also update each action's status.</p>
    <p style="margin:24px 0;">
      <a href="${portalUrl}#plan" style="background:${BRAND.gold};color:${BRAND.navy};text-decoration:none;padding:12px 24px;border-radius:4px;font-family:Arial,sans-serif;font-weight:bold;font-size:14px;display:inline-block;">Open your check-in</a>
    </p>
    <p>Blocked on something? Reply to this email and I'll help you work through it.</p>
    <p style="margin-top:28px;">In partnership,<br>Franklin D. Parham<br>Founder and Principal<br>Frankly Inspired and Associates, LLC</p>
    <p style="font-family:Arial,sans-serif;font-size:11px;color:#6b7480;margin-top:24px;">You get this only while your plan's weekly check-in is due. Reply "stop" and Franklin will turn these reminders off.</p>
  `);
  return { subject: `Weekly check-in: ${orgName}`, html };
}

const PERMISSION_LABELS = {
  named: 'Yes, with my name and organization',
  anonymous: 'Yes, anonymously (role only)',
  private: 'No, for Franklin only',
};

/** Sent to Franklin when a client submits /feedback. Includes a ready-to-paste
 * entry for src/data/proof.ts when the client allowed publishing. */
function feedbackNotificationEmail(f, id) {
  const js = (v) => JSON.stringify(String(v || ''));
  let snippet = '';
  if (f.permission !== 'private' && f.quote) {
    snippet = f.permission === 'named'
      ? `{ quote: ${js(f.quote)}, name: ${js(f.name)}, role: ${js(f.role)}, org: ${js(f.organization)} },`
      : `{ quote: ${js(f.quote)}, role: ${js(f.role || 'Nonprofit leader')} },`;
  }
  const row = (label, value) => value ? `<tr><td style="padding:6px 12px 6px 0;color:#6b7480;font-family:Arial,sans-serif;font-size:13px;vertical-align:top;white-space:nowrap;">${escapeHtml(label)}</td><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px;">${escapeHtml(value)}</td></tr>` : '';
  const html = wrapEmail(`
    <h2 style="color:${BRAND.navy};margin:0 0 12px;">New client feedback${f.rating != null ? ` (${f.rating}/10)` : ''}</h2>
    <table style="border-collapse:collapse;">
      ${row('From', `${f.name}${f.role ? ', ' + f.role : ''}`)}
      ${row('Organization', f.organization)}
      ${row('Email', f.email)}
      ${row('Would recommend', f.rating != null ? `${f.rating} out of 10` : '')}
      ${row('What changed', f.result)}
      ${row('Testimonial', f.quote)}
      ${row('Permission to publish', PERMISSION_LABELS[f.permission])}
    </table>
    ${snippet ? `<p style="font-family:Arial,sans-serif;font-size:13px;margin:20px 0 6px;"><strong>To put this on the site</strong>, add this line to the <code>testimonials</code> list in <code>src/data/proof.ts</code> (or ask Claude to):</p>
    <pre style="background:${BRAND.lightGray};padding:12px;font-size:12px;white-space:pre-wrap;word-break:break-word;">${escapeHtml(snippet)}</pre>` : '<p style="font-family:Arial,sans-serif;font-size:13px;margin-top:18px;">Not for publishing.</p>'}
    <p style="font-family:Arial,sans-serif;font-size:11px;color:#6b7480;margin-top:20px;">Feedback #${escapeHtml(String(id || 'not saved'))}</p>
  `);
  return { subject: `Client feedback: ${f.organization || f.name}${f.permission !== 'private' ? ' (OK to publish)' : ''}`, html };
}

/** Sent to the client after they submit /feedback. */
function feedbackThanksEmail(f) {
  const first = String(f.name || '').trim().split(/\s+/)[0] || 'there';
  const html = wrapEmail(`
    <p>Hi ${escapeHtml(first)},</p>
    <p>Thank you for taking the time to share how our work together went. It genuinely helps.</p>
    ${f.permission === 'private' ? '<p>As you asked, what you wrote stays between us.</p>' : `<p>You said we may share your words ${f.permission === 'named' ? 'with your name and organization' : 'anonymously, with your role only'}. If you ever want to change that or take it down, just reply to this email.</p>`}
    <p style="margin-top:28px;">In partnership,<br>Franklin D. Parham<br>Founder and Principal<br>Frankly Inspired and Associates, LLC</p>
  `);
  return { subject: 'Thank you for your feedback', html };
}

/** Saved check-up progress: the link to finish, sent right away, and the
 * weekly reminder (sent until the visitor finishes or presses stop). */
function progressButton(url, label) {
  return `<p style="margin:24px 0;"><a href="${url}" style="background:${BRAND.gold};color:${BRAND.navy};text-decoration:none;padding:12px 24px;border-radius:4px;font-family:Arial,sans-serif;font-weight:bold;font-size:14px;display:inline-block;">${label}</a></p>`;
}
function progressFooter(stopUrl) {
  return `<p style="margin-top:28px;">In partnership,<br>Franklin D. Parham<br>Founder and Principal<br>Frankly Inspired and Associates, LLC</p>
    <p style="font-family:Arial,sans-serif;font-size:11px;color:#6b7480;margin-top:24px;">You saved your progress on the free check-up, so a reminder comes once a week until you finish. Reminders stop the moment you finish, or <a href="${stopUrl}" style="color:#6b7480;">stop them now</a>; your address and saved answers are then deleted. No mailing list.</p>`;
}
function progressSavedEmail({ resumeUrl, stopUrl, answered, total }) {
  const left = Math.max(0, (total || 0) - (answered || 0));
  const html = wrapEmail(`
    <h1 style="font-size:20px;color:${BRAND.navy};margin:0 0 20px;">Your check-up is saved</h1>
    <p>You've answered ${answered} of ${total} questions. ${left ? `About ${Math.max(1, Math.round(left * 0.25))} minute${Math.round(left * 0.25) > 1 ? 's' : ''} to go.` : ''}</p>
    <p>This link opens the check-up right where you left off, on any device:</p>
    ${progressButton(resumeUrl, 'Finish my check-up')}
    <p>When you finish, you'll see where your organization is on the path from idea to legacy, the gap that will break first, and a first step for the next 90 days.</p>
    ${progressFooter(stopUrl)}
  `);
  return { subject: 'Your free check-up is saved', html };
}
function progressReminderEmail({ resumeUrl, stopUrl, answered, total }) {
  const left = Math.max(0, (total || 0) - (answered || 0));
  const html = wrapEmail(`
    <h1 style="font-size:20px;color:${BRAND.navy};margin:0 0 20px;">${left} question${left === 1 ? '' : 's'} left on your check-up</h1>
    <p>You've answered ${answered} of ${total}. Your answers are saved, so you can pick up right where you left off.</p>
    ${progressButton(resumeUrl, 'Finish my check-up')}
    <p>The last few questions are what show the gap that will break first, and whether your organization could run without its founder.</p>
    ${progressFooter(stopUrl)}
  `);
  return { subject: `${left} question${left === 1 ? '' : 's'} left on your free check-up`, html };
}

module.exports = {
  progressSavedEmail,
  progressReminderEmail,
  feedbackNotificationEmail,
  feedbackThanksEmail,
  recheckReminderEmail,
  checkinReminderEmail,
  contactAcknowledgementEmail,
  contactNotificationEmail,
  assessmentResultsEmail,
  assessmentLeadNotificationEmail,
  scorecardResultsEmail,
  scorecardLeadNotificationEmail,
};
