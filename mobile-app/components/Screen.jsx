import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import BottomNav from './BottomNav';
const links = [['Dashboard', '⌂', 'Home'], ['History', '◷', 'Scan history'], ['Scan', '⌾', 'Scan an item'], ['Statistics', '▥', 'Statistics'], ['Profile', '◉', 'Profile'], ['Settings', '⚙', 'Settings']];
export default function Screen({ children, active, noNav = false, backgroundColor = '#F4F8F4' }) {
  const navigation = useNavigation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  return <SafeAreaView style={[styles.safe, { backgroundColor }]}>
    {!noNav && <View style={styles.topbar}><View><Text style={styles.brand}>SORTIQ</Text><Text style={styles.caption}>Waste smarter</Text></View><TouchableOpacity accessibilityRole="button" accessibilityLabel="Open navigation menu" style={styles.menuButton} onPress={() => setDrawerOpen(true)}><Text style={styles.menuIcon}>☰</Text></TouchableOpacity></View>}
    <View style={styles.content}>{children}</View>{!noNav && <BottomNav active={active} />}
    <Modal visible={drawerOpen} transparent animationType="fade" onRequestClose={() => setDrawerOpen(false)}>
      <View style={styles.scrim}><Pressable style={styles.dismiss} onPress={() => setDrawerOpen(false)} /><View style={styles.drawer}><View style={styles.drawerBrand}><Text style={styles.brand}>SORTIQ</Text><Text style={styles.drawerCopy}>Make every item count.</Text></View>{links.map(([route, icon, label]) => <TouchableOpacity key={route} style={[styles.link, active === route.toLowerCase() && styles.selected]} onPress={() => { setDrawerOpen(false); navigation.navigate(route); }}><Text style={[styles.linkIcon, active === route.toLowerCase() && styles.selectedText]}>{icon}</Text><Text style={[styles.linkText, active === route.toLowerCase() && styles.selectedText]}>{label}</Text></TouchableOpacity>)}</View></View>
    </Modal>
  </SafeAreaView>;
}
const styles = StyleSheet.create({ safe: { flex: 1 }, content: { flex: 1 }, topbar:{height:58,paddingHorizontal:20,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},brand:{fontWeight:'900',fontSize:15,color:'#137A42',letterSpacing:1.5},caption:{fontSize:10,color:'#7A887E',marginTop:1},menuButton:{width:42,height:42,borderRadius:14,backgroundColor:'#FFF',alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#E5EEE7'},menuIcon:{fontSize:20,color:'#183124'},scrim:{flex:1,flexDirection:'row',backgroundColor:'rgba(10,28,17,.38)'},dismiss:{flex:1},drawer:{width:285,backgroundColor:'#F8FBF8',paddingTop:58,paddingHorizontal:18},drawerBrand:{backgroundColor:'#E7F4E9',borderRadius:18,padding:18,marginBottom:20},drawerCopy:{fontSize:12,color:'#617467',marginTop:5},link:{height:52,borderRadius:13,flexDirection:'row',alignItems:'center',paddingHorizontal:13,gap:14},selected:{backgroundColor:'#E4F2E7'},linkIcon:{width:24,textAlign:'center',fontSize:19,color:'#718175'},linkText:{fontSize:14,fontWeight:'700',color:'#31483A'},selectedText:{color:'#137A42'} });
