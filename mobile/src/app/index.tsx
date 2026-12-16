// Placeholder until Phase 3 builds the real screens. Proves the logic and tokens bundle on every platform.
import { Text, View } from 'react-native';
import { color, font, space } from '../theme/tokens';
import { KINDS } from '../lib/routine';

export default function Home() {
  return (
    <View style={{ flex: 1, backgroundColor: color.bg, justifyContent: 'center', padding: space.xl }}>
      <Text style={{ color: color.txt, fontSize: font.size.xxl, fontWeight: font.weight.semibold }}>Skincare</Text>
      <Text style={{ color: color.mid, fontSize: font.size.md, marginTop: space.sm }}>
        New app foundation. {KINDS.length} product types ready.
      </Text>
    </View>
  );
}
