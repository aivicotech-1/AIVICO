import nauman from '../images/optimized/nouman-display.webp';
import naumanSmall from '../images/optimized/nouman-display-480.webp';
import naumanMedium from '../images/optimized/nouman-display-800.webp';
import zarmina from '../images/optimized/zarmina-display.webp';
import zarminaSmall from '../images/optimized/zarmina-display-480.webp';
import zarminaMedium from '../images/optimized/zarmina-display-800.webp';

const portraitSizes = '(max-width: 560px) calc(100vw - 36px), (max-width: 760px) calc((100vw - 60px) / 2), (max-width: 1120px) calc((100vw - 92px) / 2), (max-width: 1316px) calc((100vw - 124px) / 2), 596px';

// Names, roles and backgrounds from the brief; LinkedIn URLs supplied by the user.
export const leaders = [
  {
    id: 'syed-ali-nauman-gilani',
    name: 'Syed Ali Nauman Gilani',
    role: 'Founding Member & Director',
    image: nauman,
    srcSet: `${naumanSmall} 480w, ${naumanMedium} 800w, ${nauman} 961w`, width: 961, height: 826,
    linkedin: 'https://www.linkedin.com/in/alinaumangilani/',
    focus: 'Entrepreneurship · Technology · Education',
    bio: 'Award-winning entrepreneur; founder and CEO of Skill2Success, founder of AIVICO Tech, and director at Creston Business Services.',
  },
  {
    id: 'zarmina-sanam',
    name: 'Zarmina Sanam',
    role: 'Founding Member & Managing Director',
    image: zarmina,
    srcSet: `${zarminaSmall} 480w, ${zarminaMedium} 800w, ${zarmina} 1067w`, width: 1067, height: 927,
    linkedin: 'https://www.linkedin.com/in/zarmina-gillani/',
    focus: 'Business growth · Training · Mentorship',
    bio: 'Award-winning entrepreneur with 18+ years across telecom, fintech, social learning and edtech; corporate trainer and startup mentor; director at Creston Business Services.',
  },
];

export function LeadershipProfiles({ home = false }: { home?: boolean }) {
  return (
    <section className={`section container leadership-section ${home ? 'leadership-home' : ''}`} id="leadership">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Leadership</span>
          <h2>{home ? 'The people behind AIVICO Tech.' : 'Experience behind every decision.'}</h2>
          <p>Entrepreneurs bringing together technology, education and business experience.</p>
        </div>
        {home && <a className="text-link" href="/leadership">Meet our leadership</a>}
      </div>
      <div className="leader-grid">
        {leaders.map((person, index) => (
          <article className="leader-card" key={person.id} id={home ? undefined : person.id}>
            <div className="leader-portrait">
              <img src={person.image} srcSet={person.srcSet} sizes={portraitSizes} width={person.width} height={person.height} alt={person.name} loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async" />
              <span className="leader-focus">{person.focus}</span>
            </div>
            <div className="leader-copy">
              <span className="eyebrow">{person.role}</span>
              <h3>{person.name}</h3>
              <p>{person.bio}</p>
              <a className="text-link" href={person.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${person.name} on LinkedIn (opens in a new tab)`}>Connect on LinkedIn</a>
              {home && <a className="text-link" href={`/leadership#${person.id}`}>View profile</a>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
