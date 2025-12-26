import './LoginForm.css';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

type Inputs = {
  username: string;
  password: string;
  confirmPassword?: string;
};

export default function LoginForm() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<Inputs>();

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    try {
      const endpoint = isLogin ? 'login' : 'register';
      const payload = { username: data.username, password: data.password };

      console.log('📤 Sending payload:', payload);

      const res = await axios.post(
        `http://localhost:3001/api/auth/${endpoint}/`,
        payload,
        { headers: { 'Content-Type': 'application/json' } }
      );

      console.log('✅ Auth response:', res.data);

      navigate('/home', { state: { user: res.data.user } });
    } catch (err) {
      console.error('❌ Error:', err);
    }
  };

  return (
    <div className="form-container">
      <form className="form" onSubmit={handleSubmit(onSubmit)}>
        <h2 className="form-title">{isLogin ? 'Login' : 'Register'}</h2>

        <input
          placeholder="Username"
          className="form-input"
          {...register('username', { required: 'Username is required' })}
        />
        {errors.username && (
          <p className="error-text">{errors.username.message}</p>
        )}

        <input
          type="password"
          placeholder="Password"
          autoComplete="new-password"
          className="form-input"
          {...register('password', { required: 'Password is required' })}
        />
        {errors.password && (
          <p className="error-text">{errors.password.message}</p>
        )}

        {!isLogin && (
          <>
            <input
              type="password"
              placeholder="Confirm Password"
              className="form-input"
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: (value) =>
                  value === watch('password') || 'Passwords do not match',
              })}
            />
            {errors.confirmPassword && (
              <p className="error-text">{errors.confirmPassword.message}</p>
            )}
          </>
        )}

        <button className="form-button-submit" type="submit">
          {isLogin ? 'Login' : 'Register'}
        </button>

        <p className="form-text-options" onClick={() => setIsLogin(!isLogin)}>
          {isLogin
            ? "Don't have an account? Register"
            : 'Already have an account? Login'}
        </p>
      </form>
    </div>
  );
}
