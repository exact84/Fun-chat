import mitt from 'mitt';

export const events = mitt<{
  userUpdate: { login: string; isLogined: boolean };
}>();
