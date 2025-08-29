import React from 'react';
import { useForm } from 'react-hook-form';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Login() {
  const { register: rf, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const onSubmit = async (values) => {
    try {
      await login(values.email, values.password);
      navigate(from, { replace: true });
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-brand-50 to-white">
      <div className="w-full max-w-md bg-white p-6 rounded-xl shadow-sm">
        <h1 className="text-2xl font-semibold mb-1">Welcome back</h1>
        <p className="text-gray-600 mb-6">Log in to your account</p>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Email" type="email" {...rf('email', { required: 'Email is required' })} error={errors.email?.message} />
          <Input label="Password" type="password" {...rf('password', { required: 'Password is required' })} error={errors.password?.message} />
          <Button className="w-full" disabled={isSubmitting}>{isSubmitting ? 'Logging in...' : 'Login'}</Button>
        </form>
        <p className="text-sm text-gray-600 mt-4">
          No account? <Link className="text-brand-700 underline" to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}
