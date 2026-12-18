import React, { useEffect, useRef } from 'react';
import { View, Pressable, StyleSheet, Animated } from 'react-native';
import { UNITS_PER_TUBE } from '../game/levelGenerator';
import { ThemeDef, LIQUID_COLORS } from '../game/themes';

interface Props {
  tube: number[];
  index: number;
  selected: boolean;
  locked: boolean;
  theme: ThemeDef;
  width: number;
  height: number;
  onPress: (index: number) => void;
  pourKey: number | null;
}

// Sıvı rengini koyulaştırmak veya açmak için yardımcı fonksiyon
function shade(color: string, factor: number): string {
  const n = parseInt(color.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * factor)));
  return `rgb(${r},${g},${b})`;
}

const Tube = React.memo(function Tube({
  tube,
  index,
  selected,
  locked,
  theme,
  width,
  height,
  onPress,
  pourKey,
}: Props) {
  const lift = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const capAngle = useRef(new Animated.Value(locked ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(lift, {
        toValue: selected ? -16 : 0,
        tension: 120,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: selected ? 1.05 : 1,
        tension: 120,
        friction: 10,
        useNativeDriver: true,
      }),
    ]).start();
  }, [selected, lift, scale]);

  useEffect(() => {
    Animated.spring(capAngle, {
      toValue: locked ? 1 : 0,
      tension: 100,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, [locked, capAngle]);

  const bottomPad = 4;
  const topSpace = 10;
  const unitH = (height - topSpace - bottomPad) / UNITS_PER_TUBE;
  const emptySlots = UNITS_PER_TUBE - tube.length;
  const bottomRadius = Math.round(width / 2);

  const capRotate = capAngle.interpolate({
    inputRange: [0, 1],
    outputRange: ['-70deg', '0deg'],
  });

  const borderColor = locked
    ? '#FACC15'
    : selected
    ? '#FACC15'
    : theme.glassEdge;

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          width: width + 8,
          transform: [{ translateY: lift }, { scale }],
        },
      ]}
    >
      <Pressable onPress={() => onPress(index)} hitSlop={6} style={styles.press}>
        {/* Tüp üst ağzı (Cam dudak) */}
        <View
          style={[
            styles.rim,
            {
              width: width + 8,
              borderColor,
              backgroundColor: theme.glass,
            },
          ]}
        />

        {/* Tüp gövdesi */}
        <View
          style={[
            styles.body,
            {
              width,
              height,
              backgroundColor: theme.glass,
              borderColor,
              borderWidth: selected || locked ? 2.5 : 1.5,
              borderBottomLeftRadius: bottomRadius,
              borderBottomRightRadius: bottomRadius,
            },
          ]}
        >
          {/* Sıvı katmanları: column-reverse ilk elemanı EN ALTA koyar */}
          {tube.map((colorIdx, i) => {
            const isTop = i === tube.length - 1;
            const isBottom = i === 0;
            const hex = LIQUID_COLORS[colorIdx % LIQUID_COLORS.length];

            return (
              <View
                key={`${pourKey ?? 0}-${i}-${colorIdx}`}
                style={{
                  height: unitH,
                  width: width - 4,
                  backgroundColor: hex,
                  borderBottomLeftRadius: isBottom ? bottomRadius - 4 : 0,
                  borderBottomRightRadius: isBottom ? bottomRadius - 4 : 0,
                  borderTopColor: isTop ? shade(hex, 1.28) : shade(hex, 0.92),
                  borderTopWidth: isTop ? 3 : 0.5,
                  borderBottomColor: shade(hex, 0.78),
                  borderBottomWidth: isBottom ? 3 : 0,
                  overflow: 'hidden',
                }}
              >
                {/* Sıvı içi hafif parlaklık */}
                <View
                  style={{
                    position: 'absolute',
                    left: 4,
                    top: 0,
                    bottom: 0,
                    width: Math.max(4, width * 0.14),
                    backgroundColor: 'rgba(255,255,255,0.16)',
                  }}
                />
                {/* En üst sıvı yüzeyinde ince menisküs çizgisi */}
                {isTop && (
                  <View
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 4,
                      backgroundColor: 'rgba(255,255,255,0.28)',
                    }}
                  />
                )}
              </View>
            );
          })}

          {/* Üstteki boş alan */}
          {Array.from({ length: emptySlots }).map((_, i) => (
            <View key={`e${i}`} style={{ height: unitH, width: '100%' }} />
          ))}

          {/* Sol cam yansıması (ana parlama) */}
          <View pointerEvents="none" style={styles.glassStripMain} />
          {/* Sağ ince cam yansıması */}
          <View pointerEvents="none" style={styles.glassStripSub} />
        </View>

        {/* Mantar / Kapak (Tüp tamamlanıp kilitlendiğinde) */}
        {locked && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.cap,
              {
                width: width * 0.78,
                backgroundColor: theme.frame,
                transform: [{ rotate: capRotate }],
              },
            ]}
          >
            <View style={styles.capBand} />
          </Animated.View>
        )}
      </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  press: {
    alignItems: 'center',
  },
  rim: {
    height: 8,
    borderRadius: 6,
    borderWidth: 1.5,
    marginBottom: -2,
    zIndex: 3,
  },
  body: {
    borderTopWidth: 0,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    overflow: 'hidden',
    flexDirection: 'column-reverse',
    alignItems: 'center',
    paddingBottom: 3,
    paddingTop: 4,
  },
  glassStripMain: {
    position: 'absolute',
    left: 6,
    top: 10,
    bottom: 18,
    width: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  glassStripSub: {
    position: 'absolute',
    right: 6,
    top: 16,
    bottom: 24,
    width: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  cap: {
    position: 'absolute',
    top: -10,
    height: 16,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  capBand: {
    width: '65%',
    height: 3,
    borderRadius: 2,
    backgroundColor: '#FACC15',
  },
});

export default Tube;