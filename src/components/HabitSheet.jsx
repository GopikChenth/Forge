import React, { memo, useCallback, useMemo } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { SvgXml } from "react-native-svg";
import Calendar from "./Calendar";
import BottomSheet from "./BottomSheet";
import StreakFreezeIcon from "./StreakFreezeIcon";
import { useTheme } from "../context/themeContext";
import { STREAK_FREEZE_GEM_COST } from "../context/habitStore";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ALL_WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];
const ACTION_ICON_SIZE = 22;
const EDIT_ICON_XML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M 18.414062 2 C 18.158062 2 17.902031 2.0979687 17.707031 2.2929688 L 15.707031 4.2929688 L 14.292969 5.7070312 L 3 17 L 3 21 L 7 21 L 21.707031 6.2929688 C 22.098031 5.9019687 22.098031 5.2689063 21.707031 4.8789062 L 19.121094 2.2929688 C 18.926094 2.0979687 18.670063 2 18.414062 2 z M 18.414062 4.4140625 L 19.585938 5.5859375 L 18.292969 6.8789062 L 17.121094 5.7070312 L 18.414062 4.4140625 z M 15.707031 7.1210938 L 16.878906 8.2929688 L 6.171875 19 L 5 19 L 5 17.828125 L 15.707031 7.1210938 z"/></svg>`;
const TRASH_ICON_XML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M 10 2 L 9 3 L 4 3 L 4 5 L 5 5 L 5 20 C 5 20.522222 5.1913289 21.05461 5.5683594 21.431641 C 5.9453899 21.808671 6.4777778 22 7 22 L 17 22 C 17.522222 22 18.05461 21.808671 18.431641 21.431641 C 18.808671 21.05461 19 20.522222 19 20 L 19 5 L 20 5 L 20 3 L 15 3 L 14 2 L 10 2 z M 7 5 L 17 5 L 17 20 L 7 20 L 7 5 z M 9 7 L 9 18 L 11 18 L 11 7 L 9 7 z M 13 7 L 13 18 L 15 18 L 15 7 L 13 7 z"/></svg>`;

const withIconColor = (xml, color) =>
  typeof color === "string" && color
    ? xml.replace("<path ", `<path fill="${color}" `)
    : xml;

const parseDateValue = (value) => {
  if (typeof value === "string" && DATE_PATTERN.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  const fallback = new Date(value);
  return Number.isNaN(fallback.getTime()) ? new Date() : fallback;
};

function HabitSheet({
  visible,
  habit,
  onClose,
  onDateToggle,
  onDateLongPress,
  onEdit,
  onDelete,
  gems = 0,
  onManualFreeze,
  onRemoveFreeze,
  onCalendarGestureStart,
  onCalendarGestureEnd,
}) {
  const { theme } = useTheme();

  const {
    id,
    title,
    description = "",
    streak = 0,
    startDate = new Date().toISOString(),
    completedDates = [],
    frozenDates = [],
    activeWeekdays = ALL_WEEKDAYS,
  } = habit ?? {};

  const editIconXml = useMemo(
    () => withIconColor(EDIT_ICON_XML, theme.textPrimary),
    [theme.textPrimary]
  );
  const trashIconXml = useMemo(
    () => withIconColor(TRASH_ICON_XML, theme.error),
    [theme.error]
  );

  const startDateFormatted = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(parseDateValue(startDate)),
    [startDate]
  );

  const totalCompleted = completedDates.length;
  const canAffordFreeze = gems >= STREAK_FREEZE_GEM_COST;
  const freezeTargetDate = useMemo(() => {
    const date = new Date();
    const weekdaySet = new Set(
      Array.isArray(activeWeekdays) && activeWeekdays.length
        ? activeWeekdays
        : ALL_WEEKDAYS
    );
    const isTodayScheduled = weekdaySet.has(date.getDay());
    if (isTodayScheduled) {
      date.setDate(date.getDate() - 1);
    }

    for (let i = 0; i < 366; i++) {
      if (weekdaySet.has(date.getDay())) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
      }
      date.setDate(date.getDate() - 1);
    }

    return null;
  }, [activeWeekdays]);
  const hasYesterdayFreeze = useMemo(
    () => !!freezeTargetDate && frozenDates.includes(freezeTargetDate),
    [freezeTargetDate, frozenDates]
  );
  const freezeDisabled = useMemo(
    () =>
      hasYesterdayFreeze
        ? !onRemoveFreeze
        : !onManualFreeze || !canAffordFreeze,
    [canAffordFreeze, hasYesterdayFreeze, onManualFreeze, onRemoveFreeze]
  );

  const handleDatePress = useCallback((date) => {
    if (id && onDateToggle) {
      onDateToggle(id, date);
    }
  }, [id, onDateToggle]);
  const handleDateLongPress = useCallback((date) => {
    if (id && onDateLongPress) {
      onDateLongPress(id, date);
    }
  }, [id, onDateLongPress]);

  if (!habit) return null;

  return (
    <BottomSheet visible={visible} onClose={onClose} maxHeight={0.85}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textPrimary }]} numberOfLines={2}>{title}</Text>
        <Pressable
          onPress={onClose}
          style={[styles.closeButton, { backgroundColor: theme.surfaceMuted }]}
          accessibilityRole="button"
          accessibilityLabel="Close habit details"
          hitSlop={8}
        >
          <Text style={[styles.closeText, { color: theme.textSecondary }]}>✕</Text>
        </Pressable>
      </View>

      {description ? (
        <Text style={[styles.description, { color: theme.textSecondary }]}>{description}</Text>
      ) : null}

      <View style={styles.actionRow}>
        <Pressable
          style={[styles.actionButton, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}
          onPress={() => onEdit?.(habit)}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${title}`}
        >
          <SvgXml
            xml={editIconXml}
            width={ACTION_ICON_SIZE}
            height={ACTION_ICON_SIZE}
          />
        </Pressable>

        <Pressable
          style={[styles.actionButton, styles.deleteButton, { backgroundColor: theme.surfaceMuted, borderColor: theme.error }]}
          onPress={() => onDelete?.(habit)}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${title}`}
        >
          <SvgXml
            xml={trashIconXml}
            width={ACTION_ICON_SIZE}
            height={ACTION_ICON_SIZE}
          />
        </Pressable>

        <Pressable
          style={[
            styles.actionButton,
            {
              backgroundColor: hasYesterdayFreeze
                ? theme.surface
                : canAffordFreeze
                ? theme.accentStrong
                : theme.surfaceMuted,
              borderColor: hasYesterdayFreeze
                ? theme.accentStrong
                : canAffordFreeze
                ? theme.accentStrong
                : theme.border,
            },
            freezeDisabled && styles.freezeButtonDisabled,
          ]}
          onPress={() =>
            hasYesterdayFreeze ? onRemoveFreeze?.(id) : onManualFreeze?.(id)
          }
          disabled={freezeDisabled}
          accessibilityRole="button"
          accessibilityLabel={
            hasYesterdayFreeze
              ? `Remove streak freeze for ${title}`
              : `Use streak freeze for ${title}`
          }
        >
          <StreakFreezeIcon size={ACTION_ICON_SIZE + 2} />
        </Pressable>
      </View>

      <View style={[styles.freezeCard, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
        <View style={styles.freezeTextWrap}>
          <Text style={[styles.freezeTitle, { color: theme.textPrimary }]}>Streak Freeze</Text>
          <Text style={[styles.freezeBalance, { color: theme.textMuted }]}>
            Gems available: {gems}
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: theme.surfaceMuted }]}>
            <Text style={[styles.statNumber, { color: theme.accentStrong }]}>🔥 {streak}</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Current Streak</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.surfaceMuted }]}>
            <Text style={[styles.statNumber, { color: theme.accentStrong }]}>✓ {totalCompleted}</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Total Completions</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Started</Text>
          <Text style={[styles.startDate, { color: theme.textPrimary }]}>{startDateFormatted}</Text>
        </View>

        <View style={styles.section}>
          <Calendar
            completedDates={completedDates}
            frozenDates={frozenDates}
            activeWeekdays={activeWeekdays}
            streakCount={streak}
            habitTitle={title}
            onDatePress={handleDatePress}
            onDateLongPress={handleDateLongPress}
            showHeader={false}
            onHorizontalGestureStart={onCalendarGestureStart}
            onHorizontalGestureEnd={onCalendarGestureEnd}
          />
        </View>
      </ScrollView>
    </BottomSheet>
  );
}

function areEqual(prevProps, nextProps) {
  return (
    prevProps.visible === nextProps.visible &&
    prevProps.habit === nextProps.habit &&
    prevProps.onClose === nextProps.onClose &&
    prevProps.onDateToggle === nextProps.onDateToggle &&
    prevProps.onDateLongPress === nextProps.onDateLongPress &&
    prevProps.onEdit === nextProps.onEdit &&
    prevProps.onDelete === nextProps.onDelete &&
    prevProps.gems === nextProps.gems &&
    prevProps.onManualFreeze === nextProps.onManualFreeze &&
    prevProps.onRemoveFreeze === nextProps.onRemoveFreeze &&
    prevProps.onCalendarGestureStart === nextProps.onCalendarGestureStart &&
    prevProps.onCalendarGestureEnd === nextProps.onCalendarGestureEnd
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    flex: 1,
    paddingRight: 12,
  },
  description: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 16,
    lineHeight: 20,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  closeText: {
    fontSize: 16,
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  actionButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  deleteButton: {},
  freezeCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    gap: 10,
  },
  freezeTextWrap: {
    gap: 4,
  },
  freezeTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  freezeBalance: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  freezeButtonDisabled: {
    opacity: 0.7,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  startDate: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
});

export default memo(HabitSheet, areEqual);
