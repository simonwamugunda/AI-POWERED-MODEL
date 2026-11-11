import { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Screen from '../components/Screen';
import { signIn } from '../services/auth';
import { useAuth } from '../context/AuthContext';

const logo = require('../assets/recycle-logo.png');

export default function Login() {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { configurationError } = useAuth();

  async function submit() {
    if (!email || !password) return Alert.alert('Missing details', 'Enter your email and password.');
    setSubmitting(true);
    try {
      await signIn(email, password);
    } catch (error) {
      Alert.alert('Unable to sign in', error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen noNav backgroundColor="#071626">
      <KeyboardAvoidingView style={s.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={s.brand}>
            <Image source={logo} style={s.logo} accessibilityLabel="Recycle Waste Management logo" />
            <View><Text style={s.brandName}>SortIQ</Text><Text style={s.brandTag}>WASTE MANAGEMENT</Text></View>
          </View>

          <View style={s.intro}>
            <Text style={s.title}>Make room for{'\n'}<Text style={s.titleAccent}>a greener habit.</Text></Text>
            <View style={s.heroFoot}><Text style={s.heroCopy}>A little better,{'\none item at a time.'}</Text><Text style={s.heroMark} accessibilityLabel="Recycle">♻</Text></View>
          </View>

          <View style={s.form}>
            <Text style={s.formTitle}>Welcome back.</Text>
            <Text style={s.formCopy}>Sign in to pick up where you left off and keep your recycling impact in one place.</Text>
          {configurationError && <Text style={s.error}>{configurationError}</Text>}
          <Text style={s.fieldLabel}>EMAIL ADDRESS</Text>
          <TextInput style={s.input} value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="emailAddress" placeholder="you@example.com" placeholderTextColor="#8D9AAF" />
          <Text style={s.fieldLabel}>PASSWORD</Text>
          <View style={s.passwordField}>
            <TextInput style={s.passwordInput} value={password} onChangeText={setPassword} secureTextEntry={!showPassword} textContentType="password" placeholder="Enter your password" placeholderTextColor="#8D9AAF" onSubmitEditing={submit} />
            <TouchableOpacity style={s.visibilityButton} onPress={() => setShowPassword(value => !value)} accessibilityRole="button" accessibilityLabel={showPassword ? 'Hide password' : 'Show password'} accessibilityState={{ selected: showPassword }}>
              <Text style={s.visibilityText}>{showPassword ? 'HIDE' : 'SHOW'}</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={[s.button, submitting && s.disabled]} disabled={submitting} onPress={submit}>
            <Text style={s.buttonText}>{submitting ? 'Signing in…' : 'Sign in securely'}</Text>
          </TouchableOpacity>
          <View style={s.signupRow}><Text style={s.signupCopy}>New to SortIQ? </Text><TouchableOpacity onPress={() => navigation.navigate('Register')}><Text style={s.link}>Create an account</Text></TouchableOpacity></View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const s = StyleSheet.create({
  keyboard: { flex: 1 },
  page: { flexGrow: 1, backgroundColor: '#071626', paddingHorizontal: 24, paddingTop: 26, paddingBottom: 24, justifyContent: 'center', gap: 22 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 54, height: 54, borderRadius: 17, backgroundColor: '#FFFFFF' },
  brandName: { fontSize: 21, fontWeight: '900', letterSpacing: -0.4, color: '#FFFFFF' },
  brandTag: { color: '#8BCB9D', fontSize: 9, fontWeight: '800', letterSpacing: 1.2, marginTop: 3 },
  intro: { gap: 10 },
  title: { fontSize: 36, lineHeight: 42, fontWeight: '900', letterSpacing: -0.8, color: '#FFFFFF' },
  titleAccent: { color: '#B8D85C' },
  heroFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 68 },
  heroCopy: { fontSize: 14, color: '#D3DDB6', lineHeight: 20 },
  heroMark: { fontSize: 74, lineHeight: 82, color: '#B8D85C' },
  form: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 19, gap: 11, shadowColor: '#000000', shadowOpacity: 0.2, shadowRadius: 18, elevation: 4 },
  formTitle: { fontSize: 25, fontWeight: '800', color: '#18465B' },
  formCopy: { fontSize: 13, color: '#687D88', lineHeight: 19, marginBottom: 3 },
  fieldLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1, color: '#536477', marginTop: 3 },
  input: { backgroundColor: '#F4F7FA', borderWidth: 1, borderColor: '#DEE5EB', borderRadius: 13, paddingHorizontal: 15, paddingVertical: 14, color: '#13263A', fontSize: 15 },
  passwordField: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F4F7FA', borderWidth: 1, borderColor: '#DEE5EB', borderRadius: 13 },
  passwordInput: { flex: 1, paddingLeft: 15, paddingVertical: 14, color: '#13263A', fontSize: 15 },
  visibilityButton: { paddingHorizontal: 15, paddingVertical: 14 },
  visibilityText: { color: '#167646', fontWeight: '900', fontSize: 11, letterSpacing: 0.5 },
  button: { backgroundColor: '#147A48', padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 7 },
  disabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  signupRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 4 },
  signupCopy: { color: '#66788B', fontSize: 13 },
  link: { color: '#147A48', fontWeight: '800', fontSize: 13, paddingVertical: 8 },
  error: { backgroundColor: '#FFF0F0', color: '#B3261E', padding: 12, borderRadius: 10, lineHeight: 19 },
});
