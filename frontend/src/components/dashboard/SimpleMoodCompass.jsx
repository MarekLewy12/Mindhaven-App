import React, { useState } from "react";
import { Spinner } from "react-bootstrap";
import { Compass, Calendar } from "lucide-react";
import SectionHeader from "./SectionHeader";
import axiosInstance from "../../api/axiosInstance";
import { useOutletContext } from "react-router-dom";
import { useNotification } from "../../context/NotificationContext";
import {
  CompassCard,
  CompassBody,
  HeaderRow,
  HistoryButton,
  HeroSubtitle,
  CenteredSection,
  Prompt,
  MoodGrid,
  MoodButton,
  MoodEmoji,
  MoodLabel,
  NoteWrapper,
  NoteHeader,
  NoteEmoji,
  NoteLabel,
  NoteTextarea,
  ActionButtons,
  PrimaryAction,
  SecondaryAction,
  ErrorMessage,
  ResultBanner,
  ResultMeta,
  ResultText,
  CooldownInfo,
} from "./styles/SimpleMoodCompass.styles";

const SimpleMoodCompass = ({ userName = "użytkowniku", variant = "card" }) => {
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const outlet = useOutletContext();
  const { openMoodHistory, refetchDashboardDataSilent, dashboardData } =
    outlet || {};
  const { addNotification } = useNotification();

  const variantType =
    dashboardData?.gamification?.variant_type || "POINTS_AND_LEVELS";

  const refreshDashboard = () => {
    if (typeof refetchDashboardDataSilent === "function") {
      refetchDashboardDataSilent();
    }
  };

  const moods = [
    { emoji: "😊", label: "Świetnie", value: "GREAT" },
    { emoji: "🙂", label: "Dobrze", value: "GOOD" },
    { emoji: "😐", label: "Średnio", value: "OK" },
    { emoji: "😟", label: "Kiepsko", value: "LOW" },
    { emoji: "😥", label: "Źle", value: "BAD" },
  ];

  const submitMood = async () => {
    if (!selected || submitting) return;
    setSubmitting(true);
    setError("");
    setResult(null);

    try {
      const payload = {
        mood: selected.value,
        note: note.trim(),
        source: "dashboard",
      };

      const { data } = await axiosInstance.post(
        "/tools/mood-checkin/",
        payload
      );

      setResult(data);

      if (variantType === "POINTS_AND_LEVELS") {
        addNotification(
          "Nastrój zapisany! Zdobyłeś/aś XP za refleksję nad nastrojem.",
          "success",
          4000
        );
      } else if (variantType === "BADGES_AND_ACHIEVEMENTS") {
        addNotification(
          "Nastrój zapisany! Każda refleksja przybliża Cię do kolejnych osiągnięć.",
          "success",
          4000
        );
      } else if (variantType === "NARRATIVE_JOURNEY") {
        addNotification(
          "Nastrój zapisany! Twoja podróż ku równowadze emocjonalnej trwa dalej.",
          "success",
          4000
        );
      }

      refreshDashboard();
      setNote("");
    } catch (e) {
      setError("Nie udało się zapisać nastroju. Spróbuj ponownie.");
    } finally {
      setSubmitting(false);
    }
  };

  const isHero = variant === "hero";

  return (
    <CompassCard $variant={variant}>
      <CompassBody $variant={variant}>
        <HeaderRow>
          <SectionHeader title="🧭 Jak się czujesz?" Icon={Compass} />
          <HistoryButton
            type="button"
            onClick={() => openMoodHistory && openMoodHistory()}
            title="Zobacz historię nastrojów"
            disabled={!openMoodHistory}
          >
            <Calendar size={14} />
            Historia
          </HistoryButton>
        </HeaderRow>

        {isHero && (
          <HeroSubtitle>
            Krótki check-in każdego dnia pozwoli Ci lepiej zrozumieć swoje stany
            emocjonalne na przestrzeni czasu. Warto!
          </HeroSubtitle>
        )}

        <CenteredSection>
          <Prompt>Wybierz nastrój:</Prompt>
          <MoodGrid role="radiogroup" aria-label="Wybór nastroju">
            {moods.map((m) => {
              const isSelected = selected?.value === m.value;
              return (
                <MoodButton
                  key={m.value}
                  type="button"
                  $selected={isSelected}
                  onClick={() => setSelected(m)}
                  aria-pressed={isSelected}
                  aria-label={m.label}
                  disabled={submitting}
                >
                  <MoodEmoji>{m.emoji}</MoodEmoji>
                  <MoodLabel>{m.label}</MoodLabel>
                </MoodButton>
              );
            })}
          </MoodGrid>

          {selected && (
            <NoteWrapper>
              <NoteHeader>
                <NoteEmoji>{selected.emoji}</NoteEmoji>
                <strong>{selected.label}</strong>
              </NoteHeader>

              <NoteLabel htmlFor="mood-note">
                Krótka notatka (opcjonalnie)
              </NoteLabel>
              <NoteTextarea
                id="mood-note"
                placeholder="np. niewyspany, ale dzień lepszy niż wczoraj"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                disabled={submitting}
                rows={3}
              />

              <ActionButtons>
                <PrimaryAction
                  type="button"
                  onClick={submitMood}
                  disabled={submitting}
                >
                  {submitting ? (
                    <Spinner as="span" size="sm" variant="light" />
                  ) : (
                    "Zapisz nastrój"
                  )}
                </PrimaryAction>
                <SecondaryAction
                  type="button"
                  onClick={() => {
                    setSelected(null);
                    setNote("");
                    setResult(null);
                    setError("");
                  }}
                  disabled={submitting}
                >
                  Anuluj
                </SecondaryAction>
              </ActionButtons>

              {error && <ErrorMessage>{error}</ErrorMessage>}
            </NoteWrapper>
          )}

          {result && (
            <ResultBanner>
              <ResultMeta>
                <strong>Zapisane.</strong>{" "}
                {Number(result?.xp_awarded) > 0 && (
                  <>+{Number(result.xp_awarded)} XP</>
                )}{" "}
                {Number(result?.streak_days) > 0 && (
                  <>• seria {Number(result.streak_days)} dni</>
                )}
              </ResultMeta>
              {result?.micro_intervention?.text && (
                <ResultText>{result.micro_intervention.text}</ResultText>
              )}
            </ResultBanner>
          )}

          {result?.cooldown?.active && (
            <CooldownInfo aria-live="polite">
              Nagrody za check-in naliczamy raz na {result.cooldown.minutes} min.
              Następny bonus o {" "}
              {new Date(result.cooldown.next_award_at).toLocaleTimeString()}.
            </CooldownInfo>
          )}
        </CenteredSection>
      </CompassBody>
    </CompassCard>
  );
};

export default SimpleMoodCompass;
