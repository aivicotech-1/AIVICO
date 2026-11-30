// Resource requests use server-built messages; numeric reports are never trusted from the browser.
export function prepareResourceLead(body) {
  if (!body.resource) return { body };
  if (!['calculator', 'playbook'].includes(body.resource) || body.consent !== true) return { error: 'Please confirm that you want to share these details with our team.' };
  let message;
  if (body.resource === 'calculator') {
    const { hours, people, cost } = body.figures || {};
    if (![hours, people, cost].every(value => typeof value === 'number' && Number.isFinite(value) && value > 0) || hours > 168 || !Number.isInteger(people) || people > 100000 || cost > 1000000) return { error: 'Please check the calculator figures before sending.' };
    const annual = hours * people * cost * 52;
    message = `Visitor requests a conversation about these self-entered figures.\nHours per person per week: ${hours}\nPeople: ${people}\nHourly cost (USD): ${cost}\nAnnual time value (USD): ${annual.toFixed(2)}\nThis is a labour-time baseline, not a project price or guaranteed saving.`;
  } else {
    message = 'Visitor requested the AI workflow planning playbook and consented to a follow-up conversation. The guide is available for immediate download on the website. No automated marketing subscription is created by this endpoint.';
  }
  return { body: { ...body, name: '', service: body.resource === 'calculator' ? 'Time-value calculator' : 'AI workflow playbook', message, company: '', timeline: '' } };
}
