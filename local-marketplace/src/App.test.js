import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the Local Market header', () => {
  render(<App />);
  const brand = screen.getAllByText(/Local Market/i);
  expect(brand.length).toBeGreaterThan(0);
});
