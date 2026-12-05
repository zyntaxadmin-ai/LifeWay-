import { useKeepAwake } from 'expo-keep-awake';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';

import { getDatabase } from '@/db/client';
import { listReplacementActions } from '@/db/repositories/replacementRepository';
import { formatCountdown } from '@/domain/focusTimer';
import type { ReplacementAction } from '@/domain/types';
import { skipBreathing, toggleChecked, urgeView, type UrgeSession } from '@/domain/urge';
import { useUiStore } from '@/store/uiStore';
import { Button, Card, Divider, Icon, Screen, Text, TopBar } from '@/ui/components';
import { opacity, size, spacing } from '@/ui/theme';

import { BreathingCircle } from './BreathingCircle';
import { ReplacementSheet } from './ReplacementSheet';
import { endUrge, openUrge, saveUrge } from './urgeSession';

const REFRESH_MS = 100;

function StayAwake() {
  useKeepAwake();
  return null;
}

function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const read = () => setNow(Date.now());
    const appState = AppState.addEventListener('change', read);
    const interval = setInterval(read, REFRESH_MS);
    return () => {
      appState.remove();
      clearInterval(interval);
    };
  }, []);
  return now;
}

function useActions(): ReplacementAction[] {
  const version = useUiStore((state) => state.dataVersion);
  const [actions, setActions] = useState<ReplacementAction[]>([]);
  useEffect(() => {
    let current = true;
    getDatabase()
      .then(listReplacementActions)
      .then((read) => {
        if (current) setActions(read);
      })
      .catch(() => {
        if (current) useUiStore.getState().showNotice('Your list could not be read.');
      });
    return () => {
      current = false;
    };
  }, [version]);
  return actions;
}

/** Breathing, then a ten minute wait with things to do instead. Nothing is logged. */
export function UrgeScreen() {
  const router = useRouter();
  const actions = useActions();
  const [session, setSession] = useState<UrgeSession | null>(null);
  const [editing, setEditing] = useState(false);
  const now = useNow();
  const closeSheet = useCallback(() => setEditing(false), []);

  useEffect(() => {
    let current = true;
    openUrge()
      .then((opened) => {
        if (current) setSession(opened);
      })
      .catch(() => useUiStore.getState().showNotice('Urge mode could not start.'));
    return () => {
      current = false;
    };
  }, []);

  const leave = async () => {
    await endUrge();
    if (router.canGoBack()) router.back();
    else router.replace('/streak');
  };

  const update = (next: UrgeSession) => {
    setSession(next);
    void saveUrge(next);
  };

  // `now` can be a tick older than a session that has just started.
  const view = session ? urgeView(session, Math.max(now, session.startedAt)) : null;

  const footer =
    view && view.step !== 'breathe' ? (
      <>
        <Button label="I'm okay now" onPress={() => void leave()} />
        <Button variant="outline" label="Close" onPress={() => void leave()} />
      </>
    ) : view ? (
      <>
        <Button
          variant="text"
          label="Skip"
          onPress={() => session && update(skipBreathing(session, Date.now()))}
        />
        <Button variant="quiet" label="Close" onPress={() => void leave()} />
      </>
    ) : null;

  return (
    <>
      <Screen header={<TopBar title="Urge mode" showBack />} footer={footer}>
        {view?.step === 'breathe' ? (
          <View style={styles.breathe}>
            <BreathingCircle breath={view.breath} remainingMs={view.breathRemainingMs} />
            <Text
              variant="numberMedium"
              accessibilityLabel={`${Math.ceil(view.remainingMs / 1000)} seconds remaining`}
              style={styles.digits}
            >
              {Math.ceil(view.remainingMs / 1000)}
            </Text>
          </View>
        ) : null}
        {session && view && view.step !== 'breathe' ? (
          <>
            <View style={styles.wait}>
              {view.step === 'wait' ? (
                <>
                  <Text
                    variant="numberLarge"
                    accessibilityRole="timer"
                    accessibilityLabel={`${formatCountdown(view.remainingMs)} remaining`}
                    style={styles.digits}
                  >
                    {formatCountdown(view.remainingMs)}
                  </Text>
                  <Text variant="caption">Let the urge pass.</Text>
                </>
              ) : (
                <Text variant="sectionHeading" accessibilityLiveRegion="polite">
                  Ten minutes are up.
                </Text>
              )}
            </View>
            <Card style={styles.list}>
              {actions.length === 0 ? <Text variant="secondary">The list is empty.</Text> : null}
              {actions.map((action, index) => {
                const checked = session.checked.includes(action.id);
                return (
                  <View key={action.id}>
                    {index > 0 ? <Divider /> : null}
                    <Pressable
                      accessibilityRole="checkbox"
                      accessibilityLabel={action.text}
                      accessibilityState={{ checked }}
                      onPress={() => update(toggleChecked(session, action.id))}
                      style={({ pressed }) => [styles.action, pressed && { opacity: opacity.pressed }]}
                    >
                      <Text style={styles.actionText}>{action.text}</Text>
                      {checked ? <Icon name="check" color="primary" size={size.iconSmall} /> : null}
                    </Pressable>
                  </View>
                );
              })}
            </Card>
            <Button variant="text" label="Edit list" onPress={() => setEditing(true)} />
          </>
        ) : null}
        {view && view.step !== 'over' ? <StayAwake /> : null}
      </Screen>
      <ReplacementSheet visible={editing} actions={actions} onClose={closeSheet} />
    </>
  );
}

const styles = StyleSheet.create({
  breathe: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xl },
  wait: { alignItems: 'center', paddingVertical: spacing.lg },
  digits: { fontVariant: ['tabular-nums'] },
  list: { paddingVertical: spacing.xs },
  action: { minHeight: size.listRow, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  actionText: { flex: 1 },
});
