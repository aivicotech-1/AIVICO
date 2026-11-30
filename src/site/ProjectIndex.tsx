import { useState } from 'react';
import { projects } from './content';
import { ProjectCards } from './PageParts';

// Categories describe the brief's documented scope, not measured client results.
export const projectCategories: Record<string, { service: string; industry: string; work: string }> = {
  skill2success: { service: 'Product Studio', industry: 'Education', work: 'Website + LMS' },
  'aivico-ai': { service: 'AI Agents', industry: 'Education', work: 'Personal learning agents' },
  'creston-biz': { service: 'Product Studio', industry: 'Business services', work: 'Business portal website' },
};
export default function ProjectIndex() {
  const [filters, setFilters] = useState({ service: '', industry: '', work: '' });
  const selected = projects.filter(project => (Object.keys(filters) as (keyof typeof filters)[]).every(key => !filters[key] || projectCategories[project.slug][key] === filters[key]));
  return <>
    <div className="project-filters">
      {([['service', 'Service'], ['industry', 'Industry'], ['work', 'Delivered work']] as const).map(([key, label]) => <label key={key}>{label}<select aria-label={label} value={filters[key]} onChange={event => setFilters(current => ({ ...current, [key]: event.target.value }))}><option value="">All</option>{[...new Set(Object.values(projectCategories).map(item => item[key]))].map(value => <option key={value}>{value}</option>)}</select></label>)}
      <button className="text-link" type="button" onClick={() => setFilters({ service: '', industry: '', work: '' })}>Clear filters</button>
    </div>
    <p className="small muted project-count" role="status">{selected.length} {selected.length === 1 ? 'project' : 'projects'}</p>
    {selected.length ? <ProjectCards items={selected} /> : <p>No projects match these filters. Choose another combination or clear the filters.</p>}
  </>;
}
