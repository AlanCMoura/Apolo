import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the dashboard header', () => {
  render(<App />);
  const heading = screen.getByText(/Analytics Dashboard/i);
  expect(heading).toBeInTheDocument();
});
