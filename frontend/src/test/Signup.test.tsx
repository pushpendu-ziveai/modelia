import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { Signup } from '../components/Signup';
import { useAuthStore } from '../store/authStore';

vi.mock('../store/authStore');

const mockUseAuthStore = vi.mocked(useAuthStore);

describe('Signup Component', () => {
  it('renders signup form', () => {
    mockUseAuthStore.mockReturnValue({
      signup: vi.fn(),
      isLoading: false,
      error: null,
      user: null,
      token: null,
      isAuthenticated: false,
      login: vi.fn(),
      logout: vi.fn(),
      clearError: vi.fn(),
      initializeAuth: vi.fn(),
    });

    render(
      <BrowserRouter>
        <Signup />
      </BrowserRouter>
    );

    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign up/i })).toBeInTheDocument();
  });

  it('shows error when passwords do not match', async () => {
    const user = userEvent.setup();
    mockUseAuthStore.mockReturnValue({
      signup: vi.fn(),
      isLoading: false,
      error: null,
      user: null,
      token: null,
      isAuthenticated: false,
      login: vi.fn(),
      logout: vi.fn(),
      clearError: vi.fn(),
      initializeAuth: vi.fn(),
    });

    render(
      <BrowserRouter>
        <Signup />
      </BrowserRouter>
    );

    await user.type(screen.getByLabelText(/email address/i), 'test@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'password123');
    await user.type(screen.getByLabelText(/confirm password/i), 'password456');
    await user.click(screen.getByRole('button', { name: /sign up/i }));

    await waitFor(() => {
      expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
    });
  });

  it('shows error for short password', async () => {
    const user = userEvent.setup();
    mockUseAuthStore.mockReturnValue({
      signup: vi.fn(),
      isLoading: false,
      error: null,
      user: null,
      token: null,
      isAuthenticated: false,
      login: vi.fn(),
      logout: vi.fn(),
      clearError: vi.fn(),
      initializeAuth: vi.fn(),
    });

    render(
      <BrowserRouter>
        <Signup />
      </BrowserRouter>
    );

    await user.type(screen.getByLabelText(/email address/i), 'test@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'short');
    await user.type(screen.getByLabelText(/confirm password/i), 'short');
    await user.click(screen.getByRole('button', { name: /sign up/i }));

    await waitFor(() => {
      expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument();
    });
  });
});
