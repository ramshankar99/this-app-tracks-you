import * as Battery from 'expo-battery';
import * as Device from 'expo-device';
import { getCalendars, getLocales } from 'expo-localization';
import { useEffect, useState } from 'react';
import { TextInput } from 'react-native';

import type { SignalId, Signals } from '../../content/signals.ts';
import { useStore } from '../../state';
import { Button, T } from '../ui';
import { Choice, Fake, type LessonProps } from './kit';

const BLUE = '#3448F0';
const NAVY = '#141A4A';
export const AGES = ['16–17', '18–24', '25–39', '40–59', '60+'] as const;

export async function batteryPercent() {
  try {
    const level = await Battery.getBatteryLevelAsync();
    return level >= 0 ? Math.round(level * 100) : undefined; // -1 means unknown
  } catch {
    return undefined;
  }
}

/** What any app can read the moment it opens, without asking. */
export const readPhone = () => ({ phoneModel: Device.modelName ?? undefined, timeZone: getCalendars()[0].timeZone ?? undefined });
export const readLanguage = () => getLocales()[0].languageTag;
export const readPhoneAge = () => (Device.deviceYearClass ? Math.max(0, new Date().getFullYear() - Device.deviceYearClass) : undefined);

export function Joinish({ finish }: LessonProps) {
  const { record } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');

  useEffect(() => {
    const phoneAge = readPhoneAge();
    record({ ...readPhone(), phoneAge }, [phoneAge === undefined ? 'timeZone' : 'phoneAge']);
    // Once, on arrival: the point is that this happens before the user does anything.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const next = (s: Signals, show?: SignalId[]) => {
    record(s, show);
    setStep(step + 1);
  };
  const signIn = async (how: 'email' | 'social') => {
    finish();
    const battery = await batteryPercent();
    record({ signIn: how, hour: new Date().getHours(), battery }, [battery === undefined ? 'signIn' : 'battery']);
  };

  return (
    <Fake key={step} top={step === 0} bg="#EEF0FF">
      <T bold size="big" color={BLUE}>joinish</T>
      {step === 0 && (
        <>
          <T bold size="big" color={NAVY}>What should we call you?</T>
          <T color={NAVY}>A nickname is fine. No surname.</T>
          <TextInput
            accessibilityLabel="First name or nickname"
            value={name}
            onChangeText={(t) => setName(t.replace(/\s/g, ''))}
            maxLength={16}
            autoCorrect={false}
            autoComplete="off"
            textContentType="none"
            placeholder="Nickname"
            placeholderTextColor="#666C99"
            style={{ minHeight: 56, borderRadius: 14, borderWidth: 2, borderColor: BLUE, paddingHorizontal: 16, fontSize: 20, color: NAVY, backgroundColor: '#FFF' }}
          />
          <Button title={name ? 'Next' : 'Skip'} bg={BLUE} fg="#FFF" onPress={() => next({ name: name || undefined, language: readLanguage() }, ['language'])} />
        </>
      )}
      {step === 1 && (
        <>
          <T bold size="big" color={NAVY}>How old are you?</T>
          {AGES.map((a) => (
            <Choice key={a} label={a} color={NAVY} onPress={() => next({ ageBand: a })} />
          ))}
        </>
      )}
      {step === 2 && (
        <>
          <T bold size="big" color={NAVY}>Almost there!</T>
          <T color={NAVY}>This is pretend. No account is made.</T>
          <Button title="Continue with another account" bg={BLUE} fg="#FFF" onPress={() => signIn('social')} />
          <Button title="Sign up the long way" quiet fg={NAVY} onPress={() => signIn('email')} />
        </>
      )}
    </Fake>
  );
}
