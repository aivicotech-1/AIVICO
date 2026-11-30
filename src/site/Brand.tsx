import logoDark from '../images/AivicoTechLogo.png';
import logoLight from '../images/AivicoTechLogoLight.png';
export function Logo({ hero = false }: { hero?: boolean }) {
  return <a href="/" className={'brand' + (hero ? ' brand-on-hero' : '')} aria-label="AIVICO Tech home"><svg viewBox="140 105 430 145" width="132" height="45" aria-hidden="true" focusable="false"><image className="brand-image-dark" href={logoDark} width="702" height="355" /><image className="brand-image-light" href={logoLight} width="702" height="355" /></svg></a>;
}
