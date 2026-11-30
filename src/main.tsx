import './site/styles';

const root = document.getElementById('root')!;
if (root.dataset.prerendered === 'true' && root.dataset.route === '/') {
  void import('./site/homeRuntime').then(module => module.startHome());
} else {
  void import('./startReact').then(module => module.startReact());
}
