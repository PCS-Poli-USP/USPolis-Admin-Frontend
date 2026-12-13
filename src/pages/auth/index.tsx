import { Heading, HStack, Text, Image, Button } from '@chakra-ui/react';
import { useGoogleLogin } from '@react-oauth/google';
import { Card, CardBody, Flex } from '@chakra-ui/react';
import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleSignIn } from '@capawesome/capacitor-google-sign-in';
import Logo from '../../assets/uspolis.logo.png';
import { appContext } from '../../context/AppContext';
import useCustomToast from '../../hooks/useCustomToast';
import { AuthHttpService } from '../../services/auth/auth.service';
import { isCapacitor } from '../../utils/isCapacitor';

const REDIRECT_URL = import.meta.env.VITE_REDIRECT_URI;
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_AUTH_CLIENT_ID;
const ALLOWED_DOMAIN = 'usp.br';

const AuthPage = () => {
  const navigate = useNavigate();
  const showToast = useCustomToast();
  const { getSelfFromBackend } = useContext(appContext);
  const [nativeLoading, setNativeLoading] = useState(false);

  // Web: Google OAuth redirect -> /auth-callback, which sets the session cookie.
  const login = useGoogleLogin({
    redirect_uri: REDIRECT_URL ?? 'http://localhost:3000/auth-callback',
    ux_mode: 'redirect',
    flow: 'auth-code',
    hosted_domain: ALLOWED_DOMAIN,
  });

  // Android app (Capacitor): Google blocks OAuth inside WebViews, so the
  // native plugin is used instead.
  useEffect(() => {
    if (!isCapacitor()) return;
    GoogleSignIn.initialize({
      clientId: GOOGLE_CLIENT_ID,
      scopes: [
        'openid',
        'https://www.googleapis.com/auth/userinfo.profile',
        'https://www.googleapis.com/auth/userinfo.email',
      ],
    }).catch((error) => {
      console.error('Erro ao inicializar o Google Sign-In:', error);
    });
  }, []);

  async function nativeLogin() {
    setNativeLoading(true);
    try {
      const result = await GoogleSignIn.signIn();
      if (!result.idToken || !result.serverAuthCode) {
        throw new Error('O Google não retornou as credenciais de login.');
      }
      // Sets the httpOnly session cookie, same as the web /auth/get-tokens.
      await new AuthHttpService().mobileLogin(
        result.idToken,
        result.serverAuthCode,
      );
      await getSelfFromBackend();
      navigate('/public/allocations');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      const detail = error?.response?.data?.detail;
      showToast(
        'Erro ao fazer login',
        typeof detail === 'string'
          ? detail
          : 'Não foi possível entrar com o Google, tente novamente.',
        'error',
      );
    } finally {
      setNativeLoading(false);
    }
  }

  function handleLogin() {
    if (isCapacitor()) {
      nativeLogin();
      return;
    }
    login();
  }

  return (
    <Flex
      h={'100vh'}
      w={'100vw'}
      justify={'center'}
      align={'center'}
      direction={'column'}
    >
      <Card mb={'200px'} boxShadow={'dark-lg'}>
        <CardBody maxW={'600px'}>
          <Flex
            padding={30}
            gap={5}
            h={'full'}
            w={'full'}
            direction='column' // Para organizar os itens em coluna
            align='flex-start' // Alinha os itens no topo
            alignItems={'center'}
            justify='center' // Centraliza horizontalmente
          >
            <HStack>
              <Image
                boxSize={'170px'}
                alt='USPolis Logo'
                objectFit='cover'
                src={Logo}
                onClick={() => navigate('/public/allocations')}
              />
            </HStack>
            <Heading size={'xl'} textColor={'teal'}>
              USPolis
            </Heading>
            <Heading size={'lg'} textAlign={'center'}>
              Faça login para continuar
            </Heading>
            <Text fontSize={'lg'}>Utilize seu email USP</Text>
            <Button onClick={handleLogin} isLoading={nativeLoading}>
              <HStack gap={2}>
                <Image
                  src='https://lh3.googleusercontent.com/COxitqgJr1sJnIDe8-jiKhxDx1FrYbtRHKJ9z_hELisAlapwE9LUPh6fcXIfb5vwpbMl4xl9H9TRFPc5NOO8Sb3VSgIBrfRYvW6cUA'
                  width={5}
                />
                <span>Google Sign In</span>
              </HStack>
            </Button>
          </Flex>
        </CardBody>
      </Card>
    </Flex>
  );
};

export default AuthPage;
