import { IslandSection } from './IslandSection';
import type { ReactNode } from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { company } from './content';
import { StudioCompanion } from './StudioCompanion';
import './footer.css';

export function StudioFooter({ logo, embedded = false }: { logo: ReactNode; embedded?: boolean }) {
  return (
    <IslandSection embedded={embedded} tag="footer" data-home-island="Footer" id="footer" className="site-footer studio-footer">
      <div className="studio-footer-inner">
        <div className="studio-footer-grid">
          <div className="studio-footer-brand">
            {logo}
            <p>Applied AI, from the first<br />use case to everyday use.</p>
            <StudioCompanion />
          </div>

          <nav className="studio-footer-links" aria-label="Footer explore">
            <h2>Explore</h2>
            <a href="/services">Services</a>
            <a href="/solutions">Solutions</a>
            <a href="/case-studies">Projects</a>
            <a href="/leadership">Leadership</a>
            <a href="/blog">Blog</a>
            <a href="/company/careers">Careers enquiries</a>
            <a href="/company/partners">Partner enquiries</a>
          </nav>

          <nav className="studio-footer-links" aria-label="Footer working together">
            <h2>Working together</h2>
            <a href="/how-we-work">How we work</a>
            <a href="/how-we-work#plans">Engagement models</a>
            <a href="/security">Security &amp; governance</a>
            <a href="/ai-check">Free AI check</a>
            <a href="/blog/ai-workflow-playbook">Workflow playbook</a>
          </nav>

          <div className="studio-footer-contact">
            <span className="studio-footer-kicker">Start a conversation</span>
            <h2>Book a 30-minute<br />AI strategy call.</h2>
            <a className="studio-footer-call" href="/book">Book a call <ArrowUpRight size={19} aria-hidden="true" /></a>
            <div className="studio-footer-contact-details">
              <a href={`mailto:${company.email}`}>{company.email}</a>
              <a href="tel:+923400071111">{company.phone}</a>
              <address>{company.address}</address>
            </div>
          </div>
        </div>

        <div className="studio-footer-bottom">
          <span>© {new Date().getFullYear()} AIVICO Tech</span>
          <a href="/privacy">Privacy</a>
          <a className="studio-footer-top" href="#main">Back to top <ArrowUp size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </IslandSection>
  );
}
