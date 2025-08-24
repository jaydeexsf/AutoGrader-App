import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  SafeAreaView,
  TouchableOpacity,
  Image,
} from 'react-native';
import {
  Button,
  Title,
  Card,
  Text,
  ActivityIndicator,
  IconButton,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { colors, commonStyles, typography, spacing, shadows } from '../styles/theme';

const LoginScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const { signInWithGoogle, signInWithFacebook, signInWithMicrosoft, demoLogin } = useAuth();

  const handleSocialLogin = async (provider) => {
    setLoading(true);
    try {
      let result;
      switch (provider) {
        case 'google':
          result = await signInWithGoogle();
          break;
        case 'facebook':
          result = await signInWithFacebook();
          break;
        case 'microsoft':
          result = await signInWithMicrosoft();
          break;
        case 'demo':
          result = await demoLogin();
          break;
        default:
          throw new Error('Invalid provider');
      }
      
      if (result.success) {
        navigation.replace('Dashboard');
      } else {
        Alert.alert('Login Failed', result.error || 'Authentication failed');
      }
    } catch (error) {
      Alert.alert('Error', 'An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={[colors.jet, colors.onyx]}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Title style={styles.title}>AutoGrader</Title>
            <Text style={styles.subtitle}>Digital Grading Platform</Text>
            <Text style={styles.description}>
              Secure login with your preferred account
            </Text>
          </View>
          
          <Card style={styles.card}>
            <Card.Content style={styles.cardContent}>
              <Text style={styles.loginTitle}>Choose Login Method</Text>
              
              {/* Google Login */}
              <TouchableOpacity
                style={[styles.socialButton, styles.googleButton]}
                onPress={() => handleSocialLogin('google')}
                disabled={loading}
              >
                <IconButton icon="google" size={24} iconColor={colors.white1} />
                <Text style={styles.socialButtonText}>Continue with Google</Text>
              </TouchableOpacity>
              
              {/* Facebook Login */}
              <TouchableOpacity
                style={[styles.socialButton, styles.facebookButton]}
                onPress={() => handleSocialLogin('facebook')}
                disabled={loading}
              >
                <IconButton icon="facebook" size={24} iconColor={colors.white1} />
                <Text style={styles.socialButtonText}>Continue with Facebook</Text>
              </TouchableOpacity>
              
              {/* Microsoft Login */}
              <TouchableOpacity
                style={[styles.socialButton, styles.microsoftButton]}
                onPress={() => handleSocialLogin('microsoft')}
                disabled={loading}
              >
                <IconButton icon="microsoft" size={24} iconColor={colors.white1} />
                <Text style={styles.socialButtonText}>Continue with Microsoft</Text>
              </TouchableOpacity>
              
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>
              
              {/* Demo Login */}
              <TouchableOpacity
                style={[styles.socialButton, styles.demoButton]}
                onPress={() => handleSocialLogin('demo')}
                disabled={loading}
              >
                <IconButton icon="account-circle" size={24} iconColor={colors.jet} />
                <Text style={[styles.socialButtonText, { color: colors.jet }]}>
                  Demo Login (Testing)
                </Text>
              </TouchableOpacity>
              
              {loading && (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={colors.orangeYellowCrayola} />
                  <Text style={styles.loadingText}>Authenticating...</Text>
                </View>
              )}
            </Card.Content>
          </Card>
          
          <Text style={styles.footerText}>
            Secure authentication powered by Firebase
          </Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    ...commonStyles.heading1,
    color: colors.white1,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...commonStyles.heading3,
    color: colors.orangeYellowCrayola,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    ...commonStyles.body,
    color: colors.white1,
    textAlign: 'center',
    opacity: 0.8,
  },
  card: {
    ...shadows.shadow4,
    borderRadius: 20,
    backgroundColor: colors.white1,
  },
  cardContent: {
    padding: spacing.xl,
  },
  loginTitle: {
    ...commonStyles.heading3,
    textAlign: 'center',
    marginBottom: spacing.lg,
    color: colors.jet,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 12,
    marginBottom: spacing.md,
    ...shadows.shadow2,
  },
  googleButton: {
    backgroundColor: '#DB4437',
  },
  facebookButton: {
    backgroundColor: '#4267B2',
  },
  microsoftButton: {
    backgroundColor: '#0078D4',
  },
  demoButton: {
    backgroundColor: colors.orangeYellowCrayola,
  },
  socialButtonText: {
    ...commonStyles.body,
    color: colors.white1,
    fontWeight: typography.fontWeight.fw500,
    marginLeft: spacing.sm,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.smokyBlack,
    opacity: 0.3,
  },
  dividerText: {
    ...commonStyles.caption,
    marginHorizontal: spacing.md,
    color: colors.smokyBlack,
  },
  loadingContainer: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  loadingText: {
    ...commonStyles.body,
    marginTop: spacing.sm,
    color: colors.jet,
  },
  footerText: {
    ...commonStyles.caption,
    color: colors.white1,
    textAlign: 'center',
    marginTop: spacing.lg,
    opacity: 0.7,
  },
});

export default LoginScreen;
