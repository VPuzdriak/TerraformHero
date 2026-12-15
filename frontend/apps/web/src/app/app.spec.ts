import { render, screen } from '@testing-library/angular';
import { App } from './app';
import { appRoutes } from './app.routes';

describe('app routes', () => {
  it('renders the lazy-loaded home page at the root path', async () => {
    await render(App, { routes: appRoutes, initialRoute: '/' });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Terraform Hero' }),
    ).toBeTruthy();
  });

  it('redirects unknown paths to the home page', async () => {
    await render(App, { routes: appRoutes, initialRoute: '/does-not-exist' });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Terraform Hero' }),
    ).toBeTruthy();
  });
});
