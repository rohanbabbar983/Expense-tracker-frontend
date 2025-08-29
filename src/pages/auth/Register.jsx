import React from 'react';
import { useForm } from 'react-hook-form';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Register() {
  const { register: rf, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (values) => {
    try {
      await registerUser(values);
      navigate('/login');
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-brand-50 to-white">
      <div className="w-full max-w-md bg-white p-6 rounded-xl shadow-sm">
        <h1 className="text-2xl font-semibold mb-1">Create account</h1>
        <p className="text-gray-600 mb-6">Start tracking your finances</p>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Name" {...rf('name', { required: 'Name is required' })} error={errors.name?.message} />
          <Input label="Email" type="email" {...rf('email', { required: 'Email is required' })} error={errors.email?.message} />
          <Input label="Password" type="password" {...rf('password', { required: 'Password is required', minLength: { value: 8, message: 'Min 8 chars' } })} error={errors.password?.message} />
          <Button className="w-full" disabled={isSubmitting}>{isSubmitting ? 'Creating...' : 'Register'}</Button>
        </form>
        <p className="text-sm text-gray-600 mt-4">
          Already have an account? <Link className="text-brand-700 underline" to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
