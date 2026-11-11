import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNav from './BottomNav';
export default function Screen({ children, active, noNav = false, backgroundColor = '#F4F8F4' }) {
  return <SafeAreaView style={[styles.safe, { backgroundColor }]}><View style={styles.content}>{children}</View>{!noNav && <BottomNav active={active} />}</SafeAreaView>;
}
const styles = StyleSheet.create({ safe: { flex: 1 }, content: { flex: 1 } });
