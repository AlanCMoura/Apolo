import { supabase } from './supabase';

export const autoSignIn = async () => {
  const email =
    process.env.REACT_APP_MY_APP_EMAIL ?? process.env.MY_APP_EMAIL;
  const password =
    process.env.REACT_APP_MY_APP_PASSWORD ?? process.env.MY_APP_PASSWORD;

  if (!email || !password) {
    console.warn(
      'Credenciais ausentes: defina REACT_APP_MY_APP_EMAIL e REACT_APP_MY_APP_PASSWORD.'
    );
    return;
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    console.error('Erro ao autenticar:', error.message);
    return;
  }

  console.log('Autenticado como:', data.user?.email);
};
