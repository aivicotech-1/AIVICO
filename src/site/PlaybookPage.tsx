import { PageHero } from './PageParts';
import { LeadCapture } from './LeadCapture';

export default function PlaybookPage() {
  return <><PageHero label="Blog / Free playbook" title="Plan one useful AI workflow." text="A short worksheet to map the work, establish your baseline and prepare for a strategy conversation." action={false} />
    <section className="container booking-layout">
      <aside><h2>A clear place to start.</h2><p>Use your own workflow and numbers. The guide follows the Plan, Build, Run approach.</p><ol><li>Name the task and map the manual steps.</li><li>Record hours, cost and other measures that matter.</li><li>Identify data, integrations and human approval points.</li><li>Prepare questions for Discover, Launch, Build or Care.</li></ol><p className="small muted">Plain-text worksheet · opens in any text editor · ready to save or print.</p><a className="text-link" href="/#planning-tools">Use the time-value calculator</a></aside>
      <div className="booking-card"><LeadCapture resource="playbook" /></div>
    </section></>;
}
