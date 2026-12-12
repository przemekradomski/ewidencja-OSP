import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Field, PrimaryButton } from '../Components/Controls';
import Icon from '../Components/Icon';
import { styles } from '../styles';

export default function LoginPage({ email, setEmail, password, setPassword, onLogin, onForgotPassword, isSubmitting, error }) {
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.loginPage}>
      <ScrollView contentContainerStyle={styles.loginContent} keyboardShouldPersistTaps="handled">
        <View style={styles.loginLogo}><Icon name="flame" size={32} color="#fff" /></View>
        <Text style={styles.loginBrand}>Ewidencja OSP</Text>
        <Text style={styles.loginTagline}>Twoja jednostka. Wszystko pod kontrolą.</Text>

        <Text style={styles.loginWelcome}>Dobrze Cię widzieć</Text>
        <Text style={styles.loginHelper}>Zaloguj się do ewidencji swojej OSP.</Text>

        <Field
          label="Adres e-mail"
          icon="mail-outline"
          value={email}
          onChangeText={setEmail}
          placeholder="jan.kowalski@osp.pl"
          keyboardType="email-address"
        />
        <Field
          label="Hasło"
          icon="lock-closed-outline"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••••••"
          secureTextEntry
        />

        <Pressable onPress={onForgotPassword} accessibilityRole="button" style={styles.forgot}>
          <Text style={styles.forgotText}>Nie pamiętasz hasła?</Text>
        </Pressable>

        {error ? <Text style={{ color: '#b4232c', fontSize: 12, marginBottom: 12 }}>{error}</Text> : null}

        <PrimaryButton title={isSubmitting ? 'Logowanie…' : 'Zaloguj się'} onPress={onLogin} disabled={isSubmitting} icon="log-in-outline" />

        <Text style={styles.loginFoot}>Nie masz konta? Skontaktuj się z administratorem swojej jednostki.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
