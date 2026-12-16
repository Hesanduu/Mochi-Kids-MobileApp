import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChunkyButton } from '@/components/ChunkyButton';
import { Dots } from '@/components/Dots';
import { Mochi } from '@/components/Mochi';
import { colors, fonts } from '@/constants/theme';
import { errorMessage } from '@/lib/api';
import { canUseAsgardeoLogin, useAsgardeoLogin } from '@/lib/asgardeo';

// The header takes whatever height the form leaves free, so the whole screen
// fits without scrolling. The form needs about this much room.
const FORM_HEIGHT = 300;
const MIN_HEADER_HEIGHT = 130;
const MAX_HEADER_HEIGHT = 340; // tall phones: the header takes the spare room, not the form
const MAX_MOCHI_SIZE = 236;

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { ready, logIn } = useAsgardeoLogin();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  // iPhones report more room at the bottom than the home bar really needs.
  const bottomPadding = Platform.OS === 'ios' ? Math.min(insets.bottom, 20) : Math.max(insets.bottom, 12);
  const headerHeight = Math.min(
    Math.max(height - insets.top - bottomPadding - FORM_HEIGHT, MIN_HEADER_HEIGHT),
    MAX_HEADER_HEIGHT,
  );
  const mochiSize = Math.min(headerHeight - 44, MAX_MOCHI_SIZE);

  const handleLogin = async () => {
    setError(undefined);
    setLoading(true);
    try {
      // On success the root layout sees the login and opens the next screen.
      await logIn();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.flex} contentContainerStyle={[styles.scroll, { paddingBottom: bottomPadding }]}>
      {/* Light blue header with Mochi */}
      <View style={[styles.header, { height: headerHeight + insets.top }]}>
        <Dots
          dots={[
            { size: 16, color: colors.yellow, left: 34, top: insets.top + headerHeight * 0.15 },
            { size: 12, color: colors.green, right: 46, top: insets.top + headerHeight * 0.23 },
            { size: 10, color: colors.sky, left: 70, top: insets.top + headerHeight * 0.59 },
            { size: 9, color: colors.red, opacity: 0.7, right: 74, top: insets.top + headerHeight * 0.64 },
          ]}
        />
        <View style={[styles.mochiShadow, { width: mochiSize * 0.76 }]} />
        <Mochi size={mochiSize} style={styles.mochi} />
      </View>

      <View style={styles.body}>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>Welcome!</Text>
          <Text style={styles.subtitle}>Log in or create a parent account to start learning with Mochi.</Text>
        </View>

        {error ? (
          <Text style={styles.formError} accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}

        {canUseAsgardeoLogin ? (
          <ChunkyButton label="Log in or sign up" onPress={handleLogin} loading={loading || !ready} />
        ) : (
          <Text style={styles.formError}>Logging in needs the development build. It doesn’t work in Expo Go.</Text>
        )}

        <Text style={styles.note}>
          The next screen lets you create an account, continue with Google, or reset a password.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  formError: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    lineHeight: 21,
    color: colors.error,
    textAlign: 'center',
  },
  scroll: {
    flexGrow: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.skySoft,
    borderBottomLeftRadius: 44,
    borderBottomRightRadius: 44,
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  mochiShadow: {
    position: 'absolute',
    bottom: 18,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.skyShadow,
  },
  mochi: {
    marginBottom: 8,
  },
  body: {
    flexGrow: 1,
    paddingTop: 18,
    paddingHorizontal: 28,
    gap: 16,
  },
  titleBlock: {
    alignItems: 'center',
    gap: 4,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.textMuted,
    textAlign: 'center',
  },
  note: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.textMuted,
    textAlign: 'center',
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 32,
    lineHeight: 40,
    color: colors.text,
  },
});
