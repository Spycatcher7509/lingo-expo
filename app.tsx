// App.tsx
import React, { useMemo, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { buildFeedback, chooseSecret, sanitiseGuess, GuessFeedback } from "./src/lingo";

const GREEN = "#2ecc71";
const ORANGE = "#f39c12";
const GREY = "#7f8c8d";
const DARK = "#121212";
const CARD = "#1d1d1d";
const TEXT = "#f2f2f2";

type RoundState = {
  length: number;
  secret: string;
  firstLetter: string;
  attemptsUsed: number;
  guesses: GuessFeedback[];
  roundFinished: boolean;
  status: string;
};

function newRound(length: number): RoundState {
  const secret = chooseSecret(length);
  const firstLetter = secret[0];
  return {
    length,
    secret,
    firstLetter,
    attemptsUsed: 0,
    guesses: [],
    roundFinished: false,
    status: `New ${length}-letter word. First letter is fixed as ${firstLetter}.`
  };
}

export default function App() {
  const maxAttempts = 6;

  const [streak, setStreak] = useState(0);
  const [state, setState] = useState<RoundState>(() => newRound(4));
  const [guess, setGuess] = useState(state.firstLetter);

  const canSubmit = useMemo(() => {
    const g = sanitiseGuess(guess);
    return !state.roundFinished && g.length === state.length && g[0] === state.firstLetter;
  }, [guess, state.roundFinished, state.length, state.firstLetter]);

  function normaliseAndFixFirst(raw: string): string {
    const g = sanitiseGuess(raw);
    const fixedFirst = state.firstLetter;

    if (!g.length) return fixedFirst;

    let out = g;
    if (out[0] !== fixedFirst) out = fixedFirst + out.slice(1);
    if (out.length > state.length) out = out.slice(0, state.length);
    return out;
  }

  function resetInputForRound() {
    setGuess(state.firstLetter);
  }

  function startNextRound(nextLen: number, msg?: string) {
    const next = newRound(nextLen);
    setState({
      ...next,
      status: msg ?? next.status
    });
    setGuess(next.firstLetter);
  }

  function submitGuess() {
    const g = normaliseAndFixFirst(guess);

    if (state.roundFinished) return;

    if (g.length !== state.length) {
      setState((s) => ({ ...s, status: `You must enter exactly ${s.length} letters.` }));
      return;
    }

    if (g[0] !== state.firstLetter) {
      setState((s) => ({ ...s, status: `The first letter is fixed as ${s.firstLetter}.` }));
      return;
    }

    const feedback = buildFeedback(state.secret, g);
    const attemptsUsed = state.attemptsUsed + 1;
    const guesses = [...state.guesses, feedback];

    if (g === state.secret) {
      const nextStreak = streak + 1;
      let msg = `Correct! The word was ${state.secret}. (${nextStreak}/3 at this length)`;

      if (nextStreak >= 3) {
        const nextLen = Math.min(20, state.length + 1);
        setStreak(0);

        if (nextLen === state.length) {
          msg += " Three in a row — already at 20 letters, staying here!";
          setState({
            ...state,
            guesses,
            attemptsUsed,
            roundFinished: true,
            status: msg
          });
        } else {
          msg += ` Three in a row! Moving up to ${nextLen}-letter words.`;
          // finish this round, then start next on button press
          setState({
            ...state,
            guesses,
            attemptsUsed,
            roundFinished: true,
            status: msg
          });
        }
      } else {
        setStreak(nextStreak);
        setState({
          ...state,
          guesses,
          attemptsUsed,
          roundFinished: true,
          status: msg
        });
      }
      return;
    }

    if (attemptsUsed >= maxAttempts) {
      setStreak(0);
      setState({
        ...state,
        guesses,
        attemptsUsed,
        roundFinished: true,
        status: `Out of attempts! The word was ${state.secret}. Streak reset.`
      });
      return;
    }

    setState({
      ...state,
      guesses,
      attemptsUsed,
      status: `Incorrect. Attempts ${attemptsUsed}/${maxAttempts}.`
    });

    setGuess(state.firstLetter);
  }

  function colourFor(result: "correct" | "present" | "absent") {
    if (result === "correct") return GREEN;
    if (result === "present") return ORANGE;
    return GREY;
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.title}>Lingo</Text>
        <Text style={styles.subtitle}>
          Length: {state.length} • Attempts: {state.attemptsUsed}/{maxAttempts} • Streak: {streak}/3
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>First letter (fixed):</Text>
        <Text style={[styles.firstLetter, { color: GREEN }]}>{state.firstLetter}</Text>

        <Text style={[styles.status]}>{state.status}</Text>

        <View style={styles.inputRow}>
          <TextInput
            value={guess}
            onChangeText={(t) => setGuess(normaliseAndFixFirst(t))}
            autoCapitalize="characters"
            autoCorrect={false}
            placeholder={`Enter ${state.length} letters`}
            placeholderTextColor="#888"
            style={styles.input}
            editable={!state.roundFinished}
            maxLength={state.length}
          />
          <Pressable
            onPress={submitGuess}
            disabled={!canSubmit}
            style={({ pressed }) => [
              styles.button,
              !canSubmit && styles.buttonDisabled,
              pressed && canSubmit && styles.buttonPressed
            ]}
          >
            <Text style={styles.buttonText}>Check</Text>
          </Pressable>
        </View>

        <View style={styles.buttonRow}>
          <Pressable
            onPress={() => {
              setStreak(0);
              startNextRound(state.length, `New ${state.length}-letter word (streak reset).`);
            }}
            style={({ pressed }) => [styles.smallButton, pressed && styles.smallButtonPressed]}
          >
            <Text style={styles.smallButtonText}>New word</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              if (!state.roundFinished) return;
              // If user just got 3-in-a-row, they should advance length; otherwise same length.
              // We infer advance by reading status message.
              const shouldAdvance = state.status.includes("Moving up to");
              const nextLen = shouldAdvance ? Math.min(20, state.length + 1) : state.length;
              startNextRound(nextLen);
            }}
            disabled={!state.roundFinished}
            style={({ pressed }) => [
              styles.smallButton,
              !state.roundFinished && styles.smallButtonDisabled,
              pressed && state.roundFinished && styles.smallButtonPressed
            ]}
          >
            <Text style={styles.smallButtonText}>Next word</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.guesses}>
        <Text style={styles.sectionTitle}>Guesses</Text>

        {state.guesses.length === 0 ? (
          <Text style={styles.help}>
            Type the full word. The first letter is always forced to {state.firstLetter} and shown green.
          </Text>
        ) : (
          <FlatList
            data={state.guesses}
            keyExtractor={(_, i) => String(i)}
            renderItem={({ item, index }) => (
              <View style={styles.guessRow}>
                <Text style={styles.guessLabel}>#{index + 1}</Text>
                <View style={styles.tiles}>
                  {item.letters.map((lf, i) => (
                    <View
                      key={`${index}-${i}`}
                      style={[
                        styles.tile,
                        { backgroundColor: colourFor(lf.result) }
                      ]}
                    >
                      <Text style={styles.tileText}>{lf.ch}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: DARK, padding: 16 },
  header: { marginBottom: 12 },
  title: { fontSize: 34, fontWeight: "800", color: TEXT },
  subtitle: { marginTop: 6, fontSize: 14, color: "#cfcfcf" },

  card: {
    backgroundColor: CARD,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16
  },
  label: { color: "#cfcfcf", fontSize: 14 },
  firstLetter: { fontSize: 36, fontWeight: "900", marginTop: 2 },
  status: { color: TEXT, marginTop: 10, fontSize: 14, lineHeight: 18 },

  inputRow: { flexDirection: "row", gap: 10, marginTop: 12, alignItems: "center" },
  input: {
    flex: 1,
    backgroundColor: "#0e0e0e",
    color: TEXT,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    fontSize: 18,
    letterSpacing: 2
  },
  button: {
    backgroundColor: GREEN,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12
  },
  buttonPressed: { opacity: 0.85 },
  buttonDisabled: { backgroundColor: "#2f2f2f" },
  buttonText: { color: "#0b0b0b", fontWeight: "900", fontSize: 16 },

  buttonRow: { flexDirection: "row", gap: 10, marginTop: 12 },
  smallButton: {
    flex: 1,
    backgroundColor: "#2b2b2b",
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center"
  },
  smallButtonPressed: { opacity: 0.85 },
  smallButtonDisabled: { opacity: 0.4 },
  smallButtonText: { color: TEXT, fontWeight: "800" },

  guesses: { flex: 1 },
  sectionTitle: { color: TEXT, fontSize: 18, fontWeight: "800", marginBottom: 8 },
  help: { color: "#cfcfcf", lineHeight: 18 },

  guessRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  guessLabel: { width: 40, color: "#cfcfcf" },
  tiles: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  tile: {
    width: 38,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center"
  },
  tileText: { color: "#0b0b0b", fontWeight: "900", fontSize: 18 }
});
