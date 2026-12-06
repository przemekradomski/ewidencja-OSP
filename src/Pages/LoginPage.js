import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Field, PrimaryButton } from '../Components/Controls';
import Icon from '../Components/Icon';
import { styles } from '../styles';

export default function LoginPage({ email, setEmail, password, setPassword, onLogin, onForgotPassword, isSubmitting, error }) {
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.loginPage}>
      <ScrollView contentContainerStyle={styles.loginContent} keyboardShouldPersistTaps="handled">
        <View style={styles.crest}><Icon name="flame" size={27} color="#fff" /></View>
        <Text style={styles.loginTitle}>Ewidencja OSP</Text>
        <Text style={styles.loginSubtitle}>Twoja jednostka. Wszystko pod kontrolą.</Text>
        <Text style={styles.welcome}>Dobrze Cię widzieć</Text>
        <Text style={styles.helper}>Zaloguj się do ewidencji swojej OSP.</Text>
        <Field label="Adres e-mail" value={email} onChangeText={setEmail} placeholder="jan.kowalski@osp.pl" keyboardType="email-address" />
        <Field label="Hasło" value={password} onChangeText={setPassword} placeholder="••••••••••" secureTextEntry />
        <Pressable style={styles.forgot} onPress={onForgotPassword}><Text style={styles.forgotText}>Nie pamiętasz hasła?</Text></Pressable>
        {error ? <Text accessibilityRole="alert" style={{ color: '#b4232c', marginBottom: 12 }}>{error}</Text> : null}
        <PrimaryButton title={isSubmitting ? 'Logowanie…' : 'Zaloguj się'} icon="arrow-forward" onPress={onLogin} disabled={isSubmitting} />
        <Text style={styles.loginFoot}>Nie masz konta? Skontaktuj się{'\n'}z naczelnikiem lub prezesem swojej OSP.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
